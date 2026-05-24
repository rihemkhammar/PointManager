from flask import jsonify, request
from ..extensions import db
from ..models.employe import Employe


# GET ALL
def get_all_employes():
    employes = Employe.query.all()
    return jsonify([e.to_dict() for e in employes]), 200


# GET ONE
def get_employe_by_id(id):
    e = Employe.query.get(id)
    if not e:
        return jsonify({"message": "Introuvable"}), 404
    return jsonify(e.to_dict()), 200


# CREATE
def create_employe(data):
    e = Employe(
        name=data["name"],
        email=data["email"],
        uid_rfid=data.get("uid_rfid"),
        actif=True
    )
    e.set_password(data["password"])

    db.session.add(e)
    db.session.commit()

    return jsonify(e.to_dict()), 201


# UPDATE
def update_employe(id, data):
    e = Employe.query.get(id)
    if not e:
        return jsonify({"message": "Introuvable"}), 404

    e.name = data.get("name", e.name)
    e.email = data.get("email", e.email)
    e.uid_rfid = data.get("uid_rfid", e.uid_rfid)

    if "password" in data:
        e.set_password(data["password"])

    db.session.commit()
    return jsonify(e.to_dict()), 200


# DELETE
def delete_employe(id):
    e = Employe.query.get(id)
    if not e:
        return jsonify({"message": "Introuvable"}), 404

    db.session.delete(e)
    db.session.commit()
    return jsonify({"message": "Supprimé"}), 200


# TOGGLE ACTIF
def toggle_actif(id):
    e = Employe.query.get(id)
    if not e:
        return jsonify({"message": "Introuvable"}), 404

    e.actif = not e.actif
    db.session.commit()

    return jsonify({"actif": e.actif}), 200