"""Routes : cahier des charges PDF + pages explicatives d'un projet + cahier HTML dynamique."""
import os
import uuid
import html
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app, Response
from werkzeug.utils import secure_filename
from app import db
from app.models.project import Project
from app.models.explanation_page import ExplanationPage, slugify
from app.models.user import User
from app.utils.decorators import role_required

bp = Blueprint('project_resources', __name__)


ALLOWED_PDF_EXT = {'pdf'}
MAX_PDF_SIZE = 20 * 1024 * 1024  # 20 Mo


def _count_pdf_pages(path):
    """Compte les pages d'un PDF via pypdf. Retourne None si erreur."""
    try:
        from pypdf import PdfReader
        reader = PdfReader(path)
        return len(reader.pages)
    except Exception:
        return None


def _check_can_edit_project(project, user_id):
    """Un admin peut éditer tout projet. Un superviseur seulement ceux de ses domaines."""
    user = User.query.get(user_id)
    if not user:
        return False
    if user.role == 'admin':
        return True
    if user.role == 'supervisor':
        # Superviseur peut éditer les projets des domaines qu'il supervise
        if project.phase and project.phase.domain and project.phase.domain.supervisor_id == user.id:
            return True
    return False


# ═════════════════════════════════════════════════════════
# CAHIER DES CHARGES PDF
# ═════════════════════════════════════════════════════════

@bp.route('/api/projects/<int:project_id>/specs-pdf', methods=['POST'])
@role_required('supervisor', 'admin')
def upload_specs_pdf(project_id, current_user):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    if not _check_can_edit_project(project, current_user.id):
        return jsonify({'error': 'Forbidden'}), 403

    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    if not file or file.filename == '':
        return jsonify({'error': 'Empty file'}), 400

    filename_secure = secure_filename(file.filename or 'specs.pdf')
    ext = filename_secure.rsplit('.', 1)[-1].lower() if '.' in filename_secure else ''
    if ext not in ALLOWED_PDF_EXT:
        return jsonify({'error': 'Only PDF allowed'}), 400

    # Vérifier taille
    file.seek(0, 2)
    size = file.tell()
    file.seek(0)
    if size > MAX_PDF_SIZE:
        return jsonify({'error': f'File too large (max {MAX_PDF_SIZE // 1024 // 1024} MB)'}), 400

    # Sauvegarde disque
    upload_root = current_app.config.get('UPLOAD_FOLDER', '/app/uploads')
    pdf_dir = os.path.join(upload_root, 'pdf')
    os.makedirs(pdf_dir, exist_ok=True)
    unique_name = f'project-{project_id}-specs-{uuid.uuid4().hex[:8]}.pdf'
    dest_path = os.path.join(pdf_dir, unique_name)
    file.save(dest_path)

    # Compter pages (optionnel, échec non bloquant)
    pages_count = _count_pdf_pages(dest_path)

    # Mettre à jour le projet
    project.specs_pdf_url = f'/uploads/pdf/{unique_name}'
    project.specs_pdf_name = filename_secure
    project.specs_pdf_pages = pages_count
    project.specs_pdf_size = size
    project.specs_uploaded_at = datetime.utcnow()
    project.specs_uploaded_by_id = current_user.id
    db.session.commit()

    return jsonify({'project': project.to_dict_full()}), 200


@bp.route('/api/projects/<int:project_id>/specs-pdf', methods=['DELETE'])
@role_required('supervisor', 'admin')
def delete_specs_pdf(project_id, current_user):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    if not _check_can_edit_project(project, current_user.id):
        return jsonify({'error': 'Forbidden'}), 403

    # Supprimer fichier disque si présent
    if project.specs_pdf_url:
        try:
            upload_root = current_app.config.get('UPLOAD_FOLDER', '/app/uploads')
            rel = project.specs_pdf_url.replace('/uploads/', '', 1)
            full = os.path.join(upload_root, rel)
            if os.path.exists(full):
                os.remove(full)
        except Exception:
            pass

    project.specs_pdf_url = None
    project.specs_pdf_name = None
    project.specs_pdf_pages = None
    project.specs_pdf_size = None
    project.specs_uploaded_at = None
    project.specs_uploaded_by_id = None
    db.session.commit()
    return jsonify({'message': 'PDF deleted'}), 200


# ═════════════════════════════════════════════════════════
# PAGES EXPLICATIVES (CRUD)
# ═════════════════════════════════════════════════════════

@bp.route('/api/projects/<int:project_id>/pages', methods=['GET'])
def list_pages(project_id):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    pages = [p.to_dict(include_content=False) for p in sorted(project.explanation_pages, key=lambda x: x.order or 0)]
    return jsonify({'pages': pages}), 200


@bp.route('/api/projects/<int:project_id>/pages/<string:slug>', methods=['GET'])
def get_page(project_id, slug):
    page = ExplanationPage.query.filter_by(project_id=project_id, slug=slug).first()
    if not page:
        return jsonify({'error': 'Page not found'}), 404
    return jsonify({'page': page.to_dict(include_content=True)}), 200


@bp.route('/api/projects/<int:project_id>/pages', methods=['POST'])
@role_required('supervisor', 'admin')
def create_page(project_id, current_user):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    if not _check_can_edit_project(project, current_user.id):
        return jsonify({'error': 'Forbidden'}), 403

    data = request.get_json() or {}
    title = (data.get('title') or '').strip()
    content = (data.get('content') or '').strip()
    if len(title) < 3:
        return jsonify({'error': 'Title too short'}), 400
    if len(content) < 10:
        return jsonify({'error': 'Content too short'}), 400

    base_slug = slugify(title) or 'page'
    slug = base_slug
    counter = 1
    while ExplanationPage.query.filter_by(project_id=project_id, slug=slug).first():
        counter += 1
        slug = f"{base_slug}-{counter}"

    max_order = db.session.query(db.func.max(ExplanationPage.order)).filter_by(project_id=project_id).scalar() or 0

    page = ExplanationPage(
        project_id=project_id,
        title=title,
        subtitle=(data.get('subtitle') or '').strip()[:400] or None,
        slug=slug,
        content=content,
        reading_time=data.get('reading_time'),
        emoji=(data.get('emoji') or '').strip()[:10] or None,
        cover_image_url=(data.get('cover_image_url') or '').strip()[:500] or None,
        order=max_order + 1,
    )
    db.session.add(page)
    db.session.commit()
    return jsonify({'page': page.to_dict()}), 201


@bp.route('/api/projects/<int:project_id>/pages/<int:page_id>', methods=['PATCH'])
@role_required('supervisor', 'admin')
def update_page(project_id, page_id, current_user):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    if not _check_can_edit_project(project, current_user.id):
        return jsonify({'error': 'Forbidden'}), 403

    page = ExplanationPage.query.filter_by(id=page_id, project_id=project_id).first()
    if not page:
        return jsonify({'error': 'Page not found'}), 404

    data = request.get_json() or {}
    new_title = data.get('title')
    for field in ['title', 'subtitle', 'content', 'reading_time', 'emoji', 'cover_image_url', 'order']:
        if field in data:
            setattr(page, field, data[field])

    if new_title and new_title != page.title:
        base_slug = slugify(new_title) or 'page'
        new_slug = base_slug
        counter = 1
        while ExplanationPage.query.filter(
            ExplanationPage.project_id == project_id,
            ExplanationPage.slug == new_slug,
            ExplanationPage.id != page_id,
        ).first():
            counter += 1
            new_slug = f"{base_slug}-{counter}"
        page.slug = new_slug

    db.session.commit()
    return jsonify({'page': page.to_dict()}), 200


@bp.route('/api/projects/<int:project_id>/pages/<int:page_id>', methods=['DELETE'])
@role_required('supervisor', 'admin')
def delete_page(project_id, page_id, current_user):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404
    if not _check_can_edit_project(project, current_user.id):
        return jsonify({'error': 'Forbidden'}), 403

    page = ExplanationPage.query.filter_by(id=page_id, project_id=project_id).first()
    if not page:
        return jsonify({'error': 'Page not found'}), 404

    db.session.delete(page)
    db.session.commit()
    return jsonify({'message': 'Page deleted'}), 200


# ═════════════════════════════════════════════════════════
# CAHIER DES CHARGES HTML DYNAMIQUE (2 pages A4)
# ═════════════════════════════════════════════════════════

def _esc(s):
    """HTML escape avec fallback."""
    return html.escape(str(s)) if s is not None else ''


def _render_cahier_html(project):
    """Génère le cahier des charges HTML 2 pages A4 au format roadmap Fadhel."""
    phase = project.phase
    domain = phase.domain if phase else None
    stack = project.stack or []
    stack_str = ' · '.join(stack) if stack else 'À définir'
    context = project.professional_context or 'Contexte à compléter par le superviseur.'
    market = (context.split('—')[0].strip() if '—' in context else context)[:60]

    learning_obj = project.learning_objectives or [f'Maîtriser {s}' for s in stack[:3]] or ['Objectif 1', 'Objectif 2', 'Objectif 3']
    success_criteria = project.success_criteria or ['Fonctionne end-to-end', 'Documentation complète', 'Tests > 70% couverture']
    year = project.created_at.year if project.created_at else 2026

    # Méthodologie steps
    methodology = project.methodology_steps or [
        {'title': 'Setup + architecture + POC', 'duration': 'Semaine 1'},
        {'title': 'Développement modules core', 'duration': 'Semaines 2-3'},
        {'title': 'Intégration IA / ML', 'duration': 'Semaine 4'},
        {'title': 'Dashboard + tests + doc + démo', 'duration': 'Semaine 5'},
    ]
    steps_rows = ''
    for i, s in enumerate(methodology[:4], 1):
        t = s.get('title') if isinstance(s, dict) else str(s)
        d = s.get('duration') if isinstance(s, dict) else '1 sem'
        steps_rows += f'<tr><td>S{i}</td><td>{_esc(d)}</td><td>{_esc(t)}</td></tr>'

    # KPIs
    pitfalls = project.pitfalls or []
    kpis_list = []
    if project.duration_hours:
        kpis_list.append(f"Durée cible : {project.duration_hours}h")
    kpis_list.extend([f'Objectif : {_esc(o)}' for o in (learning_obj[:2] if learning_obj else [])])
    kpis_html = ''.join([f'<span class="kpi">{_esc(k)}</span>' for k in kpis_list])

    # Stack tri-colonnes
    n = len(stack)
    stack_back = ' / '.join(stack[:n//3]) or 'Python / Flask' if n > 0 else 'Python / Flask'
    stack_ai = ' / '.join(stack[n//3:2*n//3]) or 'Scikit-learn' if n > 0 else 'Scikit-learn'
    stack_infra = ' / '.join(stack[2*n//3:]) or 'Docker / PostgreSQL' if n > 0 else 'Docker / PostgreSQL'

    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>{_esc(project.title)} — Cahier des charges</title>
<style>
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing: border-box; }}
  body {{ font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a2e; margin: 0; background: #e8ecf1; }}
  .page {{ width: 210mm; min-height: 297mm; padding: 15mm; margin: 10mm auto; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1); page-break-after: always; position: relative; }}
  .header {{ display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0066cc; padding-bottom: 10px; margin-bottom: 15px; }}
  .header h1 {{ margin: 0; color: #0066cc; font-size: 22px; }}
  .header .sub {{ color: #666; font-size: 11px; margin-top: 3px; }}
  .badges {{ display: flex; gap: 5px; flex-wrap: wrap; }}
  .badge {{ background: #0066cc; color: white; padding: 3px 10px; border-radius: 3px; font-size: 10px; font-weight: 600; }}
  .badge.year {{ background: #28a745; }}
  .badge.market {{ background: #d9534f; }}
  h2 {{ color: #003366; font-size: 14px; margin: 15px 0 8px 0; border-left: 4px solid #0066cc; padding-left: 8px; }}
  p, li {{ font-size: 11px; line-height: 1.5; }}
  .grid-2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }}
  .grid-3 {{ display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }}
  .card {{ background: #f5f7fa; border-left: 3px solid #0066cc; padding: 8px 10px; border-radius: 3px; font-size: 11px; }}
  .card strong {{ color: #0066cc; display: block; margin-bottom: 3px; }}
  .kpi {{ display: inline-block; background: #e8f4fd; color: #0066cc; padding: 3px 8px; margin: 2px; border-radius: 12px; font-size: 10px; font-weight: 600; }}
  table {{ width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 10px; }}
  th {{ background: #0066cc; color: white; padding: 5px 8px; text-align: left; }}
  td {{ padding: 5px 8px; border-bottom: 1px solid #e0e0e0; }}
  .arch {{ background: #1a1a2e; color: #00ff88; padding: 15px; border-radius: 4px; font-family: 'Courier New', monospace; font-size: 10px; white-space: pre; overflow-x: auto; margin: 10px 0; }}
  .footer {{ position: absolute; bottom: 15mm; left: 15mm; right: 15mm; font-size: 9px; color: #999; border-top: 1px solid #eee; padding-top: 5px; }}
  @media print {{ body {{ background: white; }} .page {{ margin: 0; box-shadow: none; }} }}
</style>
</head>
<body>

<!-- ═══ PAGE 1 ═══ -->
<div class="page">
  <div class="header">
    <div>
      <h1>{_esc(project.title)}</h1>
      <div class="sub"><strong>Fadhel Soudani</strong> — ICT Engineer @ENIG Gabès</div>
      <div class="sub">Cybersecurity + AI + Agentic AI | 2026-2028</div>
    </div>
    <div class="badges">
      <span class="badge">PHASE {_esc(phase.position if phase else '?')}</span>
      <span class="badge year">{year}</span>
      <span class="badge market">{_esc(market)}</span>
    </div>
  </div>

  <h2>1. Contexte &amp; Problématique</h2>
  <p>{_esc(project.short_description or project.full_description or 'Description à venir.')}</p>
  {f'<p>{_esc(project.full_description[:400])}</p>' if project.full_description and project.full_description != project.short_description else ''}

  <h2>2. Objectifs d'apprentissage</h2>
  <div class="grid-2">
    <div class="card"><strong>Fonctionnels</strong>
      <ul style="margin:4px 0; padding-left:15px;">
        {''.join(f'<li>{_esc(o)}</li>' for o in learning_obj[:4])}
      </ul>
    </div>
    <div class="card"><strong>Techniques</strong>
      <ul style="margin:4px 0; padding-left:15px;">
        {''.join(f'<li>Maîtriser {_esc(s)}</li>' for s in stack[:4])}
      </ul>
    </div>
  </div>

  <h2>3. Marché cible &amp; Valeur ajoutée</h2>
  <div class="grid-3">
    <div class="card"><strong>Marché</strong>{_esc(market)}</div>
    <div class="card"><strong>Domaine</strong>{_esc(domain.icon + ' ' + domain.name if domain else 'Cybersécurité')}</div>
    <div class="card"><strong>Phase</strong>{_esc((phase.emoji or '') + ' ' + (phase.title or '') if phase else '-')}</div>
  </div>

  <h2>4. Critères de réussite</h2>
  <ul style="padding-left: 18px;">
    {''.join(f'<li>{_esc(c)}</li>' for c in success_criteria[:6])}
  </ul>

  {f'''<h2>5. Pièges à éviter</h2>
  <ul style="padding-left: 18px;">
    {''.join(f'<li>{_esc(p)}</li>' for p in pitfalls[:5])}
  </ul>''' if pitfalls else ''}

  <div class="footer">Page 1/2 — Cahier des charges {_esc(project.title)} — Fadhel Soudani © {year}</div>
</div>

<!-- ═══ PAGE 2 ═══ -->
<div class="page">
  <div class="header">
    <div>
      <h1 style="font-size:16px;">{_esc(project.title)} — Spécifications techniques</h1>
      <div class="sub">Architecture, stack, planning, KPIs</div>
    </div>
    <div class="badges"><span class="badge">TECH</span></div>
  </div>

  <h2>6. Stack technique</h2>
  <div class="grid-3">
    <div class="card"><strong>Backend</strong>{_esc(stack_back)}</div>
    <div class="card"><strong>AI/ML</strong>{_esc(stack_ai)}</div>
    <div class="card"><strong>Infra</strong>{_esc(stack_infra)}</div>
  </div>
  <p style="margin-top:8px;"><strong>Stack complet :</strong> {_esc(stack_str)}</p>

  <h2>7. Architecture (schéma générique)</h2>
  <div class="arch">
┌─────────────────────────────────────────────────┐
│  [INPUT]  →  [CORE LOGIC]  →  [OUTPUT]          │
│      ↓            ↓              ↓              │
│  [DATA]      [AI LAYER]    [API / UI]           │
│                   ↓                             │
│           [DASHBOARD / REPORT]                  │
└─────────────────────────────────────────────────┘
  </div>

  <h2>8. Livrables</h2>
  <table>
    <tr><th>#</th><th>Livrable</th><th>Format</th></tr>
    <tr><td>1</td><td>Code source</td><td>Git repo + ZIP</td></tr>
    <tr><td>2</td><td>Documentation technique</td><td>Markdown + README</td></tr>
    <tr><td>3</td><td>Dashboard / interface</td><td>Web</td></tr>
    <tr><td>4</td><td>Vidéo démo</td><td>MP4 3-5 min</td></tr>
    <tr><td>5</td><td>Rapport de test</td><td>PDF</td></tr>
  </table>

  <h2>9. Planning (Sprints)</h2>
  <table>
    <tr><th>Sprint</th><th>Durée</th><th>Contenu</th></tr>
    {steps_rows}
  </table>

  <h2>10. KPIs &amp; objectifs mesurables</h2>
  <div>{kpis_html}</div>

  <h2>11. Critères d'acceptation</h2>
  <ol style="font-size:11px; padding-left: 20px;">
    <li>Le système fonctionne en end-to-end sans intervention manuelle</li>
    <li>Documentation complète (README, API docs, architecture)</li>
    <li>Tests unitaires + intégration (couverture &gt; 70%)</li>
    <li>Déploiement Docker Compose en 1 commande</li>
    <li>Vidéo démo réalisée (3-5 min)</li>
  </ol>

  <div class="footer">Page 2/2 — Cahier des charges {_esc(project.title)} — Fadhel Soudani © {year}</div>
</div>

</body>
</html>"""


@bp.route('/api/projects/<int:project_id>/cahier.html', methods=['GET'])
def get_cahier_html(project_id):
    """Retourne le cahier des charges HTML 2 pages A4 du projet (généré dynamiquement)."""
    project = Project.query.get(project_id)
    if not project:
        return '<h1>Projet introuvable</h1>', 404
    html_content = _render_cahier_html(project)
    return Response(html_content, mimetype='text/html; charset=utf-8')
