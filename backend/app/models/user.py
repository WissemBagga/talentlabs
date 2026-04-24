"""User model."""
from datetime import datetime
from app import db, bcrypt


class User(db.Model):
    __tablename__ = 'users'
    __table_args__ = (
        # Liste admin des abonnés par domaine (filtre fréquent)
        db.Index('ix_user_domain_role_active', 'main_domain_id', 'role', 'active'),
        db.Index('ix_user_role_active', 'role', 'active'),
        db.Index('ix_user_public_profile', 'public_profile', 'active'),
    )

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(100))
    last_name = db.Column(db.String(100))
    phone = db.Column(db.String(30))
    whatsapp = db.Column(db.String(30))

    # Rôle: 'admin', 'supervisor', 'subscriber'
    role = db.Column(db.String(20), nullable=False, default='subscriber', index=True)

    # Domaine principal pour abonnés et superviseurs
    main_domain_id = db.Column(db.Integer, db.ForeignKey('domains.id'), nullable=True)

    # Abonnement
    subscription_active = db.Column(db.Boolean, default=False)
    subscription_expires_at = db.Column(db.DateTime, nullable=True)
    subscription_tier = db.Column(db.String(20), default='free')  # free, pro, annual

    # Profil
    school = db.Column(db.String(150))
    city = db.Column(db.String(100))
    bio = db.Column(db.Text)
    avatar_url = db.Column(db.String(300))
    linkedin_url = db.Column(db.String(300))
    github_url = db.Column(db.String(300))

    # CV exemple (pour Superviseurs)
    example_cv_url = db.Column(db.String(300))
    example_cv_description = db.Column(db.Text)

    # Visibilité
    public_profile = db.Column(db.Boolean, default=False)
    active = db.Column(db.Boolean, default=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relations
    main_domain = db.relationship('Domain', foreign_keys=[main_domain_id], backref='members')

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)

    def to_dict(self, include_email=False):
        data = {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': f"{self.first_name or ''} {self.last_name or ''}".strip(),
            'role': self.role,
            'main_domain_id': self.main_domain_id,
            'main_domain': self.main_domain.to_dict_brief() if self.main_domain else None,
            'school': self.school,
            'city': self.city,
            'bio': self.bio,
            'avatar_url': self.avatar_url,
            'linkedin_url': self.linkedin_url,
            'github_url': self.github_url,
            'subscription_active': self.subscription_active,
            'subscription_expires_at': self.subscription_expires_at.isoformat() if self.subscription_expires_at else None,
            'subscription_tier': self.subscription_tier,
            'active': self.active,
            'public_profile': self.public_profile,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
        if include_email:
            data['email'] = self.email
            data['phone'] = self.phone
            data['whatsapp'] = self.whatsapp
        return data
