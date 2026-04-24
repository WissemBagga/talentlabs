"""Company model — sociétés partenaires qui publient des offres."""
from datetime import datetime
import re
from app import db


def slugify(text):
    text = (text or '').strip().lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')[:120]


class Company(db.Model):
    __tablename__ = 'companies'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False, unique=True, index=True)
    slug = db.Column(db.String(220), nullable=False, unique=True, index=True)

    logo_url = db.Column(db.String(400))
    website = db.Column(db.String(400))
    country = db.Column(db.String(10), default='TN', index=True)  # TN, FR, CA
    description = db.Column(db.Text)
    contact_email = db.Column(db.String(200))
    contact_phone = db.Column(db.String(50))

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    offers = db.relationship('Offer', backref='company_ref', lazy='dynamic')

    def to_dict(self, include_stats=False):
        d = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'logo_url': self.logo_url,
            'website': self.website,
            'country': self.country or 'TN',
            'description': self.description,
            'contact_email': self.contact_email,
            'contact_phone': self.contact_phone,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
        if include_stats:
            d['active_offers_count'] = self.offers.filter_by(active=True).count()
        return d

    def to_dict_brief(self):
        return {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'logo_url': self.logo_url,
            'country': self.country or 'TN',
        }

    @classmethod
    def find_or_create_by_name(cls, name, **kwargs):
        """Cherche par nom (case-insensitive). Si absent, crée."""
        if not name:
            return None
        name = name.strip()[:200]
        existing = cls.query.filter(db.func.lower(cls.name) == name.lower()).first()
        if existing:
            return existing
        company = cls(
            name=name,
            slug=slugify(name),
            **{k: v for k, v in kwargs.items() if v is not None},
        )
        db.session.add(company)
        db.session.flush()  # obtient l'ID sans commit
        return company
