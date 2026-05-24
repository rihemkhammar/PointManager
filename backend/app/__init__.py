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
    from .routes.admin_employe_routes import admin_employe_bp
    from .routes.recompense_admin_routes import recompense_admin_bp
    from .routes.pointage_admin_routes import pointage_admin_bp
    from .routes.echange_admin_routes import echange_admin_bp
    from .routes.pointage_employe_routes import pointage_employe_bp
    from .routes.recompense_employe_routes import recompense_employe_bp
    from .routes.echange_employe_routes import echange_employe_bp

    app.register_blueprint(echange_employe_bp, url_prefix="/api/employe/echanges")

    app.register_blueprint(pointage_employe_bp)
    app.register_blueprint(test_bp, url_prefix="/api/test")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(profil_bp, url_prefix="/api/profil")
    app.register_blueprint(requete_motdepasse_bp, url_prefix="/api/mot-oublie")
    app.register_blueprint(admin_employe_bp)
    app.register_blueprint(recompense_admin_bp, url_prefix="/api/admin/recompenses")
    app.register_blueprint(pointage_admin_bp, url_prefix="/api/admin/pointages")
    app.register_blueprint(echange_admin_bp, url_prefix="/api/admin/echanges")
    app.register_blueprint(recompense_employe_bp, url_prefix="/api/employe/recompenses")
    
    # DB init (dev only)
    with app.app_context():
        db.create_all()

    return app