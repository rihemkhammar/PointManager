from flask import Blueprint
from flask_jwt_extended import jwt_required
from app.controllers.recompense_employe_controller import (
    get_all_recompenses_employe,
    get_recompense_by_id_employe
)

recompense_employe_bp = Blueprint("recompense_employe", __name__)


@recompense_employe_bp.get("/")
@jwt_required()
def list_recompenses():
    return get_all_recompenses_employe()


@recompense_employe_bp.get("/<int:id>")
@jwt_required()
def detail_recompense(id):
    return get_recompense_by_id_employe(id)