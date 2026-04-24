"""Guide — ressources pédagogiques (Prompts IA, Rapports, CV, etc.)."""
from datetime import datetime
import re
from app import db


def slugify(text):
    text = (text or '').strip().lower()
    repl = {'à':'a','â':'a','ä':'a','é':'e','è':'e','ê':'e','ë':'e',
            'î':'i','ï':'i','ô':'o','ö':'o','ù':'u','û':'u','ü':'u','ç':'c'}
    for a, b in repl.items():
        text = text.replace(a, b)
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')[:150] or 'guide'


class Guide(db.Model):
    __tablename__ = 'guides'

    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(30), nullable=False, index=True)  # prompts / rapports / cv
    slug = db.Column(db.String(170), nullable=False, unique=True, index=True)
    title = db.Column(db.String(250), nullable=False)
    subtitle = db.Column(db.String(400))
    emoji = db.Column(db.String(10))

    content = db.Column(db.Text, nullable=False)  # markdown
    reading_time = db.Column(db.Integer)
    tags = db.Column(db.JSON, default=list)
    position = db.Column(db.Integer, default=1, index=True)
    created_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self, include_content=True):
        d = {
            'id': self.id,
            'category': self.category,
            'slug': self.slug,
            'title': self.title,
            'subtitle': self.subtitle,
            'emoji': self.emoji,
            'reading_time': self.reading_time,
            'tags': self.tags or [],
            'position': self.position,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_content:
            d['content'] = self.content
        return d
