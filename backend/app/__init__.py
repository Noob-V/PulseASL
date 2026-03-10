from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager

db = SQLAlchemy()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object('app.config.Config')

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    jwt.init_app(app)

    from app.routes.auth     import auth_bp
    from app.routes.sessions import sessions_bp
    from app.routes.practice import practice_bp
    from app.routes.quiz     import quiz_bp
    from app.routes.admin    import admin_bp
    from app.routes.predict  import predict_bp
    from app.routes.user     import user_bp
    from app.routes.youtube  import youtube_bp

    app.register_blueprint(auth_bp,     url_prefix='/api/auth')
    app.register_blueprint(sessions_bp, url_prefix='/api/sessions')
    app.register_blueprint(practice_bp, url_prefix='/api/practice')
    app.register_blueprint(quiz_bp,     url_prefix='/api/quiz')
    app.register_blueprint(admin_bp,    url_prefix='/api/admin')
    app.register_blueprint(predict_bp,  url_prefix='/api')
    app.register_blueprint(user_bp,     url_prefix='/api/user')
    app.register_blueprint(youtube_bp,  url_prefix='/api/youtube')

    with app.app_context():
        db.create_all()

    return app
