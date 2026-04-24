"""Admin routes — stats, users management, validation."""
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from sqlalchemy import or_
from app import db
from app.models.user import User
from app.models.domain import Domain
from app.models.phase import Phase
from app.models.project import Project
from app.models.offer import Offer
from app.models.cv import UserCV
from app.models.review import Review
from app.utils.decorators import admin_required

admin_bp = Blueprint('admin', __name__)


@admin_bp.get('/stats')
@admin_required
def stats(current_user):
    week_ago = datetime.utcnow() - timedelta(days=7)
    total_users = User.query.filter_by(active=True).count()
    new_week = User.query.filter(User.created_at >= week_ago, User.active == True).count()  # noqa
    supervisors = User.query.filter_by(role='supervisor', active=True).count()
    subscribers = User.query.filter_by(role='subscriber', active=True).count()
    active_subs = User.query.filter_by(role='subscriber', subscription_active=True).count()
    pending = User.query.filter_by(role='subscriber', subscription_active=False).count()

    domains = Domain.query.count()
    phases = Phase.query.count()
    projects = Project.query.count()
    published_projects = Project.query.filter_by(status='published').count()
    active_offers = Offer.query.filter_by(active=True).count()
    pending_cvs = UserCV.query.filter(UserCV.status.in_(['pending', 'in_review'])).count()

    # Revenus théoriques (30 TND par abonnement actif)
    revenue_month = active_subs * 30

    return jsonify({
        'users': {
            'total': total_users,
            'new_week': new_week,
            'subscribers': subscribers,
            'supervisors': supervisors,
            'active_subs': active_subs,
            'pending': pending,
        },
        'content': {
            'domains': domains,
            'phases': phases,
            'projects': projects,
            'published_projects': published_projects,
        },
        'business': {
            'revenue_month_tnd': revenue_month,
            'active_offers': active_offers,
            'pending_cvs': pending_cvs,
        },
    })


@admin_bp.get('/users')
@admin_required
def list_users(current_user):
    role = request.args.get('role')
    domain_id = request.args.get('domain_id', type=int)
    status = request.args.get('status')  # 'active', 'pending', 'expired'
    search = (request.args.get('q') or '').strip().lower()
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 50, type=int)))

    q = User.query
    if role:
        q = q.filter_by(role=role)
    if domain_id:
        q = q.filter_by(main_domain_id=domain_id)
    if status == 'active':
        q = q.filter_by(subscription_active=True)
    elif status == 'pending':
        q = q.filter_by(subscription_active=False, role='subscriber')
    if search:
        like = f'%{search}%'
        q = q.filter(or_(
            db.func.lower(User.email).like(like),
            db.func.lower(User.first_name).like(like),
            db.func.lower(User.last_name).like(like),
        ))

    total = q.count()
    users = q.order_by(User.created_at.desc()).limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'users': [u.to_dict(include_email=True) for u in users],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@admin_bp.post('/users')
@admin_required
def create_user(current_user):
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    if not email or not data.get('password'):
        return jsonify({'error': 'email + password requis'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email déjà utilisé'}), 409
    user = User(
        email=email,
        first_name=data.get('first_name'),
        last_name=data.get('last_name'),
        role=data.get('role', 'subscriber'),
        main_domain_id=data.get('main_domain_id'),
        school=data.get('school'),
        city=data.get('city'),
        subscription_active=data.get('subscription_active', False),
        subscription_tier=data.get('subscription_tier', 'free'),
        active=True,
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({'user': user.to_dict(include_email=True)}), 201


@admin_bp.patch('/users/<int:user_id>')
@admin_required
def update_user(user_id, current_user):
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    for field in ['first_name', 'last_name', 'role', 'main_domain_id',
                  'subscription_active', 'subscription_tier',
                  'active', 'public_profile', 'school', 'city',
                  'example_cv_url', 'example_cv_description',
                  'avatar_url', 'linkedin_url']:
        if field in data:
            setattr(user, field, data[field])
    if data.get('password'):
        user.set_password(data['password'])
    db.session.commit()
    return jsonify({'user': user.to_dict(include_email=True)})


@admin_bp.post('/users/<int:user_id>/activate')
@admin_required
def activate_subscription(user_id, current_user):
    """Active l'abonnement pour 30 jours après paiement D17."""
    user = User.query.get_or_404(user_id)
    days = request.get_json().get('days', 30) if request.is_json else 30
    user.subscription_active = True
    user.subscription_tier = 'pro'
    base = user.subscription_expires_at if user.subscription_expires_at and user.subscription_expires_at > datetime.utcnow() else datetime.utcnow()
    user.subscription_expires_at = base + timedelta(days=days)
    db.session.commit()
    return jsonify({'user': user.to_dict(include_email=True)})


@admin_bp.delete('/users/<int:user_id>')
@admin_required
def delete_user(user_id, current_user):
    user = User.query.get_or_404(user_id)
    user.active = False
    db.session.commit()
    return jsonify({'ok': True})


# --- Reviews moderation ---

@admin_bp.get('/reviews')
@admin_required
def list_reviews(current_user):
    """Liste paginée des témoignages. Filtre optionnel ?status=pending|published&page=1&per_page=50."""
    status = request.args.get('status')
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 50, type=int)))
    q = Review.query
    if status == 'pending':
        q = q.filter_by(published=False)
    elif status == 'published':
        q = q.filter_by(published=True)
    total = q.count()
    reviews = q.order_by(Review.created_at.desc())\
               .limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'reviews': [r.to_dict() for r in reviews],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@admin_bp.patch('/reviews/<int:review_id>')
@admin_required
def update_review(review_id, current_user):
    review = Review.query.get_or_404(review_id)
    data = request.get_json() or {}
    for field in ['published', 'featured', 'author_name', 'author_title', 'content', 'rating']:
        if field in data:
            setattr(review, field, data[field])
    db.session.commit()
    return jsonify({'review': review.to_dict()})


@admin_bp.delete('/reviews/<int:review_id>')
@admin_required
def delete_review(review_id, current_user):
    review = Review.query.get_or_404(review_id)
    db.session.delete(review)
    db.session.commit()
    return jsonify({'ok': True})
