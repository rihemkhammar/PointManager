from datetime import datetime
from app.extensions import db


class Recompense(db.Model):
    __tablename__ = "recompenses"

    id = db.Column(db.Integer, primary_key=True)
    libelle = db.Column(db.String(255), nullable=False)
    cout_points = db.Column(db.Integer, nullable=False)
    stock = db.Column(db.Integer, nullable=False, default=0)
    icone = db.Column(db.String(50), nullable=True)
    actif = db.Column(db.Boolean, default=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "libelle": self.libelle,
            "cout_points": self.cout_points,
            "stock": self.stock,
            "icone": self.icone,
            "actif": self.actif,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }