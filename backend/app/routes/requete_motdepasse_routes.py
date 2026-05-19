# app/routes/requete_motdepasse_routes.py

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    jwt_required,
    get_jwt_identity,
    get_jwt,
)

from ..controllers.requete_motdepasse_controller import (
    creer_requete,
    get_all_requetes,
    get_requete_by_id,
    traiter_requete,
    supprimer_requete,
)

requete_motdepasse_bp = Blueprint("requete_motdepasse", __name__)


# Créer une demande de mot oublié (public)
@requete_motdepasse_bp.route("/", methods=["POST"])
def create_requete():
    data = request.get_json()
    result, status = creer_requete(data)
    return jsonify(result), status


# Récupérer toutes les demandes (admin uniquement)
@requete_motdepasse_bp.route("/", methods=["GET"])
@jwt_required()
def get_requetes():
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_all_requetes()
    return jsonify(result), status


# Récupérer une demande par ID (admin uniquement)
@requete_motdepasse_bp.route("/<int:requete_id>", methods=["GET"])
@jwt_required()
def get_requete(requete_id):
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_requete_by_id(requete_id)
    return jsonify(result), status


# Traiter une demande (admin uniquement)
@requete_motdepasse_bp.route("/<int:requete_id>/traiter", methods=["PUT"])
@jwt_required()
def traiter(requete_id):
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    admin_id = int(get_jwt_identity())
    result, status = traiter_requete(requete_id, admin_id)
    return jsonify(result), status


# Supprimer une demande (admin uniquement)
@requete_motdepasse_bp.route("/<int:requete_id>", methods=["DELETE"])
@jwt_required()
def delete_requete(requete_id):
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    result, status = supprimer_requete(requete_id)
    return jsonify(result), status