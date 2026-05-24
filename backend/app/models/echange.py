from datetime import datetime
from ..extensions import db


class Echange(db.Model):
    __tablename__ = "echanges"

    id = db.Column(db.Integer, primary_key=True)

    employe_id = db.Column(db.Integer, db.ForeignKey("employes.id"), nullable=False)
    recompense_id = db.Column(db.Integer, db.ForeignKey("recompenses.id"), nullable=False)

    points_utilises = db.Column(db.Integer, nullable=False)

    date_echange = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    def __init__(self, employe_id, recompense_id, points_utilises, date_echange=None):
        self.employe_id = employe_id
        self.recompense_id = recompense_id
        self.points_utilises = points_utilises
        self.date_echange = date_echange or datetime.utcnow()

    def to_dict(self):
        return {
            "id": self.id,
            "employe_id": self.employe_id,
            "recompense_id": self.recompense_id,
            "points_utilises": self.points_utilises,
            "date_echange": self.date_echange.isoformat() if self.date_echange else None
        }