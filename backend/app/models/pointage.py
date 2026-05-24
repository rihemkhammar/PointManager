from datetime import datetime
from app.extensions import db


class Pointage(db.Model):
    __tablename__ = "pointages"

    id = db.Column(db.Integer, primary_key=True)

    employe_id = db.Column(
        db.Integer,
        db.ForeignKey("employes.id"),
        nullable=False
    )

    uid_rfid = db.Column(db.String(100), nullable=False)

    date_heure = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    points_gagnes = db.Column(db.Integer, nullable=False, default=0)

    def to_dict(self):
        return {
            "id": self.id,
            "employe_id": self.employe_id,
            "uid_rfid": self.uid_rfid,
            "date_heure": self.date_heure.isoformat() if self.date_heure else None,
            "points_gagnes": self.points_gagnes
        }