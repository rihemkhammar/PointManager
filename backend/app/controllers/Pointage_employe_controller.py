from ..models.pointage import Pointage
from ..extensions import db

# ================================
# GET ALL POINTAGES D'UN EMPLOYÉ
# ================================
def get_pointages_employe(employe_id):
    try:
        pointages = Pointage.query.filter_by(employe_id=employe_id).order_by(
            Pointage.date_heure.desc()
        ).all()

        return {
            "employe_id": employe_id,
            "total": len(pointages),
            "data": [p.to_dict() for p in pointages]
        }, 200

    except Exception as e:
        return {"error": str(e)}, 500


# ================================
# GET POINTAGE PAR ID (appartient à l'employé)
# ================================
def get_pointage_employe_by_id(employe_id, pointage_id):
    try:
        p = Pointage.query.filter_by(
            id=pointage_id,
            employe_id=employe_id
        ).first()

        if not p:
            return {"error": "Pointage introuvable ou accès refusé"}, 404

        return {"data": p.to_dict()}, 200

    except Exception as e:
        return {"error": str(e)}, 500