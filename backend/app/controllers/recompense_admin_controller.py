from flask import jsonify, request
from datetime import datetime
from app.extensions import db
from app.models.recompense import Recompense


# ─────────────────────────────
# GET ALL
# ─────────────────────────────
def get_all_recompenses():
    recompenses = Recompense.query.all()
    return jsonify([r.to_dict() for r in recompenses]), 200


# ─────────────────────────────
# GET BY ID
# ─────────────────────────────
def get_recompense_by_id(id):
    recompense = Recompense.query.get(id)

    if not recompense:
        return jsonify({"message": "Récompense introuvable"}), 404

    return jsonify(recompense.to_dict()), 200


# ─────────────────────────────
# CREATE
# ─────────────────────────────
def create_recompense():
    data = request.get_json()

    new_recompense = Recompense(
        libelle=data.get("libelle"),
        cout_points=data.get("cout_points"),
        stock=data.get("stock", 0),
        icone=data.get("icone"),
        actif=data.get("actif", True),
        created_at=datetime.utcnow()
    )

    db.session.add(new_recompense)
    db.session.commit()

    return jsonify({
        "message": "Récompense ajoutée avec succès",
        "data": new_recompense.to_dict()
    }), 201


# ─────────────────────────────
# UPDATE
# ─────────────────────────────
def update_recompense(id):
    recompense = Recompense.query.get(id)

    if not recompense:
        return jsonify({"message": "Récompense introuvable"}), 404

    data = request.get_json()

    recompense.libelle = data.get("libelle", recompense.libelle)
    recompense.cout_points = data.get("cout_points", recompense.cout_points)
    recompense.stock = data.get("stock", recompense.stock)
    recompense.icone = data.get("icone", recompense.icone)
    recompense.actif = data.get("actif", recompense.actif)

    db.session.commit()

    return jsonify({
        "message": "Récompense modifiée avec succès",
        "data": recompense.to_dict()
    }), 200


# ─────────────────────────────
# DELETE
# ─────────────────────────────
def delete_recompense(id):
    recompense = Recompense.query.get(id)

    if not recompense:
        return jsonify({"message": "Récompense introuvable"}), 404

    db.session.delete(recompense)
    db.session.commit()

    return jsonify({"message": "Récompense supprimée avec succès"}), 200