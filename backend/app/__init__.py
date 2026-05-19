from flask import Flask
from .extensions import db, jwt, cors
from .config import Config


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "http://localhost:5173"}},supports_credentials=True )

    # Blueprints
    from .routes.test_routes import test_bp
    from .routes.auth_routes import auth_bp
    from .routes.profil_routes import profil_bp
    from .routes.requete_motdepasse_routes import requete_motdepasse_bp
    
    app.register_blueprint(test_bp, url_prefix="/api/test")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(profil_bp, url_prefix="/api/profil")
    app.register_blueprint(requete_motdepasse_bp, url_prefix="/api/mot-oublie")



    # DB init (dev only)
    with app.app_context():
        db.create_all()

    return app