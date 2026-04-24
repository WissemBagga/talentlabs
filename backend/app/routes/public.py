"""Public routes — community, reviews, supervisors."""
from collections import defaultdict
from flask import Blueprint, jsonify, request
from sqlalchemy.orm import joinedload
from app import db
from app.models.user import User
from app.models.domain import Domain
from app.models.review import Review
from app.models.offer import Offer
from app.models.company import Company
from app import limiter

public_bp = Blueprint('public', __name__)


@public_bp.post('/offers/submit')
@limiter.limit('10 per hour')  # anti-spam offres
def submit_offer():
    """Soumission publique d'une offre par une société. Reste en attente de modération (active=False)."""
    data = request.get_json() or {}
    required = ['title', 'company', 'contact_email']
    for f in required:
        if not (data.get(f) or '').strip():
            return jsonify({'error': f'Champ requis : {f}'}), 400

    valid_types = {'stage', 'pfe', 'alternance', 'cdi', 'cdd', 'freelance'}
    offer_type = (data.get('type') or 'stage').strip()
    if offer_type not in valid_types:
        offer_type = 'stage'

    valid_countries = {'TN', 'FR', 'CA'}
    country = (data.get('country') or 'TN').strip().upper()
    if country not in valid_countries:
        country = 'TN'

    try:
        tags = data.get('tags') or data.get('competencies') or []
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(',') if t.strip()]
        tags = [str(t)[:50] for t in tags][:12]
    except Exception:
        tags = []

    company_name = data['company'].strip()[:200]
    company_website = (data.get('company_website') or '').strip()[:400] or None
    company_description = (data.get('company_description') or '').strip() or None

    # Lie à une Company existante (case-insensitive) ou crée une nouvelle
    company_obj = Company.find_or_create_by_name(
        company_name,
        country=country,
        website=company_website,
        description=company_description,
        contact_email=data['contact_email'].strip()[:200],
    )

    offer = Offer(
        title=data['title'].strip()[:250],
        type=offer_type,
        company=company_name,
        company_id=company_obj.id if company_obj else None,
        country=country,
        location=(data.get('location') or '').strip()[:150] or None,
        duration=(data.get('duration') or '').strip()[:50] or None,
        remuneration=(data.get('remuneration') or '').strip()[:100] or None,
        description=(data.get('description') or '').strip() or None,
        profile_required=(data.get('profile_required') or '').strip() or None,
        competencies=tags,
        contact_email=data['contact_email'].strip()[:200],
        contact_name=(data.get('contact_name') or '').strip()[:150] or None,
        contact_title=(data.get('contact_title') or '').strip()[:150] or None,
        domain_id=data.get('domain_id') if isinstance(data.get('domain_id'), int) else None,
        active=False,
    )
    db.session.add(offer)
    db.session.commit()
    return jsonify({
        'ok': True,
        'message': "Merci ! Votre offre sera publiée après validation par notre équipe.",
        'offer_id': offer.id,
    }), 201


@public_bp.post('/reviews')
@limiter.limit('5 per hour')  # anti-spam commentaires
def submit_review():
    """Soumission publique d'un témoignage. Reste en attente de modération (published=False)."""
    data = request.get_json() or {}
    author_name = (data.get('author_name') or '').strip()
    content = (data.get('content') or '').strip()
    if not author_name or not content:
        return jsonify({'error': 'Nom et message requis'}), 400
    if len(author_name) > 150 or len(content) > 1500:
        return jsonify({'error': 'Texte trop long'}), 400
    try:
        rating = int(data.get('rating') or 5)
    except (TypeError, ValueError):
        rating = 5
    rating = max(1, min(5, rating))
    review = Review(
        author_name=author_name,
        author_title=(data.get('author_title') or '').strip()[:150] or None,
        rating=rating,
        content=content,
        published=False,
        featured=False,
    )
    db.session.add(review)
    db.session.commit()
    return jsonify({'ok': True, 'message': 'Merci ! Votre commentaire sera publié après validation.'}), 201


@public_bp.get('/community')
def community():
    """Membres publics groupés par domaine. Optimisé : 3 requêtes fixes (pas N+1)."""
    domains = Domain.query.options(joinedload(Domain.supervisor))\
                          .filter_by(active=True).order_by(Domain.position).all()
    domain_ids = [d.id for d in domains]

    # 1 requête pour tous les members publics, plafonnée côté DB
    MEMBERS_PREVIEW = 20
    members_by_domain = defaultdict(list)
    counts_by_domain = defaultdict(int)
    if domain_ids:
        # compte total par domaine (1 requête GROUP BY)
        count_rows = db.session.query(User.main_domain_id, db.func.count(User.id)).filter(
            User.main_domain_id.in_(domain_ids),
            User.role == 'subscriber',
            User.public_profile == True,  # noqa
            User.active == True,  # noqa
        ).group_by(User.main_domain_id).all()
        for did, n in count_rows:
            counts_by_domain[did] = n

        # members triés par récence, on en prend le maximum raisonnable
        all_members = User.query.filter(
            User.main_domain_id.in_(domain_ids),
            User.role == 'subscriber',
            User.public_profile == True,  # noqa
            User.active == True,  # noqa
        ).order_by(User.created_at.desc()).limit(len(domain_ids) * MEMBERS_PREVIEW).all()
        for m in all_members:
            bucket = members_by_domain[m.main_domain_id]
            if len(bucket) < MEMBERS_PREVIEW:
                bucket.append(m)

    out = []
    for d in domains:
        supervisor = None
        if d.supervisor:
            sup = d.supervisor
            supervisor = {
                'id': sup.id,
                'full_name': f"{sup.first_name or ''} {sup.last_name or ''}".strip(),
                'avatar_url': sup.avatar_url,
                'linkedin_url': sup.linkedin_url,
            }
        out.append({
            'domain': d.to_dict_brief(),
            'supervisor': supervisor,
            'members_count': counts_by_domain.get(d.id, 0),
            'members': [
                {
                    'id': m.id,
                    'full_name': f"{m.first_name or ''} {m.last_name or ''}".strip(),
                    'school': m.school,
                    'city': m.city,
                    'avatar_url': m.avatar_url,
                }
                for m in members_by_domain.get(d.id, [])
            ],
        })
    return jsonify({'community': out})


@public_bp.get('/supervisors')
def supervisors():
    """Liste des Superviseurs publics (max 100, joinedload domaine)."""
    sups = User.query.options(joinedload(User.main_domain))\
                     .filter_by(role='supervisor', active=True, public_profile=True)\
                     .order_by(User.created_at.desc()).limit(100).all()
    return jsonify({
        'supervisors': [
            {
                'id': s.id,
                'full_name': f"{s.first_name or ''} {s.last_name or ''}".strip(),
                'bio': s.bio,
                'school': s.school,
                'avatar_url': s.avatar_url,
                'linkedin_url': s.linkedin_url,
                'github_url': s.github_url,
                'main_domain': s.main_domain.to_dict_brief() if s.main_domain else None,
            }
            for s in sups
        ]
    })


@public_bp.get('/reviews')
def reviews():
    """Témoignages publiés. Pagination ?page=1&per_page=20 (max 50)."""
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(50, max(1, request.args.get('per_page', 20, type=int)))
    query = Review.query.filter_by(published=True).order_by(
        Review.featured.desc(), Review.created_at.desc()
    )
    total = query.count()
    items = query.limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'reviews': [r.to_dict() for r in items],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })
