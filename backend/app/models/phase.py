"""Phase model — 12 phases par domaine par défaut."""
from datetime import datetime
from app import db


class Phase(db.Model):
    __tablename__ = 'phases'

    id = db.Column(db.Integer, primary_key=True)
    domain_id = db.Column(db.Integer, db.ForeignKey('domains.id'), nullable=False, index=True)

    position = db.Column(db.Integer, nullable=False, default=1)
    title = db.Column(db.String(200))  # NULL = phase vide à remplir
    subtitle = db.Column(db.String(300))  # stack courte
    description = db.Column(db.Text)
    emoji = db.Column(db.String(20), default='📂')

    duration_hours = db.Column(db.Integer)  # estimation
    status = db.Column(db.String(20), default='draft')  # 'draft', 'published'

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relations
    projects = db.relationship('Project', backref='phase', lazy='dynamic',
                               cascade='all, delete-orphan', order_by='Project.position')
    certifications = db.relationship('Certification', backref='phase', lazy='dynamic',
                                     cascade='all, delete-orphan')
    youtube_channels = db.relationship('YoutubeChannel', backref='phase', lazy='dynamic',
                                       cascade='all, delete-orphan')
    labs = db.relationship('Lab', backref='phase', lazy='dynamic',
                           cascade='all, delete-orphan')

    def is_empty(self):
        return self.title is None or self.status == 'draft'

    @classmethod
    def bulk_counts(cls, phase_ids):
        """Counts projects/certs/youtube/labs par phase en 4 requêtes fixes (pas N+1)."""
        if not phase_ids:
            return {}
        from app.models.project import Project
        out = {pid: {'projects': 0, 'certifications': 0, 'youtube': 0, 'labs': 0} for pid in phase_ids}
        pairs = [
            ('projects', Project),
            ('certifications', Certification),
            ('youtube', YoutubeChannel),
            ('labs', Lab),
        ]
        for key, model in pairs:
            rows = db.session.query(model.phase_id, db.func.count(model.id)).filter(
                model.phase_id.in_(phase_ids)
            ).group_by(model.phase_id).all()
            for pid, n in rows:
                if pid in out:
                    out[pid][key] = n
        return out

    def to_dict(self, include_counts=True, counts=None):
        """counts optionnel = {'projects':n,'certifications':n,'youtube':n,'labs':n} pré-calculé."""
        data = {
            'id': self.id,
            'domain_id': self.domain_id,
            'position': self.position,
            'title': self.title,
            'subtitle': self.subtitle,
            'description': self.description,
            'emoji': self.emoji,
            'duration_hours': self.duration_hours,
            'status': self.status,
            'is_empty': self.is_empty(),
        }
        if include_counts:
            if counts is None:
                counts = {
                    'projects': self.projects.count(),
                    'certifications': self.certifications.count(),
                    'youtube': self.youtube_channels.count(),
                    'labs': self.labs.count(),
                }
            data['projects_count'] = counts.get('projects', 0)
            data['certifications_count'] = counts.get('certifications', 0)
            data['youtube_count'] = counts.get('youtube', 0)
            data['labs_count'] = counts.get('labs', 0)
        return data


class Certification(db.Model):
    __tablename__ = 'certifications'

    id = db.Column(db.Integer, primary_key=True)
    phase_id = db.Column(db.Integer, db.ForeignKey('phases.id'), nullable=False, index=True)

    name = db.Column(db.String(200), nullable=False)
    organism = db.Column(db.String(150))
    url = db.Column(db.String(500))
    level = db.Column(db.String(50))  # débutant / intermédiaire / avancé
    is_free = db.Column(db.Boolean, default=True)
    position = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'phase_id': self.phase_id,
            'name': self.name,
            'organism': self.organism,
            'url': self.url,
            'level': self.level,
            'is_free': self.is_free,
            'position': self.position,
        }


class YoutubeChannel(db.Model):
    __tablename__ = 'youtube_channels'

    id = db.Column(db.Integer, primary_key=True)
    phase_id = db.Column(db.Integer, db.ForeignKey('phases.id'), nullable=False, index=True)

    name = db.Column(db.String(200), nullable=False)
    url = db.Column(db.String(500))
    description = db.Column(db.Text)
    language = db.Column(db.String(10), default='fr')
    position = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'phase_id': self.phase_id,
            'name': self.name,
            'url': self.url,
            'description': self.description,
            'language': self.language,
            'position': self.position,
        }


class Lab(db.Model):
    __tablename__ = 'labs'

    id = db.Column(db.Integer, primary_key=True)
    phase_id = db.Column(db.Integer, db.ForeignKey('phases.id'), nullable=False, index=True)

    name = db.Column(db.String(200), nullable=False)
    url = db.Column(db.String(500))
    description = db.Column(db.Text)
    is_free = db.Column(db.Boolean, default=True)
    pricing = db.Column(db.String(100))
    position = db.Column(db.Integer, default=0)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'phase_id': self.phase_id,
            'name': self.name,
            'url': self.url,
            'description': self.description,
            'is_free': self.is_free,
            'pricing': self.pricing,
            'position': self.position,
        }
