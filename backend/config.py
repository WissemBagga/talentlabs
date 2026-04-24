"""TalentLab Backend Configuration."""
import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret')
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL',
        'postgresql://talentlab:talentlab_pass@db:5432/talentlab_db'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # Pool dimensionné pour 10 workers × (8 + 4 overflow) = 120 connexions max.
    # PostgreSQL par défaut = 100 max_connections → en prod augmenter à 200 (voir docker-compose).
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
        'pool_size': int(os.getenv('DB_POOL_SIZE', 8)),
        'max_overflow': int(os.getenv('DB_MAX_OVERFLOW', 4)),
        'pool_timeout': 30,
        # Statement timeout PostgreSQL : coupe les requêtes lentes (anti-DoS DB)
        'connect_args': {
            'options': '-c statement_timeout=' + os.getenv('DB_STATEMENT_TIMEOUT_MS', '30000'),
        },
    }

    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'dev-jwt')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', 3600)))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv('JWT_REFRESH_TOKEN_EXPIRES', 2592000)))

    UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', '/app/uploads')
    # 50 Mo par fichier : suffit pour PDF rapport PFE, CV, ZIP starter
    # Pour vidéos démo : uploader sur YouTube + mettre l'URL, pas sur le serveur
    MAX_CONTENT_LENGTH = int(os.getenv('MAX_CONTENT_LENGTH', 52_428_800))
    ALLOWED_PDF = {'pdf'}
    ALLOWED_ZIP = {'zip'}
    ALLOWED_VIDEO = {'mp4', 'webm', 'mov'}
    ALLOWED_IMAGE = {'png', 'jpg', 'jpeg', 'webp', 'svg'}

    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')
    ADMIN_EMAIL = os.getenv('ADMIN_EMAIL', 'karim@talentlab.tn')
    ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', 'TalentLab2026!')
    ADMIN_WHATSAPP = os.getenv('ADMIN_WHATSAPP', '+21620647916')


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False


config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': ProductionConfig,
}
