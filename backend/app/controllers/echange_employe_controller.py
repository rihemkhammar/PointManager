from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity
from datetime import datetime
from ..extensions import db
from ..models.echange import Echange
from ..models.recompense import Recompense
from ..models.employe import Employe


# ─────────────────────────────
# GET HISTORIQUE (employé connecté)
# ─────────────────────────────
def get_historique_echanges():
    employe_id = get_jwt_identity()

    echanges = Echange.query.filter_by(employe_id=employe_id)\
                            .order_by(Echange.date_echange.desc()).all()

    return jsonify([e.to_dict() for e in echanges]), 200


# ─────────────────────────────
# POST EFFECTUER UN ÉCHANGE
# ─────────────────────────────
def effectuer_echange():
    employe_id = get_jwt_identity()

    data = request.get_json()
    recompense_id = data.get("recompense_id")

    # Vérifier la récompense
    recompense = Recompense.query.filter_by(id=recompense_id, actif=True).first()
    if not recompense:
        return jsonify({"message": "Récompense introuvable ou inactive"}), 404

    # Vérifier le stock
    if recompense.stock <= 0:
        return jsonify({"message": "Stock insuffisant"}), 400

    # Vérifier les points de l'employé
    employe = Employe.query.get(employe_id)
    if not employe:
        return jsonify({"message": "Employé introuvable"}), 404

    if employe.solde_points < recompense.cout_points:
        return jsonify({"message": "Points insuffisants"}), 400

    # Effectuer l'échange
    employe.solde_points -= recompense.cout_points
    recompense.stock -= 1

    nouvel_echange = Echange(
        employe_id=employe_id,
        recompense_id=recompense_id,
        points_utilises=recompense.cout_points,
        date_echange=datetime.utcnow()
    )

    db.session.add(nouvel_echange)
    db.session.commit()

    return jsonify({
        "message": "Échange effectué avec succès",
        "data": nouvel_echange.to_dict(),
        "points_restants": employe.solde_points
    }), 201