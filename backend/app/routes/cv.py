"""CV routes — upload + feedback."""
from datetime import datetime
from flask import Blueprint, request, jsonify
from app import db
from app.models.cv import UserCV
from app.models.user import User
from app.utils.decorators import subscriber_required, supervisor_required
from app.utils.uploads import save_uploaded_file

cv_bp = Blueprint('cv', __name__)


@cv_bp.post('/upload')
@subscriber_required
def upload_cv(current_user):
    file = request.files.get('file')
    description = request.form.get('description', '')
    url = save_uploaded_file(file, 'cv', {'pdf'})
    if not url:
        return jsonify({'error': 'Fichier CV PDF invalide'}), 400
    cv = UserCV(
        user_id=current_user.id,
        cv_url=url,
        original_filename=file.filename,
        description=description,
        status='pending',
    )
    db.session.add(cv)
    db.session.commit()
    return jsonify({'cv': cv.to_dict()}), 201


@cv_bp.get('/mine')
@subscriber_required
def my_cvs(current_user):
    cvs = UserCV.query.filter_by(user_id=current_user.id)\
                      .order_by(UserCV.created_at.desc()).limit(50).all()
    return jsonify({'cvs': [c.to_dict() for c in cvs]})


@cv_bp.get('/to-review')
@supervisor_required
def cvs_to_review(current_user):
    """CV à commenter par le Superviseur. Paginé ?page=1&per_page=50 (max 100)."""
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 50, type=int)))

    if current_user.role == 'admin':
        query = UserCV.query.filter(UserCV.status.in_(['pending', 'in_review']))
    else:
        from app.models.domain import Domain
        domain = Domain.query.filter_by(supervisor_id=current_user.id).first()
        if not domain:
            return jsonify({'cvs': [], 'total': 0, 'page': page, 'per_page': per_page, 'pages': 0})
        # Sous-requête pour éviter de charger tous les user_ids en mémoire
        subq = db.session.query(User.id).filter_by(
            main_domain_id=domain.id, role='subscriber'
        ).subquery()
        query = UserCV.query.filter(
            UserCV.user_id.in_(subq),
            UserCV.status.in_(['pending', 'in_review']),
        )
    total = query.count()
    cvs = query.order_by(UserCV.created_at.asc())\
               .limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'cvs': [c.to_dict(include_user=True) for c in cvs],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@cv_bp.post('/<int:cv_id>/feedback')
@supervisor_required
def feedback_cv(cv_id, current_user):
    cv = UserCV.query.get_or_404(cv_id)
    data = request.get_json() or {}
    feedback = data.get('feedback_text', '').strip()
    if not feedback:
        return jsonify({'error': 'feedback_text requis'}), 400
    cv.feedback_text = feedback
    cv.feedback_by_id = current_user.id
    cv.feedback_at = datetime.utcnow()
    cv.status = 'completed'
    db.session.commit()
    return jsonify({'cv': cv.to_dict(include_user=True)})


@cv_bp.get('/examples')
def example_cvs():
    """Liste des CV d'exemple publiés par les Superviseurs (max 50, joinedload domaine)."""
    from sqlalchemy.orm import joinedload
    supervisors = User.query.options(joinedload(User.main_domain)).filter(
        User.role.in_(['supervisor', 'admin']),
        User.example_cv_url.isnot(None),
        User.active == True,  # noqa
    ).limit(50).all()
    return jsonify({
        'examples': [
            {
                'id': s.id,
                'full_name': f"{s.first_name or ''} {s.last_name or ''}".strip(),
                'role': s.role,
                'main_domain': s.main_domain.to_dict_brief() if s.main_domain else None,
                'avatar_url': s.avatar_url,
                'example_cv_url': s.example_cv_url,
                'example_cv_description': s.example_cv_description,
                'linkedin_url': s.linkedin_url,
            }
            for s in supervisors
        ]
    })
