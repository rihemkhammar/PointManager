from flask import jsonify
from ..models.recompense import Recompense
from ..extensions import db


# ─────────────────────────────
# GET ALL
# ─────────────────────────────
def get_all_recompenses_employe():
    recompenses = Recompense.query.filter_by(actif=True).all()
    return jsonify([r.to_dict() for r in recompenses]), 200


# ─────────────────────────────
# GET BY ID
# ─────────────────────────────
def get_recompense_by_id_employe(id):
    recompense = Recompense.query.filter_by(id=id, actif=True).first()

    if not recompense:
        return jsonify({"message": "Récompense introuvable"}), 404

    return jsonify(recompense.to_dict()), 200