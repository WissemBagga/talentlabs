"""Domains routes — public + CRUD."""
import re
from flask import Blueprint, request, jsonify
from app import db
from app.models.domain import Domain
from app.models.phase import Phase
from app.utils.decorators import admin_required, supervisor_required

domains_bp = Blueprint('domains', __name__)


def _slugify(text):
    text = (text or '').strip().lower()
    repl = {'à':'a','â':'a','ä':'a','é':'e','è':'e','ê':'e','ë':'e',
            'î':'i','ï':'i','ô':'o','ö':'o','ù':'u','û':'u','ü':'u',
            'ç':'c','ñ':'n'}
    for a, b in repl.items():
        text = text.replace(a, b)
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')[:100] or 'domaine'


@domains_bp.get('')
def list_domains():
    """Liste les 16 domaines — counts chargés en 3 requêtes (pas N+1)."""
    domains = Domain.query.filter_by(active=True).order_by(Domain.position).all()
    counts = Domain.bulk_counts([d.id for d in domains])
    return jsonify({'domains': [d.to_dict(counts=counts.get(d.id)) for d in domains]})


@domains_bp.get('/<slug>')
def get_domain(slug):
    """Détail d'un domaine + ses phases (counts phase en bulk)."""
    domain = Domain.query.filter_by(slug=slug, active=True).first()
    if not domain:
        return jsonify({'error': 'Domaine introuvable'}), 404
    phases = domain.phases.order_by(Phase.position).all()
    phase_counts = Phase.bulk_counts([p.id for p in phases])
    counts = Domain.bulk_counts([domain.id]).get(domain.id)
    return jsonify({
        'domain': domain.to_dict(counts=counts),
        'phases': [p.to_dict(counts=phase_counts.get(p.id)) for p in phases],
    })


@domains_bp.patch('/<int:domain_id>')
@supervisor_required
def update_domain(domain_id, current_user):
    domain = Domain.query.get_or_404(domain_id)
    data = request.get_json() or {}
    for field in ['name', 'icon', 'stack', 'description', 'status',
                  'supervisor_id', 'supervisor_name_cache', 'position', 'active']:
        if field in data:
            setattr(domain, field, data[field])
    db.session.commit()
    return jsonify({'domain': domain.to_dict()})


@domains_bp.post('')
@supervisor_required
def create_domain(current_user):
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    if not name:
        return jsonify({'error': 'Name requis'}), 400
    slug = (data.get('slug') or '').strip().lower() or _slugify(name)
    if Domain.query.filter_by(slug=slug).first():
        return jsonify({'error': f'Slug déjà utilisé : {slug}'}), 409
    max_pos = db.session.query(db.func.max(Domain.position)).scalar() or 0
    domain = Domain(
        name=name,
        slug=slug,
        icon=data.get('icon') or '📂',
        stack=data.get('stack') or '',
        status=data.get('status') or 'recruiting',
        supervisor_id=data.get('supervisor_id'),
        supervisor_name_cache=data.get('supervisor_name_cache'),
        position=data.get('position') or (max_pos + 1),
        active=True,
        description=data.get('description'),
    )
    db.session.add(domain)
    db.session.flush()  # obtient l'ID
    # Crée 12 phases vides par défaut (comme le seed initial)
    for i in range(1, 13):
        p = Phase(
            domain_id=domain.id,
            position=i,
            title=None,
            subtitle=None,
            description=None,
            emoji='📂',
            status='draft',
        )
        db.session.add(p)
    db.session.commit()
    return jsonify({'domain': domain.to_dict()}), 201


@domains_bp.delete('/<int:domain_id>')
@admin_required
def delete_domain(domain_id, current_user):
    domain = Domain.query.get_or_404(domain_id)
    # Soft delete pour préserver l'intégrité (projets/phases gardent leur lien)
    domain.active = False
    db.session.commit()
    return jsonify({'ok': True, 'message': 'Domaine désactivé (soft-delete)'})
