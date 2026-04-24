"""Routes guides pédagogiques (Prompts IA / Rapports / CV)."""
from flask import Blueprint, request, jsonify
from app import db
from app.models.guide import Guide, slugify
from app.utils.decorators import role_required

guides_bp = Blueprint('guides', __name__)

VALID_CATEGORIES = {'prompts', 'rapports', 'cv'}


@guides_bp.get('')
def list_guides():
    """Liste publique des guides. Filtrage par catégorie optionnel."""
    category = request.args.get('category')
    q = Guide.query
    if category:
        q = q.filter_by(category=category)
    q = q.order_by(Guide.category.asc(), Guide.position.asc(), Guide.id.asc())
    guides = q.limit(200).all()
    return jsonify({'guides': [g.to_dict(include_content=False) for g in guides]})


@guides_bp.get('/<slug>')
def get_guide(slug):
    guide = Guide.query.filter_by(slug=slug).first()
    if not guide:
        return jsonify({'error': 'Guide introuvable'}), 404
    return jsonify({'guide': guide.to_dict(include_content=True)})


@guides_bp.post('')
@role_required('admin', 'supervisor')
def create_guide(current_user):
    data = request.get_json() or {}
    title = (data.get('title') or '').strip()
    content = (data.get('content') or '').strip()
    category = (data.get('category') or '').strip().lower()
    if len(title) < 3:
        return jsonify({'error': 'Titre trop court'}), 400
    if len(content) < 10:
        return jsonify({'error': 'Contenu trop court'}), 400
    if category not in VALID_CATEGORIES:
        return jsonify({'error': f'Catégorie invalide (valeurs: {", ".join(VALID_CATEGORIES)})'}), 400

    base = slugify(title)
    slug = base
    i = 1
    while Guide.query.filter_by(slug=slug).first():
        i += 1
        slug = f'{base}-{i}'

    max_pos = db.session.query(db.func.max(Guide.position)).filter_by(category=category).scalar() or 0

    g = Guide(
        category=category,
        slug=slug,
        title=title,
        subtitle=(data.get('subtitle') or '').strip()[:400] or None,
        emoji=(data.get('emoji') or '').strip()[:10] or None,
        content=content,
        reading_time=data.get('reading_time'),
        tags=data.get('tags') or [],
        position=data.get('position') or (max_pos + 1),
        created_by_id=current_user.id,
    )
    db.session.add(g)
    db.session.commit()
    return jsonify({'guide': g.to_dict()}), 201


@guides_bp.patch('/<int:guide_id>')
@role_required('admin', 'supervisor')
def update_guide(guide_id, current_user):
    guide = Guide.query.get_or_404(guide_id)
    data = request.get_json() or {}

    new_title = data.get('title')
    for field in ['title', 'subtitle', 'emoji', 'content', 'reading_time', 'tags', 'position', 'category']:
        if field in data:
            if field == 'category' and data[field] not in VALID_CATEGORIES:
                return jsonify({'error': 'Catégorie invalide'}), 400
            setattr(guide, field, data[field])

    if new_title and new_title != guide.title:
        base = slugify(new_title)
        slug = base
        i = 1
        while Guide.query.filter(Guide.slug == slug, Guide.id != guide_id).first():
            i += 1
            slug = f'{base}-{i}'
        guide.slug = slug

    db.session.commit()
    return jsonify({'guide': guide.to_dict()})


@guides_bp.delete('/<int:guide_id>')
@role_required('admin', 'supervisor')
def delete_guide(guide_id, current_user):
    guide = Guide.query.get_or_404(guide_id)
    db.session.delete(guide)
    db.session.commit()
    return jsonify({'ok': True})
