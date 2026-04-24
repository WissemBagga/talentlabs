"""Offers routes — stages/alternances/emplois. Optimisé scale 5000+ offres."""
from datetime import datetime
from flask import Blueprint, request, jsonify
from sqlalchemy import or_, func
from app import db
from app.models.offer import Offer
from app.models.company import Company
from app.utils.decorators import admin_required

offers_bp = Blueprint('offers', __name__)


@offers_bp.get('')
def list_offers():
    """Liste publique paginée des offres actives.

    Query params :
      - page : int (default 1)
      - per_page : int (default 20, max 100)
      - type : str (stage, pfe, stage_ete, alternance, cdi, cdd, freelance)
      - domain_id : int
      - country : TN | FR | CA
      - city : str
      - q : str (recherche dans title/company/description/tags)
      - sort : recent | old | apps
      - show_pending : 1 (admin only, via param)
    """
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 20, type=int)))
    type_filter = request.args.get('type')
    domain_id = request.args.get('domain_id', type=int)
    country = request.args.get('country')
    city = request.args.get('city')
    q = (request.args.get('q') or '').strip()
    sort = request.args.get('sort', 'recent')

    query = Offer.query.filter_by(active=True)

    if type_filter:
        query = query.filter(Offer.type == type_filter)
    if domain_id:
        query = query.filter(Offer.domain_id == domain_id)
    if country:
        query = query.filter(Offer.country == country.upper()[:10])
    if city and city.lower() != 'partout':
        query = query.filter(func.lower(Offer.location).like(f'%{city.lower()}%'))
    if q:
        like = f'%{q.lower()}%'
        query = query.filter(or_(
            func.lower(Offer.title).like(like),
            func.lower(Offer.company).like(like),
            func.lower(Offer.description).like(like),
        ))

    # Tri
    if sort == 'old':
        query = query.order_by(Offer.created_at.asc())
    elif sort == 'apps':
        query = query.order_by(Offer.applications_count.desc(), Offer.created_at.desc())
    else:
        query = query.order_by(Offer.created_at.desc())

    total = query.count()
    items = query.limit(per_page).offset((page - 1) * per_page).all()

    return jsonify({
        'offers': [o.to_dict() for o in items],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@offers_bp.get('/<int:offer_id>')
def get_offer(offer_id):
    offer = Offer.query.get_or_404(offer_id)
    offer.views_count = (offer.views_count or 0) + 1
    db.session.commit()
    return jsonify({'offer': offer.to_dict()})


@offers_bp.post('/<int:offer_id>/applied')
def mark_applied(offer_id):
    """L'abonné clique 'J'ai postulé' après avoir envoyé son email."""
    offer = Offer.query.get_or_404(offer_id)
    offer.applications_count = (offer.applications_count or 0) + 1
    db.session.commit()
    return jsonify({'ok': True, 'applications_count': offer.applications_count})


# --- Admin ---

@offers_bp.post('')
@admin_required
def create_offer(current_user):
    data = request.get_json() or {}
    if not data.get('title') or not data.get('contact_email') or not data.get('company'):
        return jsonify({'error': 'title, company, contact_email requis'}), 400

    closing = None
    if data.get('closing_date'):
        try:
            closing = datetime.fromisoformat(data['closing_date']).date()
        except ValueError:
            closing = None

    country = (data.get('country') or 'TN').upper()[:10]
    # Lie à une Company (crée si besoin)
    company = Company.find_or_create_by_name(
        data['company'],
        country=country,
        contact_email=data.get('contact_email'),
    )

    offer = Offer(
        domain_id=data.get('domain_id'),
        company_id=company.id if company else None,
        title=data['title'],
        type=data.get('type', 'stage'),
        company=data['company'],
        country=country,
        location=data.get('location'),
        duration=data.get('duration'),
        remuneration=data.get('remuneration'),
        description=data.get('description'),
        profile_required=data.get('profile_required'),
        competencies=data.get('competencies', []),
        contact_email=data['contact_email'],
        contact_name=data.get('contact_name'),
        contact_title=data.get('contact_title'),
        email_subject_template=data.get('email_subject_template'),
        email_body_template=data.get('email_body_template'),
        closing_date=closing,
        created_by_id=current_user.id,
        active=data.get('active', True),
    )
    db.session.add(offer)
    db.session.commit()
    return jsonify({'offer': offer.to_dict()}), 201


@offers_bp.get('/admin/list')
@admin_required
def admin_list_offers(current_user):
    """Admin : liste paginée avec filtre statut (pending/published/all)."""
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 50, type=int)))
    status = request.args.get('status', 'all')

    query = Offer.query
    if status == 'pending':
        query = query.filter_by(active=False)
    elif status == 'published':
        query = query.filter_by(active=True)

    total = query.count()
    items = query.order_by(Offer.created_at.desc()).limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'offers': [o.to_dict() for o in items],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@offers_bp.patch('/<int:offer_id>')
@admin_required
def update_offer(offer_id, current_user):
    offer = Offer.query.get_or_404(offer_id)
    data = request.get_json() or {}
    for field in ['title', 'type', 'company', 'country', 'location', 'duration', 'remuneration',
                  'description', 'profile_required', 'competencies', 'contact_email',
                  'contact_name', 'contact_title', 'email_subject_template',
                  'email_body_template', 'domain_id', 'active', 'company_id']:
        if field in data:
            setattr(offer, field, data[field])
    if 'closing_date' in data and data['closing_date']:
        try:
            offer.closing_date = datetime.fromisoformat(data['closing_date']).date()
        except ValueError:
            pass
    db.session.commit()
    return jsonify({'offer': offer.to_dict()})


@offers_bp.delete('/<int:offer_id>')
@admin_required
def delete_offer(offer_id, current_user):
    offer = Offer.query.get_or_404(offer_id)
    db.session.delete(offer)
    db.session.commit()
    return jsonify({'ok': True})


# --- Companies list (public, pour autocomplete dans le form submit) ---

@offers_bp.get('/companies')
def list_companies():
    q = (request.args.get('q') or '').strip()
    query = Company.query
    if q:
        query = query.filter(func.lower(Company.name).like(f'%{q.lower()}%'))
    items = query.order_by(Company.name.asc()).limit(50).all()
    return jsonify({'companies': [c.to_dict_brief() for c in items]})
