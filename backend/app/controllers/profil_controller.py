from werkzeug.security import check_password_hash, generate_password_hash
from ..extensions import db
from ..models.admin import Admin
from ..models.employe import Employe


# ==================================================
# GET PROFIL ADMIN
# ==================================================
def get_profil_admin(admin_id):
    admin = Admin.query.get(admin_id)
    if not admin:
        return {"error": "Admin introuvable"}, 404

    return {"profil": admin.to_dict()}, 200


# ==================================================
# GET PROFIL EMPLOYE
# ==================================================
def get_profil_employe(employe_id):
    employe = Employe.query.get(employe_id)
    if not employe:
        return {"error": "Employé introuvable"}, 404

    return {"profil": employe.to_dict()}, 200


# ==================================================
# UPDATE PROFIL ADMIN
# ==================================================
def update_profil_admin(admin_id, data):
    admin = Admin.query.get(admin_id)
    if not admin:
        return {"error": "Admin introuvable"}, 404

    if "name" in data:
        admin.name = data["name"]

    if "email" in data:
        admin.email = data["email"]

    db.session.commit()

    return {
        "message": "Profil admin mis à jour",
        "profil": admin.to_dict()
    }, 200


# ==================================================
# UPDATE PROFIL EMPLOYE
# ==================================================
def update_profil_employe(employe_id, data):
    employe = Employe.query.get(employe_id)
    if not employe:
        return {"error": "Employé introuvable"}, 404

    if "name" in data:
        employe.name = data["name"]

    if "email" in data:
        employe.email = data["email"]

    db.session.commit()

    return {
        "message": "Profil employé mis à jour",
        "profil": employe.to_dict()
    }, 200


# ==================================================
# UPDATE PASSWORD ADMIN
# ==================================================
def update_password_admin(admin_id, data):
    admin = Admin.query.get(admin_id)
    if not admin:
        return {"error": "Admin introuvable"}, 404

    old_password = data.get("oldPassword")
    new_password = data.get("newPassword")

    if not check_password_hash(admin.password, old_password):
        return {"error": "Ancien mot de passe incorrect"}, 400

    admin.password = generate_password_hash(new_password)
    db.session.commit()

    return {"message": "Mot de passe admin mis à jour"}, 200


# ==================================================
# UPDATE PASSWORD EMPLOYE
# ==================================================
def update_password_employe(employe_id, data):
    employe = Employe.query.get(employe_id)
    if not employe:
        return {"error": "Employé introuvable"}, 404

    old_password = data.get("oldPassword")
    new_password = data.get("newPassword")

    if not check_password_hash(employe.password, old_password):
        return {"error": "Ancien mot de passe incorrect"}, 400

    employe.password = generate_password_hash(new_password)
    db.session.commit()

    return {"message": "Mot de passe employé mis à jour"}, 200