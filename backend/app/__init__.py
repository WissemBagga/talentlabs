"""TalentLab Flask App Factory."""
import os
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from config import config

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
bcrypt = Bcrypt()

# Rate limiter : Redis en prod (partagé entre workers gunicorn), memory:// en fallback dev
_REDIS_URL = os.getenv('REDIS_URL', 'redis://redis:6379/0')
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["1000 per hour", "100 per minute"],
    storage_uri=_REDIS_URL,
    storage_options={"socket_connect_timeout": 2},
    strategy="fixed-window",
)


def _init_sentry():
    """Active Sentry si SENTRY_DSN est défini (inactif sinon)."""
    dsn = os.getenv('SENTRY_DSN')
    if not dsn:
        return
    try:
        import sentry_sdk
        from sentry_sdk.integrations.flask import FlaskIntegration
        sentry_sdk.init(
            dsn=dsn,
            integrations=[FlaskIntegration()],
            traces_sample_rate=float(os.getenv('SENTRY_TRACES_RATE', '0.1')),
            environment=os.getenv('FLASK_ENV', 'production'),
            send_default_pii=False,
        )
        print('✓ Sentry activé')
    except Exception as e:
        print(f'⚠️  Sentry init failed: {e}')


def create_app(config_name=None):
    _init_sentry()  # activé uniquement si SENTRY_DSN défini
    app = Flask(__name__)
    config_name = config_name or os.getenv('FLASK_ENV', 'production')
    app.config.from_object(config[config_name])

    # Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)
    limiter.init_app(app)
    # CORS — accepter toutes les origines en dev, liste spécifique en prod
    cors_origins = app.config['CORS_ORIGINS']
    # En dev, accepter aussi tous les ports localhost
    dev_origins = [
        'http://localhost', 'http://localhost:80',
        'http://localhost:5173', 'http://localhost:3000',
        'http://127.0.0.1', 'http://127.0.0.1:80',
        'http://127.0.0.1:5173',
    ]
    all_origins = list(set(cors_origins + dev_origins))
    CORS(app,
         resources={r"/api/*": {"origins": all_origins}},
         supports_credentials=True,
         allow_headers=['Content-Type', 'Authorization'],
         methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'])

    # Ensure upload dirs
    upload_root = app.config['UPLOAD_FOLDER']
    for sub in ['pdf', 'zip', 'videos', 'cv', 'images', 'reports']:
        os.makedirs(os.path.join(upload_root, sub), exist_ok=True)

    # Import models (so migrations see them)
    from app.models import user, domain, phase, project, cv, offer, review, company, explanation_page, guide, report  # noqa

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.domains import domains_bp
    from app.routes.phases import phases_bp
    from app.routes.projects import projects_bp
    from app.routes.offers import offers_bp
    from app.routes.cv import cv_bp
    from app.routes.admin import admin_bp
    from app.routes.public import public_bp
    from app.routes.project_resources import bp as project_resources_bp
    from app.routes.guides import guides_bp
    from app.routes.reports import reports_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(domains_bp, url_prefix='/api/domains')
    app.register_blueprint(phases_bp, url_prefix='/api/phases')
    app.register_blueprint(projects_bp, url_prefix='/api/projects')
    app.register_blueprint(offers_bp, url_prefix='/api/offers')
    app.register_blueprint(cv_bp, url_prefix='/api/cv')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(public_bp, url_prefix='/api/public')
    app.register_blueprint(project_resources_bp)
    app.register_blueprint(guides_bp, url_prefix='/api/guides')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')

    # Health check
    @app.route('/api/health')
    def health():
        return jsonify({'status': 'ok', 'service': 'TalentLab API'})

    # Sitemap.xml dynamique (SEO)
    @app.route('/sitemap.xml')
    def sitemap():
        from flask import Response
        from app.models.domain import Domain
        from app.models.offer import Offer
        base = os.getenv('PUBLIC_URL', 'https://talentlab.tn').rstrip('/')
        urls = [
            ('/', 'daily', '1.0'),
            ('/a-propos', 'monthly', '0.7'),
            ('/domaines', 'weekly', '0.8'),
            ('/stages', 'daily', '0.9'),
            ('/competitions', 'weekly', '0.6'),
            ('/communaute', 'weekly', '0.6'),
            ('/aide-financiere', 'monthly', '0.7'),
        ]
        try:
            for d in Domain.query.filter_by(active=True).limit(100).all():
                urls.append((f'/domaines/{d.slug}', 'weekly', '0.6'))
            for o in Offer.query.filter_by(active=True)\
                                .order_by(Offer.created_at.desc()).limit(1000).all():
                urls.append((f'/stages/{o.id}', 'weekly', '0.5'))
        except Exception:
            pass
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        for path, freq, prio in urls:
            xml += f'  <url><loc>{base}{path}</loc><changefreq>{freq}</changefreq><priority>{prio}</priority></url>\n'
        xml += '</urlset>'
        return Response(xml, mimetype='application/xml')

    # robots.txt
    @app.route('/robots.txt')
    def robots():
        from flask import Response
        base = os.getenv('PUBLIC_URL', 'https://talentlab.tn').rstrip('/')
        content = f'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /supervisor\nDisallow: /dashboard\nDisallow: /api/admin\n\nSitemap: {base}/sitemap.xml\n'
        return Response(content, mimetype='text/plain')

    # JWT error handlers
    @jwt.expired_token_loader
    def expired(_jwt_header, _jwt_payload):
        return jsonify({'error': 'Token expired'}), 401

    @jwt.invalid_token_loader
    def invalid(_err):
        return jsonify({'error': 'Invalid token'}), 401

    @jwt.unauthorized_loader
    def missing(_err):
        return jsonify({'error': 'Authorization required'}), 401

    # Generic errors
    @app.errorhandler(404)
    def not_found(_e):
        return jsonify({'error': 'Resource not found'}), 404

    @app.errorhandler(413)
    def payload_too_large(_e):
        mb = app.config['MAX_CONTENT_LENGTH'] // (1024 * 1024)
        return jsonify({'error': f'Fichier trop volumineux (max {mb} Mo)'}), 413

    @app.errorhandler(429)
    def rate_limited(_e):
        return jsonify({'error': 'Trop de requêtes — réessaie dans quelques instants'}), 429

    @app.errorhandler(500)
    def server_error(_e):
        return jsonify({'error': 'Internal server error'}), 500

    return app
