"""Phases routes — CRUD + gestion."""
from flask import Blueprint, request, jsonify
from app import db
from app.models.phase import Phase, Certification, YoutubeChannel, Lab
from app.models.domain import Domain
from app.models.project import Project
from app.utils.decorators import supervisor_required

phases_bp = Blueprint('phases', __name__)


@phases_bp.get('/<int:phase_id>')
def get_phase(phase_id):
    """Détail d'une phase avec ses projets + certifs + YT + labs."""
    phase = Phase.query.get_or_404(phase_id)
    return jsonify({
        'phase': phase.to_dict(),
        'domain': phase.domain.to_dict_brief(),
        'projects': [p.to_dict_brief() for p in phase.projects.order_by(Project.position).all()],
        'certifications': [c.to_dict() for c in phase.certifications.order_by(Certification.position).all()],
        'youtube_channels': [y.to_dict() for y in phase.youtube_channels.order_by(YoutubeChannel.position).all()],
        'labs': [l.to_dict() for l in phase.labs.order_by(Lab.position).all()],
    })


@phases_bp.post('')
@supervisor_required
def create_phase(current_user):
    data = request.get_json() or {}
    domain_id = data.get('domain_id')
    if not domain_id:
        return jsonify({'error': 'domain_id requis'}), 400
    domain = Domain.query.get(domain_id)
    if not domain:
        return jsonify({'error': 'Domaine introuvable'}), 404

    # Superviseur = uniquement son domaine
    if current_user.role == 'supervisor' and domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Vous ne pouvez modifier que votre domaine'}), 403

    max_pos = db.session.query(db.func.max(Phase.position)).filter_by(domain_id=domain_id).scalar() or 0
    phase = Phase(
        domain_id=domain_id,
        position=data.get('position', max_pos + 1),
        title=data.get('title'),
        subtitle=data.get('subtitle'),
        description=data.get('description'),
        emoji=data.get('emoji', '📂'),
        duration_hours=data.get('duration_hours'),
        status=data.get('status', 'draft'),
    )
    db.session.add(phase)
    db.session.commit()
    return jsonify({'phase': phase.to_dict()}), 201


@phases_bp.patch('/<int:phase_id>')
@supervisor_required
def update_phase(phase_id, current_user):
    phase = Phase.query.get_or_404(phase_id)
    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403

    data = request.get_json() or {}
    for field in ['title', 'subtitle', 'description', 'emoji',
                  'duration_hours', 'status', 'position']:
        if field in data:
            setattr(phase, field, data[field])
    db.session.commit()
    return jsonify({'phase': phase.to_dict()})


@phases_bp.delete('/<int:phase_id>')
@supervisor_required
def delete_phase(phase_id, current_user):
    phase = Phase.query.get_or_404(phase_id)
    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    db.session.delete(phase)
    db.session.commit()
    return jsonify({'ok': True})


@phases_bp.post('/reorder')
@supervisor_required
def reorder_phases(current_user):
    """Réordonner les phases (drag & drop). Body: {phases: [{id, position}]}."""
    data = request.get_json() or {}
    for item in data.get('phases', []):
        phase = Phase.query.get(item.get('id'))
        if phase:
            if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
                continue
            phase.position = item.get('position', phase.position)
    db.session.commit()
    return jsonify({'ok': True})


# --- Certifications ---
@phases_bp.post('/<int:phase_id>/certifications')
@supervisor_required
def add_certification(phase_id, current_user):
    phase = Phase.query.get_or_404(phase_id)
    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    data = request.get_json() or {}
    cert = Certification(
        phase_id=phase_id,
        name=data.get('name', ''),
        organism=data.get('organism'),
        url=data.get('url'),
        level=data.get('level'),
        is_free=data.get('is_free', True),
        position=data.get('position', 0),
    )
    db.session.add(cert)
    db.session.commit()
    return jsonify({'certification': cert.to_dict()}), 201


@phases_bp.delete('/certifications/<int:cert_id>')
@supervisor_required
def delete_certification(cert_id, current_user):
    cert = Certification.query.get_or_404(cert_id)
    if current_user.role == 'supervisor' and cert.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    db.session.delete(cert)
    db.session.commit()
    return jsonify({'ok': True})


# --- YouTube Channels ---
@phases_bp.post('/<int:phase_id>/youtube')
@supervisor_required
def add_youtube(phase_id, current_user):
    phase = Phase.query.get_or_404(phase_id)
    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    data = request.get_json() or {}
    yt = YoutubeChannel(
        phase_id=phase_id,
        name=data.get('name', ''),
        url=data.get('url'),
        description=data.get('description'),
        language=data.get('language', 'fr'),
        position=data.get('position', 0),
    )
    db.session.add(yt)
    db.session.commit()
    return jsonify({'youtube': yt.to_dict()}), 201


@phases_bp.delete('/youtube/<int:yt_id>')
@supervisor_required
def delete_youtube(yt_id, current_user):
    yt = YoutubeChannel.query.get_or_404(yt_id)
    if current_user.role == 'supervisor' and yt.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    db.session.delete(yt)
    db.session.commit()
    return jsonify({'ok': True})


# --- Labs ---
@phases_bp.post('/<int:phase_id>/labs')
@supervisor_required
def add_lab(phase_id, current_user):
    phase = Phase.query.get_or_404(phase_id)
    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    data = request.get_json() or {}
    lab = Lab(
        phase_id=phase_id,
        name=data.get('name', ''),
        url=data.get('url'),
        description=data.get('description'),
        is_free=data.get('is_free', True),
        pricing=data.get('pricing'),
        position=data.get('position', 0),
    )
    db.session.add(lab)
    db.session.commit()
    return jsonify({'lab': lab.to_dict()}), 201


@phases_bp.delete('/labs/<int:lab_id>')
@supervisor_required
def delete_lab(lab_id, current_user):
    lab = Lab.query.get_or_404(lab_id)
    if current_user.role == 'supervisor' and lab.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    db.session.delete(lab)
    db.session.commit()
    return jsonify({'ok': True})
