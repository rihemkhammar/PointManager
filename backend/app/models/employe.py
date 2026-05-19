#models/employe.py
from ..extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class Employe(db.Model):
    __tablename__ = "employes"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    uid_rfid = db.Column(db.String(100), unique=True, nullable=True)
    actif = db.Column(db.Boolean, default=True)
    date_creation = db.Column(db.DateTime, default=datetime.utcnow)
    solde_points = db.Column(db.Integer, default=0)

    def set_password(self, password):
        self.password = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "uid_rfid": self.uid_rfid,
            "actif": self.actif,
            "date_creation": self.date_creation.isoformat(),
            "solde_points": self.solde_points,
        }