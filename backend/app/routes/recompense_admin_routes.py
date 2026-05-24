from flask import Blueprint
from ..controllers.recompense_admin_controller import (
    get_all_recompenses,
    get_recompense_by_id,
    create_recompense,
    update_recompense,
    delete_recompense
)

recompense_admin_bp = Blueprint(
    "recompense_admin",
    __name__,
    url_prefix="/api/admin/recompenses"
)


# ─────────────────────────────
# GET ALL
# ─────────────────────────────
@recompense_admin_bp.route("/", methods=["GET"])
def all_recompenses():
    return get_all_recompenses()


# ─────────────────────────────
# GET ONE
# ─────────────────────────────
@recompense_admin_bp.route("/<int:id>", methods=["GET"])
def one_recompense(id):
    return get_recompense_by_id(id)


# ─────────────────────────────
# CREATE
# ─────────────────────────────
@recompense_admin_bp.route("/", methods=["POST"])
def add_recompense():
    return create_recompense()


# ─────────────────────────────
# UPDATE
# ─────────────────────────────
@recompense_admin_bp.route("/<int:id>", methods=["PUT"])
def edit_recompense(id):
    return update_recompense(id)


# ─────────────────────────────
# DELETE
# ─────────────────────────────
@recompense_admin_bp.route("/<int:id>", methods=["DELETE"])
def remove_recompense(id):
    return delete_recompense(id)