from flask import Blueprint, request
from ..controllers.admin_employe_controller import *

admin_employe_bp = Blueprint("admin_employe", __name__, url_prefix="/api/admin/employes")


@admin_employe_bp.route("/", methods=["GET"])
def all_employes():
    return get_all_employes()


@admin_employe_bp.route("/<int:id>", methods=["GET"])
def one_employe(id):
    return get_employe_by_id(id)


@admin_employe_bp.route("/", methods=["POST"])
def create():
    return create_employe(request.get_json())


@admin_employe_bp.route("/<int:id>", methods=["PUT"])
def update(id):
    return update_employe(id, request.get_json())


@admin_employe_bp.route("/<int:id>", methods=["DELETE"])
def delete(id):
    return delete_employe(id)


@admin_employe_bp.route("/<int:id>/toggle-actif", methods=["PATCH"])
def toggle(id):
    return toggle_actif(id)