"""Project model — 10 projets par phase par défaut."""
from datetime import datetime
from app import db


# Relations dynamiques ajoutées en fin de fichier (après la classe)


class Project(db.Model):
    __tablename__ = 'projets'
    __table_args__ = (
        db.Index('ix_project_phase_status', 'phase_id', 'status'),
        db.Index('ix_project_phase_position', 'phase_id', 'position'),
    )

    id = db.Column(db.Integer, primary_key=True)
    phase_id = db.Column(db.Integer, db.ForeignKey('phases.id'), nullable=False, index=True)

    position = db.Column(db.Integer, nullable=False, default=1)
    title = db.Column(db.String(250))
    short_description = db.Column(db.String(500))
    full_description = db.Column(db.Text)  # contenu long (markdown)

    # Stack & métadonnées
    stack = db.Column(db.JSON, default=list)  # ["Burp Suite", "Docker", ...]
    difficulty = db.Column(db.Integer, default=3)  # 1 à 5 étoiles
    duration_hours = db.Column(db.Integer)  # ex 25

    # Contexte pédagogique
    professional_context = db.Column(db.Text)  # scénario business
    learning_objectives = db.Column(db.JSON, default=list)  # liste objectifs
    methodology_steps = db.Column(db.JSON, default=list)  # [{title, duration, description}]
    success_criteria = db.Column(db.JSON, default=list)
    pitfalls = db.Column(db.JSON, default=list)

    # Ressources TalentLab (uploadées par Superviseur/Admin)
    pdf_cahier_url = db.Column(db.String(500))
    zip_starter_url = db.Column(db.String(500))
    video_demo_url = db.Column(db.String(500))
    cover_image_url = db.Column(db.String(500))

    # Cahier des charges PDF enrichi (avec métadonnées)
    specs_pdf_url = db.Column(db.String(500))
    specs_pdf_name = db.Column(db.String(250))
    specs_pdf_pages = db.Column(db.Integer)
    specs_pdf_size = db.Column(db.Integer)  # bytes
    specs_uploaded_at = db.Column(db.DateTime)
    specs_uploaded_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    # Photos résultat attendu (3 max)
    screenshots = db.Column(db.JSON, default=list)  # ["url1", "url2", "url3"]

    status = db.Column(db.String(20), default='draft')  # draft / published

    views_count = db.Column(db.Integer, default=0)
    students_started = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict_brief(self):
        return {
            'id': self.id,
            'phase_id': self.phase_id,
            'position': self.position,
            'title': self.title,
            'short_description': self.short_description,
            'stack': self.stack or [],
            'difficulty': self.difficulty,
            'duration_hours': self.duration_hours,
            'cover_image_url': self.cover_image_url,
            'students_started': self.students_started,
            'status': self.status,
        }

    def to_dict_full(self):
        return {
            'id': self.id,
            'phase_id': self.phase_id,
            'phase': {'id': self.phase.id, 'title': self.phase.title, 'position': self.phase.position} if self.phase else None,
            'domain': {'id': self.phase.domain.id, 'name': self.phase.domain.name, 'slug': self.phase.domain.slug, 'icon': self.phase.domain.icon} if self.phase and self.phase.domain else None,
            'position': self.position,
            'title': self.title,
            'short_description': self.short_description,
            'full_description': self.full_description,
            'stack': self.stack or [],
            'difficulty': self.difficulty,
            'duration_hours': self.duration_hours,
            'professional_context': self.professional_context,
            'learning_objectives': self.learning_objectives or [],
            'methodology_steps': self.methodology_steps or [],
            'success_criteria': self.success_criteria or [],
            'pitfalls': self.pitfalls or [],
            'pdf_cahier_url': self.pdf_cahier_url,
            'zip_starter_url': self.zip_starter_url,
            'video_demo_url': self.video_demo_url,
            'cover_image_url': self.cover_image_url,
            'status': self.status,
            'views_count': self.views_count,
            'students_started': self.students_started,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            # Specs PDF enrichi
            'specs_pdf_url': self.specs_pdf_url,
            'specs_pdf_name': self.specs_pdf_name,
            'specs_pdf_pages': self.specs_pdf_pages,
            'specs_pdf_size': self.specs_pdf_size,
            'specs_uploaded_at': self.specs_uploaded_at.isoformat() if self.specs_uploaded_at else None,
            'specs_uploaded_by': (self.specs_uploaded_by.full_name if self.specs_uploaded_by else None) if hasattr(self, 'specs_uploaded_by') and self.specs_uploaded_by else None,
            'screenshots': self.screenshots or [],
            'explanation_pages': [p.to_dict(include_content=False) for p in sorted(self.explanation_pages, key=lambda x: x.order or 0)] if hasattr(self, 'explanation_pages') else [],
        }


# Relations ajoutées à la fin (évite circular import)
Project.specs_uploaded_by = db.relationship("User", foreign_keys=[Project.specs_uploaded_by_id])
Project.explanation_pages = db.relationship("ExplanationPage", backref="project", lazy="select", cascade="all, delete-orphan")

