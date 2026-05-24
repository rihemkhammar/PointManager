from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt

from ..controllers.pointage_admin_controller import (
    create_pointage,
    get_all_pointages,
    get_pointage_by_id,
    update_pointage,
    delete_pointage
)

pointage_admin_bp = Blueprint("pointage_admin", __name__)


# ================================
# CHECK ADMIN
# ================================
def is_admin():
    return get_jwt().get("role") == "admin"


# ================================
# CREATE
# ================================
@pointage_admin_bp.route("/", methods=["POST"])
@jwt_required()
def create():
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = create_pointage(data)
    return jsonify(result), status


# ================================
# GET ALL
# ================================
@pointage_admin_bp.route("/", methods=["GET"])
@jwt_required()
def all():
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_all_pointages()
    return jsonify(result), status


# ================================
# GET ONE
# ================================
@pointage_admin_bp.route("/<int:id>", methods=["GET"])
@jwt_required()
def one(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_pointage_by_id(id)
    return jsonify(result), status


# ================================
# UPDATE
# ================================
@pointage_admin_bp.route("/<int:id>", methods=["PUT"])
@jwt_required()
def update(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_pointage(id, data)
    return jsonify(result), status


# ================================
# DELETE
# ================================
@pointage_admin_bp.route("/<int:id>", methods=["DELETE"])
@jwt_required()
def delete(id):
    if not is_admin():
        return jsonify({"error": "Accès refusé"}), 403

    result, status = delete_pointage(id)
    return jsonify(result), status