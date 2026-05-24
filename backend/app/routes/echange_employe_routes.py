from flask import Blueprint
from flask_jwt_extended import jwt_required
from ..controllers.echange_employe_controller import (
    get_historique_echanges,
    effectuer_echange
)

echange_employe_bp = Blueprint("echange_employe", __name__)


@echange_employe_bp.get("/")
@jwt_required()
def historique():
    return get_historique_echanges()


@echange_employe_bp.post("/")
@jwt_required()
def creer_echange():
    return effectuer_echange()