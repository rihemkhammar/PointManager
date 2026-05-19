from ..models.employe import Employe
from ..models.admin import Admin
from flask_jwt_extended import create_access_token


def login_employe(data):
    if not data or not data.get("email") or not data.get("password"):
        return {"error": "Email et mot de passe requis"}, 400

    employe = Employe.query.filter_by(email=data["email"]).first()

    if not employe or not employe.check_password(data["password"]):
        return {"error": "Identifiants invalides"}, 401

    if not employe.actif:
        return {"error": "Compte désactivé"}, 403

    token = create_access_token(
        identity=str(employe.id),
        additional_claims={"role": "employe"}
    )
    return {"access_token": token, "role": "employe", "user": employe.to_dict()}, 200


def login_admin(data):
    if not data or not data.get("email") or not data.get("password"):
        return {"error": "Email et mot de passe requis"}, 400

    admin = Admin.query.filter_by(email=data["email"]).first()

    if not admin or not admin.check_password(data["password"]):
        return {"error": "Identifiants invalides"}, 401

    token = create_access_token(
        identity=str(admin.id),
        additional_claims={"role": "admin"}
    )
    return {"access_token": token, "role": "admin", "user": admin.to_dict()}, 200