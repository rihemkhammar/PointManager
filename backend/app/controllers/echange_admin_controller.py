from ..models.echange import Echange
from ..extensions import db


# ================================
# CREATE
# ================================
def create_echange(data):
    try:
        e = Echange(
            employe_id=data["employe_id"],
            recompense_id=data["recompense_id"],
            points_utilises=data["points_utilises"]
        )

        db.session.add(e)
        db.session.commit()

        return {"message": "Échange créé", "data": e.to_dict()}, 201

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500


# ================================
# GET ALL
# ================================
def get_all_echanges():
    try:
        echanges = Echange.query.all()
        return {"data": [e.to_dict() for e in echanges]}, 200

    except Exception as e:
        return {"error": str(e)}, 500


# ================================
# GET BY ID
# ================================
def get_echange_by_id(id):
    try:
        e = Echange.query.get(id)
        if not e:
            return {"error": "Échange introuvable"}, 404

        return {"data": e.to_dict()}, 200

    except Exception as e:
        return {"error": str(e)}, 500


# ================================
# UPDATE
# ================================
def update_echange(id, data):
    try:
        e = Echange.query.get(id)
        if not e:
            return {"error": "Échange introuvable"}, 404

        e.employe_id = data.get("employe_id", e.employe_id)
        e.recompense_id = data.get("recompense_id", e.recompense_id)
        e.points_utilises = data.get("points_utilises", e.points_utilises)

        db.session.commit()

        return {"message": "Échange mis à jour", "data": e.to_dict()}, 200

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500


# ================================
# DELETE
# ================================
def delete_echange(id):
    try:
        e = Echange.query.get(id)
        if not e:
            return {"error": "Échange introuvable"}, 404

        db.session.delete(e)
        db.session.commit()

        return {"message": "Échange supprimé"}, 200

    except Exception as e:
        db.session.rollback()
        return {"error": str(e)}, 500