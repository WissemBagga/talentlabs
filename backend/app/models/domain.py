"""Domain model — 16 domaines IT."""
from datetime import datetime
from app import db


class Domain(db.Model):
    __tablename__ = 'domains'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    slug = db.Column(db.String(150), unique=True, nullable=False, index=True)
    icon = db.Column(db.String(20))  # emoji
    stack = db.Column(db.String(300))  # ex: "Pentest · SOC · Red/Blue Team"
    description = db.Column(db.Text)

    # Supervisor assigné
    supervisor_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    supervisor_name_cache = db.Column(db.String(150))  # nom affiché rapidement

    # Status
    status = db.Column(db.String(20), default='recruiting')  # 'active', 'recruiting'

    position = db.Column(db.Integer, default=0)  # ordre d'affichage
    active = db.Column(db.Boolean, default=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relations
    phases = db.relationship('Phase', backref='domain', lazy='dynamic',
                             cascade='all, delete-orphan',
                             order_by='Phase.position')
    offers = db.relationship('Offer', backref='domain', lazy='dynamic')
    supervisor = db.relationship('User', foreign_keys=[supervisor_id])

    def phases_count(self):
        return self.phases.count()

    def projects_count(self):
        from app.models.project import Project
        from app.models.phase import Phase
        return db.session.query(db.func.count(Project.id)).join(
            Phase, Project.phase_id == Phase.id
        ).filter(Phase.domain_id == self.id).scalar() or 0

    def members_count(self):
        from app.models.user import User
        return User.query.filter_by(main_domain_id=self.id, role='subscriber', active=True).count()

    @classmethod
    def bulk_counts(cls, domain_ids):
        """Retourne {domain_id: {'phases': n, 'projects': n, 'members': n}} en 3 requêtes (pas N+1)."""
        from app.models.phase import Phase
        from app.models.project import Project
        from app.models.user import User
        if not domain_ids:
            return {}
        phases_rows = db.session.query(Phase.domain_id, db.func.count(Phase.id)).filter(
            Phase.domain_id.in_(domain_ids)
        ).group_by(Phase.domain_id).all()
        projects_rows = db.session.query(Phase.domain_id, db.func.count(Project.id)).join(
            Project, Project.phase_id == Phase.id
        ).filter(Phase.domain_id.in_(domain_ids)).group_by(Phase.domain_id).all()
        members_rows = db.session.query(User.main_domain_id, db.func.count(User.id)).filter(
            User.main_domain_id.in_(domain_ids),
            User.role == 'subscriber',
            User.active == True,  # noqa
        ).group_by(User.main_domain_id).all()
        out = {did: {'phases': 0, 'projects': 0, 'members': 0} for did in domain_ids}
        for did, n in phases_rows:
            out[did]['phases'] = n
        for did, n in projects_rows:
            out[did]['projects'] = n
        for did, n in members_rows:
            out[did]['members'] = n
        return out

    def to_dict(self, counts=None):
        """counts optionnel = {'phases': n, 'projects': n, 'members': n} pré-calculé (évite N+1)."""
        if counts is None:
            counts = {
                'phases': self.phases_count(),
                'projects': self.projects_count(),
                'members': self.members_count(),
            }
        return {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'icon': self.icon,
            'stack': self.stack,
            'description': self.description,
            'supervisor_id': self.supervisor_id,
            'supervisor_name': self.supervisor_name_cache or (
                self.supervisor.first_name + ' ' + (self.supervisor.last_name or '')
                if self.supervisor else None
            ),
            'status': self.status,
            'position': self.position,
            'active': self.active,
            'phases_count': counts.get('phases', 0),
            'projects_count': counts.get('projects', 0),
            'members_count': counts.get('members', 0),
        }

    def to_dict_brief(self):
        return {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'icon': self.icon,
        }
