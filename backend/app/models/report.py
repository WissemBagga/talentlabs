"""Report model — abonnés uploadent leur rapport (PFE, stage, projet) pour feedback 72h."""
from datetime import datetime, timedelta
from app import db


class UserReport(db.Model):
    __tablename__ = 'rapports_personnels'
    __table_args__ = (
        db.Index('ix_report_status_created', 'status', 'created_at'),
        db.Index('ix_report_user_created', 'user_id', 'created_at'),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)

    report_url = db.Column(db.String(500), nullable=False)
    original_filename = db.Column(db.String(300))
    description = db.Column(db.Text)
    report_type = db.Column(db.String(30), default='pfe')  # pfe, stage, projet, autre

    feedback_text = db.Column(db.Text)
    feedback_by_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    feedback_at = db.Column(db.DateTime)

    status = db.Column(db.String(20), default='pending')  # pending, in_review, completed

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship('User', foreign_keys=[user_id], backref='uploaded_reports')
    feedback_by = db.relationship('User', foreign_keys=[feedback_by_id])

    def deadline(self):
        return self.created_at + timedelta(hours=72)

    def is_urgent(self):
        from datetime import datetime as dt
        remaining = self.deadline() - dt.utcnow()
        return remaining.total_seconds() < 24 * 3600 and self.status == 'pending'

    def to_dict(self, include_user=False):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'report_url': self.report_url,
            'original_filename': self.original_filename,
            'description': self.description,
            'report_type': self.report_type,
            'feedback_text': self.feedback_text,
            'feedback_by_id': self.feedback_by_id,
            'feedback_at': self.feedback_at.isoformat() if self.feedback_at else None,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'deadline': self.deadline().isoformat(),
            'is_urgent': self.is_urgent(),
        }
        if include_user and self.user:
            data['user'] = {
                'id': self.user.id,
                'full_name': f"{self.user.first_name or ''} {self.user.last_name or ''}".strip(),
                'main_domain_id': self.user.main_domain_id,
            }
        return data
