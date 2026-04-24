"""Reports routes — upload + feedback (rapports PFE / stage / projet)."""
from datetime import datetime
from flask import Blueprint, request, jsonify
from app import db
from app.models.report import UserReport
from app.models.user import User
from app.utils.decorators import subscriber_required, supervisor_required
from app.utils.uploads import save_uploaded_file

reports_bp = Blueprint('reports', __name__)

VALID_TYPES = {'pfe', 'stage', 'projet', 'autre'}


@reports_bp.post('/upload')
@subscriber_required
def upload_report(current_user):
    file = request.files.get('file')
    description = request.form.get('description', '')
    report_type = (request.form.get('report_type') or 'pfe').lower()
    if report_type not in VALID_TYPES:
        report_type = 'pfe'
    url = save_uploaded_file(file, 'reports', {'pdf'})
    if not url:
        return jsonify({'error': 'Fichier rapport PDF invalide'}), 400
    report = UserReport(
        user_id=current_user.id,
        report_url=url,
        original_filename=file.filename,
        description=description,
        report_type=report_type,
        status='pending',
    )
    db.session.add(report)
    db.session.commit()
    return jsonify({'report': report.to_dict()}), 201


@reports_bp.get('/mine')
@subscriber_required
def my_reports(current_user):
    reports = UserReport.query.filter_by(user_id=current_user.id)\
                              .order_by(UserReport.created_at.desc()).limit(50).all()
    return jsonify({'reports': [r.to_dict() for r in reports]})


@reports_bp.get('/to-review')
@supervisor_required
def reports_to_review(current_user):
    """Rapports à commenter. Paginé ?page=1&per_page=50 (max 100)."""
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', 50, type=int)))

    if current_user.role == 'admin':
        query = UserReport.query.filter(UserReport.status.in_(['pending', 'in_review']))
    else:
        from app.models.domain import Domain
        domain = Domain.query.filter_by(supervisor_id=current_user.id).first()
        if not domain:
            return jsonify({'reports': [], 'total': 0, 'page': page, 'per_page': per_page, 'pages': 0})
        subq = db.session.query(User.id).filter_by(
            main_domain_id=domain.id, role='subscriber'
        ).subquery()
        query = UserReport.query.filter(
            UserReport.user_id.in_(subq),
            UserReport.status.in_(['pending', 'in_review']),
        )
    total = query.count()
    reports = query.order_by(UserReport.created_at.asc())\
                   .limit(per_page).offset((page - 1) * per_page).all()
    return jsonify({
        'reports': [r.to_dict(include_user=True) for r in reports],
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total else 0,
    })


@reports_bp.post('/<int:report_id>/feedback')
@supervisor_required
def feedback_report(report_id, current_user):
    report = UserReport.query.get_or_404(report_id)
    data = request.get_json() or {}
    feedback = data.get('feedback_text', '').strip()
    if not feedback:
        return jsonify({'error': 'feedback_text requis'}), 400
    report.feedback_text = feedback
    report.feedback_by_id = current_user.id
    report.feedback_at = datetime.utcnow()
    report.status = 'completed'
    db.session.commit()
    return jsonify({'report': report.to_dict(include_user=True)})
