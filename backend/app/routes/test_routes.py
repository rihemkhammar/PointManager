from flask import Blueprint, jsonify
from ..controllers.test_controller import test_db

test_bp = Blueprint("test", __name__)

@test_bp.route("/ping", methods=["GET"])
def ping():
    result, status = test_db()
    return jsonify(result), status