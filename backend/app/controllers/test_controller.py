from ..extensions import db

def test_db():
    try:
        db.session.execute(db.text("SELECT 1"))
        return {"message": "Connexion MySQL OK ✅"}, 200
    except Exception as e:
        return {"error": f"Connexion échouée ❌ : {str(e)}"}, 500