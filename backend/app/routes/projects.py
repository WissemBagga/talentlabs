"""Projects routes — CRUD + uploads fichiers."""
from flask import Blueprint, request, jsonify
from app import db
from app.models.project import Project
from app.models.phase import Phase
from app.utils.decorators import supervisor_required, subscriber_required
from app.utils.uploads import save_uploaded_file

projects_bp = Blueprint('projects', __name__)


@projects_bp.get('/<int:project_id>')
def get_project(project_id):
    """Détail complet d'un projet."""
    project = Project.query.get_or_404(project_id)
    project.views_count = (project.views_count or 0) + 1
    db.session.commit()
    return jsonify({'project': project.to_dict_full()})


@projects_bp.post('')
@supervisor_required
def create_project(current_user):
    data = request.get_json() or {}
    phase_id = data.get('phase_id')
    if not phase_id:
        return jsonify({'error': 'phase_id requis'}), 400
    phase = Phase.query.get_or_404(phase_id)

    if current_user.role == 'supervisor' and phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403

    max_pos = db.session.query(db.func.max(Project.position)).filter_by(phase_id=phase_id).scalar() or 0
    project = Project(
        phase_id=phase_id,
        position=data.get('position', max_pos + 1),
        title=data.get('title'),
        short_description=data.get('short_description'),
        full_description=data.get('full_description'),
        stack=data.get('stack', []),
        difficulty=data.get('difficulty', 3),
        duration_hours=data.get('duration_hours'),
        professional_context=data.get('professional_context'),
        learning_objectives=data.get('learning_objectives', []),
        methodology_steps=data.get('methodology_steps', []),
        success_criteria=data.get('success_criteria', []),
        pitfalls=data.get('pitfalls', []),
        cover_image_url=data.get('cover_image_url'),
        status=data.get('status', 'draft'),
    )
    db.session.add(project)
    db.session.commit()
    return jsonify({'project': project.to_dict_full()}), 201


@projects_bp.patch('/<int:project_id>')
@supervisor_required
def update_project(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    data = request.get_json() or {}
    for field in ['title', 'short_description', 'full_description', 'difficulty',
                  'duration_hours', 'professional_context', 'status', 'position',
                  'cover_image_url']:
        if field in data:
            setattr(project, field, data[field])
    for json_field in ['stack', 'learning_objectives', 'methodology_steps',
                       'success_criteria', 'pitfalls']:
        if json_field in data:
            setattr(project, json_field, data[json_field] or [])
    db.session.commit()
    return jsonify({'project': project.to_dict_full()})


@projects_bp.delete('/<int:project_id>')
@supervisor_required
def delete_project(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    db.session.delete(project)
    db.session.commit()
    return jsonify({'ok': True})


# --- Uploads ressources TalentLab ---
@projects_bp.post('/<int:project_id>/upload-pdf')
@supervisor_required
def upload_pdf(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    file = request.files.get('file')
    url = save_uploaded_file(file, 'pdf', {'pdf'})
    if not url:
        return jsonify({'error': 'Fichier PDF invalide'}), 400
    project.pdf_cahier_url = url
    db.session.commit()
    return jsonify({'pdf_cahier_url': url})


@projects_bp.post('/<int:project_id>/upload-zip')
@supervisor_required
def upload_zip(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    file = request.files.get('file')
    url = save_uploaded_file(file, 'zip', {'zip'})
    if not url:
        return jsonify({'error': 'Fichier ZIP invalide'}), 400
    project.zip_starter_url = url
    db.session.commit()
    return jsonify({'zip_starter_url': url})


@projects_bp.post('/<int:project_id>/upload-video')
@supervisor_required
def upload_video(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    file = request.files.get('file')
    url = save_uploaded_file(file, 'videos', {'mp4', 'webm', 'mov'})
    if not url:
        return jsonify({'error': 'Fichier vidéo invalide'}), 400
    project.video_demo_url = url
    db.session.commit()
    return jsonify({'video_demo_url': url})


@projects_bp.post('/<int:project_id>/upload-cover')
@supervisor_required
def upload_cover(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    file = request.files.get('file')
    url = save_uploaded_file(file, 'images', {'jpg', 'jpeg', 'png', 'webp'})
    if not url:
        return jsonify({'error': 'Image invalide (jpg/png/webp)'}), 400
    project.cover_image_url = url
    db.session.commit()
    return jsonify({'cover_image_url': url})


@projects_bp.post('/<int:project_id>/upload-screenshot')
@supervisor_required
def upload_screenshot(project_id, current_user):
    """Upload une screenshot supplémentaire (max 3 au total)."""
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    current = list(project.screenshots or [])
    if len(current) >= 3:
        return jsonify({'error': 'Maximum 3 screenshots atteint. Supprimez-en une avant.'}), 400
    file = request.files.get('file')
    url = save_uploaded_file(file, 'images', {'jpg', 'jpeg', 'png', 'webp'})
    if not url:
        return jsonify({'error': 'Image invalide (jpg/png/webp)'}), 400
    current.append(url)
    project.screenshots = current
    db.session.commit()
    return jsonify({'screenshots': current})


@projects_bp.delete('/<int:project_id>/screenshot')
@supervisor_required
def delete_screenshot(project_id, current_user):
    project = Project.query.get_or_404(project_id)
    if current_user.role == 'supervisor' and project.phase.domain.supervisor_id != current_user.id:
        return jsonify({'error': 'Non autorisé'}), 403
    data = request.get_json() or {}
    url = data.get('url')
    if not url:
        return jsonify({'error': 'URL requise'}), 400
    current = list(project.screenshots or [])
    current = [u for u in current if u != url]
    project.screenshots = current
    db.session.commit()
    return jsonify({'screenshots': current})


@projects_bp.post('/<int:project_id>/started')
@subscriber_required
def mark_started(project_id, current_user):
    """Abonné clique 'Je commence ce projet'."""
    project = Project.query.get_or_404(project_id)
    project.students_started = (project.students_started or 0) + 1
    db.session.commit()
    return jsonify({'ok': True, 'students_started': project.students_started})
