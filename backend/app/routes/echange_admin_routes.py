from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt

from ..controllers.echange_admin_controller import (
    create_echange,
    get_all_echanges,
    get_echange_by_id,
    update_echange,
    delete_echange
)

echange_admin_bp = Blueprint("echange_admin", __name__)


def is_admin():
    return get_jwt().get("role") == "admin"


# ================================
# CREATE
# ================================
@echange_admin_bp.route("/", methods=["POST"])
@jwt_required()
def create():
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = create_echange(data)
    return jsonify(result), status


# ================================
# GET ALL
# ================================
@echange_admin_bp.route("/", methods=["GET"])
@jwt_required()
def all():
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_all_echanges()
    return jsonify(result), status


# ================================
# GET ONE
# ================================
@echange_admin_bp.route("/<int:id>", methods=["GET"])
@jwt_required()
def one(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_echange_by_id(id)
    return jsonify(result), status


# ================================
# UPDATE
# ================================
@echange_admin_bp.route("/<int:id>", methods=["PUT"])
@jwt_required()
def update(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_echange(id, data)
    return jsonify(result), status


# ================================
# DELETE
# ================================
@echange_admin_bp.route("/<int:id>", methods=["DELETE"])
@jwt_required()
def delete(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = delete_echange(id)
    return jsonify(result), status