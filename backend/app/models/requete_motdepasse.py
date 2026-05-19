# app/models/requete_motdepasse.py

from app.extensions import db
from datetime import datetime


class RequeteMotDePasse(db.Model):
    __tablename__ = "requetes_motdepasse"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    email = db.Column(db.String(255), nullable=False)

    message = db.Column(db.Text, nullable=True)

    admin_id = db.Column(
        db.Integer,
        db.ForeignKey("admins.id", ondelete="SET NULL"),
        nullable=True
    )

    statut = db.Column(
        db.Enum("en_attente", "traite", name="statut_requete_motdepasse"),
        nullable=False,
        default="en_attente"
    )

    date_demande = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    # Relation avec le modèle Admin
    admin = db.relationship(
        "Admin",
        backref=db.backref("requetes_motdepasse", lazy=True)
    )

    def __repr__(self):
        return (
            f"<RequeteMotDePasse "
            f"id={self.id}, "
            f"email='{self.email}', "
            f"statut='{self.statut}'>"
        )

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "message": self.message,
            "admin_id": self.admin_id,
            "statut": self.statut,
            "date_demande": self.date_demande.isoformat() if self.date_demande else None
        }