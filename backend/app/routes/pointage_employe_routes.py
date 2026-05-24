from flask import Blueprint
from ..controllers import (
    get_pointages_employe,
    get_pointage_employe_by_id
)

pointage_employe_bp = Blueprint(
    "pointage_employe",
    __name__,
    url_prefix="/api/employe/<int:employe_id>/pointages"
)


# ─────────────────────────────
# GET ALL — historique complet
# GET /api/employe/<employe_id>/pointages/
# ─────────────────────────────
@pointage_employe_bp.route("/", methods=["GET"])
def historique_pointages(employe_id):
    return get_pointages_employe(employe_id)


# ─────────────────────────────
# GET ONE — pointage par id
# GET /api/employe/<employe_id>/pointages/<pointage_id>
# ─────────────────────────────
@pointage_employe_bp.route("/<int:pointage_id>", methods=["GET"])
def detail_pointage(employe_id, pointage_id):
    return get_pointage_employe_by_id(employe_id, pointage_id)