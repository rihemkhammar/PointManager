from flask import Blueprint, request, jsonify
from ..controllers.auth_controller import login_employe, login_admin

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/login/employe", methods=["POST"])
def employe_login():
    result, status = login_employe(request.get_json())
    return jsonify(result), status

@auth_bp.route("/login/admin", methods=["POST"])
def admin_login():
    result, status = login_admin(request.get_json())
    return jsonify(result), status