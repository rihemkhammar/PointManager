from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

from ..controllers.profil_controller import (
    get_profil_employe,
    get_profil_admin,
    update_profil_employe,
    update_profil_admin,
    update_password_employe,
    update_password_admin
)

profil_bp = Blueprint("profil", __name__)


# ==================================================
# GET PROFIL EMPLOYE
# ==================================================
@profil_bp.route("/employe", methods=["GET"])
@jwt_required()
def profil_employe_route():
    claims = get_jwt()

    if claims.get("role") != "employe":
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_profil_employe(int(get_jwt_identity()))
    return jsonify(result), status


# ==================================================
# GET PROFIL ADMIN
# ==================================================
@profil_bp.route("/admin", methods=["GET"])
@jwt_required()
def profil_admin_route():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    result, status = get_profil_admin(int(get_jwt_identity()))
    return jsonify(result), status


# ==================================================
# UPDATE PROFIL EMPLOYE
# ==================================================
@profil_bp.route("/employe", methods=["PUT"])
@jwt_required()
def update_employe_route():
    claims = get_jwt()

    if claims.get("role") != "employe":
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_profil_employe(int(get_jwt_identity()), data)
    return jsonify(result), status


# ==================================================
# UPDATE PROFIL ADMIN
# ==================================================
@profil_bp.route("/admin", methods=["PUT"])
@jwt_required()
def update_admin_route():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_profil_admin(int(get_jwt_identity()), data)
    return jsonify(result), status


# ==================================================
# UPDATE PASSWORD EMPLOYE
# ==================================================
@profil_bp.route("/employe/password", methods=["PATCH"])
@jwt_required()
def password_employe_route():
    claims = get_jwt()

    if claims.get("role") != "employe":
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_password_employe(int(get_jwt_identity()), data)
    return jsonify(result), status


# ==================================================
# UPDATE PASSWORD ADMIN
# ==================================================
@profil_bp.route("/admin/password", methods=["PATCH"])
@jwt_required()
def password_admin_route():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"error": "Accès refusé"}), 403

    data = request.get_json()
    result, status = update_password_admin(int(get_jwt_identity()), data)
    return jsonify(result), status