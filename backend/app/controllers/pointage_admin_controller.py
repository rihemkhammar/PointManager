from ..models.pointage import Pointage
from ..extensions import db


# ================================
# CREATE POINTAGE
# ================================
def create_pointage(data):
    try:
        pointage = Pointage(
            employe_id=data["employe_id"],
            uid_rfid=data["uid_rfid"],
            points_gagnes=data.get("points_gagnes", 0)
        )

        db.session.add(pointage)
        db.session.commit()

        return {"message": "Pointage créé", "data": pointage.to_dict()}, 201

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500


# ================================
# GET ALL
# ================================
def get_all_pointages():
    try:
        pointages = Pointage.query.all()
        return {
            "data": [p.to_dict() for p in pointages]
        }, 200

    except Exception as e:
        return {"error": str(e)}, 500


# ================================
# GET BY ID
# ================================
def get_pointage_by_id(id):
    try:
        p = Pointage.query.get(id)
        if not p:
            return {"error": "Pointage introuvable"}, 404

        return {"data": p.to_dict()}, 200

    except Exception as e:
        return {"error": str(e)}, 500


# ================================
# UPDATE
# ================================
def update_pointage(id, data):
    try:
        p = Pointage.query.get(id)
        if not p:
            return {"error": "Pointage introuvable"}, 404

        p.employe_id = data.get("employe_id", p.employe_id)
        p.uid_rfid = data.get("uid_rfid", p.uid_rfid)
        p.points_gagnes = data.get("points_gagnes", p.points_gagnes)

        db.session.commit()

        return {"message": "Pointage mis à jour", "data": p.to_dict()}, 200

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500


# ================================
# DELETE
# ================================
def delete_pointage(id):
    try:
        p = Pointage.query.get(id)
        if not p:
            return {"error": "Pointage introuvable"}, 404

        db.session.delete(p)
        db.session.commit()

        return {"message": "Pointage supprimé"}, 200

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500