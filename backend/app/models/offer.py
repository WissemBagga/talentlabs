"""Offer model — stages, PFE, stages d'été, alternances, CDI, CDD, freelance."""
from datetime import datetime
from app import db


class Offer(db.Model):
    __tablename__ = 'offres_emploi'
    __table_args__ = (
        # Liste publique triée par date, filtrée par active (cas principal)
        db.Index('ix_offer_active_created', 'active', 'created_at'),
        # Filtres liste publique par domaine/type/pays actifs
        db.Index('ix_offer_active_domain', 'active', 'domain_id'),
        db.Index('ix_offer_active_type', 'active', 'type'),
        db.Index('ix_offer_active_country', 'active', 'country'),
    )

    id = db.Column(db.Integer, primary_key=True)
    domain_id = db.Column(db.Integer, db.ForeignKey('domains.id'), nullable=True, index=True)
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'), nullable=True, index=True)

    title = db.Column(db.String(250), nullable=False)
    type = db.Column(db.String(20), nullable=False, default='stage', index=True)
    # type : stage, pfe, stage_ete, alternance, cdi, cdd, freelance

    company = db.Column(db.String(200), nullable=False)  # nom d'affichage (redondant avec company_ref pour rapidité)
    country = db.Column(db.String(10), default='TN', index=True)  # TN, FR, CA
    location = db.Column(db.String(150), index=True)

    duration = db.Column(db.String(50))  # ex: "6 mois"
    remuneration = db.Column(db.String(100))  # ex: "800 TND/mois"

    description = db.Column(db.Text)
    profile_required = db.Column(db.Text)
    competencies = db.Column(db.JSON, default=list)  # tags techniques

    # Contact email direct (fallback si pas de company linkée)
    contact_email = db.Column(db.String(200), nullable=False)
    contact_name = db.Column(db.String(150))
    contact_title = db.Column(db.String(150))

    email_subject_template = db.Column(db.String(300))
    email_body_template = db.Column(db.Text)

    closing_date = db.Column(db.Date)

    views_count = db.Column(db.Integer, default=0)
    applications_count = db.Column(db.Integer, default=0)

    active = db.Column(db.Boolean, default=True, index=True)
    created_by_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        comp_ref = getattr(self, 'company_ref', None)
        return {
            'id': self.id,
            'domain_id': self.domain_id,
            'domain': self.domain.to_dict_brief() if self.domain else None,
            'company_id': self.company_id,
            'company_ref': comp_ref.to_dict_brief() if comp_ref else None,
            'title': self.title,
            'type': self.type,
            'company': self.company,
            'company_logo_url': comp_ref.logo_url if comp_ref else None,
            'company_website': comp_ref.website if comp_ref else None,
            'company_description': comp_ref.description if comp_ref else None,
            'country': self.country or (comp_ref.country if comp_ref else 'TN'),
            'location': self.location,
            'duration': self.duration,
            'remuneration': self.remuneration,
            'description': self.description,
            'profile_required': self.profile_required,
            'competencies': self.competencies or [],
            'tags': self.competencies or [],
            'contact_email': self.contact_email,
            'contact_name': self.contact_name,
            'contact_title': self.contact_title,
            'email_subject_template': self.email_subject_template,
            'email_body_template': self.email_body_template,
            'closing_date': self.closing_date.isoformat() if self.closing_date else None,
            'views_count': self.views_count,
            'applications_count': self.applications_count,
            'active': self.active,
            'published': self.active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
