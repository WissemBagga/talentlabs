"""Auth routes."""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity
)
from app import db, limiter
from app.models.user import User
from app.models.domain import Domain

auth_bp = Blueprint('auth', __name__)


@auth_bp.post('/register')
@limiter.limit('10 per hour')  # anti-spam création compte
def register():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    first_name = data.get('first_name', '').strip()
    last_name = data.get('last_name', '').strip()
    main_domain_id = data.get('main_domain_id')
    school = data.get('school', '').strip()
    city = data.get('city', '').strip()

    if not email or not password:
        return jsonify({'error': 'Email et mot de passe requis'}), 400
    if len(password) < 8:
        return jsonify({'error': 'Mot de passe min 8 caractères'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Cet email est déjà utilisé'}), 409

    if main_domain_id and not Domain.query.get(main_domain_id):
        return jsonify({'error': 'Domaine invalide'}), 400

    user = User(
        email=email,
        first_name=first_name,
        last_name=last_name,
        role='subscriber',
        main_domain_id=main_domain_id,
        school=school,
        city=city,
        subscription_tier='free',
        active=True,
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    # Email de bienvenue (no-op si SMTP non configuré)
    try:
        from app.utils.emails import send_welcome
        send_welcome(user.email, user.full_name or user.first_name or user.email)
    except Exception as e:
        print(f'⚠️  Email welcome skipped: {e}')

    access = create_access_token(identity=str(user.id))
    refresh = create_refresh_token(identity=str(user.id))
    return jsonify({
        'user': user.to_dict(include_email=True),
        'access_token': access,
        'refresh_token': refresh,
    }), 201


@auth_bp.post('/login')
@limiter.limit('20 per 15 minutes')  # anti brute-force mots de passe
def login():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Email ou mot de passe incorrect'}), 401
    if not user.active:
        return jsonify({'error': 'Compte désactivé'}), 403

    # JWT identity MUST be a string (Flask-JWT-Extended 4.6+)
    access = create_access_token(identity=str(user.id))
    refresh = create_refresh_token(identity=str(user.id))
    return jsonify({
        'user': user.to_dict(include_email=True),
        'access_token': access,
        'refresh_token': refresh,
    })


@auth_bp.post('/refresh')
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    access = create_access_token(identity=str(user_id))
    return jsonify({'access_token': access})


@auth_bp.get('/me')
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({'error': 'Utilisateur introuvable'}), 404
    return jsonify({'user': user.to_dict(include_email=True)})


@auth_bp.patch('/me')
@jwt_required()
def update_me():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({'error': 'Utilisateur introuvable'}), 404
    data = request.get_json() or {}
    for field in ['first_name', 'last_name', 'phone', 'whatsapp', 'school',
                  'city', 'bio', 'linkedin_url', 'github_url', 'public_profile']:
        if field in data:
            setattr(user, field, data[field])
    if 'main_domain_id' in data:
        if data['main_domain_id'] and not Domain.query.get(data['main_domain_id']):
            return jsonify({'error': 'Domaine invalide'}), 400
        user.main_domain_id = data['main_domain_id']
    db.session.commit()
    return jsonify({'user': user.to_dict(include_email=True)})
