"""Review model — témoignages d'abonnés pour landing."""
from datetime import datetime
from app import db


class Review(db.Model):
    __tablename__ = 'reviews'
    __table_args__ = (
        db.Index('ix_review_published_created', 'published', 'created_at'),
        db.Index('ix_review_featured_published', 'featured', 'published'),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True, index=True)

    author_name = db.Column(db.String(150), nullable=False)
    author_title = db.Column(db.String(150))  # ex: "Étudiante INSAT"
    author_avatar_url = db.Column(db.String(300))

    rating = db.Column(db.Integer, default=5)  # 1-5
    content = db.Column(db.Text, nullable=False)

    published = db.Column(db.Boolean, default=False)
    featured = db.Column(db.Boolean, default=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'author_name': self.author_name,
            'author_title': self.author_title,
            'author_avatar_url': self.author_avatar_url,
            'rating': self.rating,
            'content': self.content,
            'published': self.published,
            'featured': self.featured,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
