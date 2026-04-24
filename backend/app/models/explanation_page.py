"""ExplanationPage model — pages pédagogiques markdown attachées à un projet."""
from datetime import datetime
import re
from app import db


def slugify(text):
    text = (text or '').strip().lower()
    # Remplacer accents courants
    repl = {'à': 'a', 'â': 'a', 'ä': 'a', 'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
            'î': 'i', 'ï': 'i', 'ô': 'o', 'ö': 'o', 'ù': 'u', 'û': 'u', 'ü': 'u',
            'ç': 'c', 'ñ': 'n'}
    for a, b in repl.items():
        text = text.replace(a, b)
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')[:150]


class ExplanationPage(db.Model):
    __tablename__ = 'explanation_pages'
    __table_args__ = (
        db.UniqueConstraint('project_id', 'slug', name='uq_project_slug'),
    )

    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projets.id', ondelete='CASCADE'), nullable=False, index=True)

    title = db.Column(db.String(250), nullable=False)
    subtitle = db.Column(db.String(400))
    slug = db.Column(db.String(170), nullable=False, index=True)

    content = db.Column(db.Text, nullable=False)  # markdown
    reading_time = db.Column(db.Integer)  # minutes
    emoji = db.Column(db.String(10))
    cover_image_url = db.Column(db.String(500))

    order = db.Column(db.Integer, default=1)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self, include_content=True):
        d = {
            'id': self.id,
            'project_id': self.project_id,
            'title': self.title,
            'subtitle': self.subtitle,
            'slug': self.slug,
            'reading_time': self.reading_time,
            'emoji': self.emoji,
            'cover_image_url': self.cover_image_url,
            'order': self.order,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_content:
            d['content'] = self.content
        return d
