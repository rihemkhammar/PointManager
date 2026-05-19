# app/controllers/requete_motdepasse_controller.py

from ..models.requete_motdepasse import RequeteMotDePasse
from ..extensions import db


def creer_requete(data):
    """
    Créer une nouvelle demande de réinitialisation de mot de passe.
    """
    if not data or not data.get("email"):
        return {"error": "Email requis"}, 400

    requete = RequeteMotDePasse(
        email=data["email"],
        message=data.get("message")
    )

    db.session.add(requete)
    db.session.commit()

    return {
        "message": "Demande envoyée avec succès",
        "requete": requete.to_dict()
    }, 201


def get_all_requetes():
    """
    Retourner toutes les demandes.
    """
    requetes = RequeteMotDePasse.query.order_by(
        RequeteMotDePasse.date_demande.desc()
    ).all()

    return [r.to_dict() for r in requetes], 200


def get_requete_by_id(requete_id):
    """
    Retourner une demande par son ID.
    """
    requete = RequeteMotDePasse.query.get(requete_id)

    if not requete:
        return {"error": "Demande introuvable"}, 404

    return requete.to_dict(), 200


def traiter_requete(requete_id, admin_id=None):
    """
    Marquer une demande comme traitée.
    """
    requete = RequeteMotDePasse.query.get(requete_id)

    if not requete:
        return {"error": "Demande introuvable"}, 404

    requete.statut = "traite"
    requete.admin_id = admin_id

    db.session.commit()

    return {
        "message": "Demande traitée avec succès",
        "requete": requete.to_dict()
    }, 200


def supprimer_requete(requete_id):
    """
    Supprimer une demande.
    """
    requete = RequeteMotDePasse.query.get(requete_id)

    if not requete:
        return {"error": "Demande introuvable"}, 404

    db.session.delete(requete)
    db.session.commit()

    return {"message": "Demande supprimée avec succès"}, 200