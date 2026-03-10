import re
import bcrypt
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app import db
from app.models import User

auth_bp = Blueprint('auth', __name__)

_EMAIL_RE = re.compile(
    r'^(?!.*\.\.)'           
    r'[a-zA-Z0-9][a-zA-Z0-9._%+\-]{0,62}'  
    r'(?<!\.)'              
    r'@'
    r'(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+' 
    r'[a-zA-Z]{2,63}$'       
)

def _valid_email(email: str) -> bool:
    return bool(_EMAIL_RE.match(email)) and len(email) <= 254


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    username  = (data.get('username') or '').strip()
    email     = (data.get('email') or '').strip().lower()
    password  = data.get('password') or ''
    age       = data.get('age')
    avatar_id = int(data.get('avatar_id') or 1)

    if not all([username, email, password]):
        return jsonify(error='we need your username, email and password to continue'), 400

    if not _valid_email(email):
        return jsonify(error='Please enter a valid email address (e.g. name@example.com)', field='email'), 400

    # Password strength: min 8 chars, uppercase, digit, special character
    import re as _re
    if len(password) < 8:
        return jsonify(error='Password must be at least 8 characters', field='password'), 400
    if not _re.search(r'[A-Z]', password):
        return jsonify(error='Password must contain at least one uppercase letter', field='password'), 400
    if not _re.search(r'[0-9]', password):
        return jsonify(error='Password must contain at least one number', field='password'), 400
    if not _re.search(r'[^A-Za-z0-9]', password):
        return jsonify(error='Password must contain at least one special character', field='password'), 400

    # Check both username and email conflicts in one pass so the user
    # sees all problems at once instead of fixing one and hitting the next.
    conflicts = {}
    if User.query.filter_by(username=username).first():
        conflicts['username'] = 'That username is already taken'
    if User.query.filter_by(email=email).first():
        conflicts['email'] = 'That email address is already registered'
    if conflicts:
        if len(conflicts) == 2:
            msg = 'That username and email address are already registered'
        else:
            msg = list(conflicts.values())[0]
        return jsonify(error=msg, fields=conflicts), 409

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    user = User(username=username, email=email, password=hashed,
                age=age, avatar_id=avatar_id)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify(token=token, user=user.to_dict()), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data     = request.get_json(silent=True) or {}
    email    = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not _valid_email(email):
        return jsonify(error='Please enter a valid email address.'), 400

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.checkpw(password.encode(), user.password.encode()):
        # @pulseasl.com addresses that fail auth get a hard 403 instead of 401
        if email.endswith('@pulseasl.com'):
            return jsonify(error='Access denied.', denied=True), 403
        return jsonify(error='Looks like your email or password is incorrect.'), 401

    token = create_access_token(identity=str(user.id))
    return jsonify(token=token, user=user.to_dict()), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    uid  = int(get_jwt_identity())
    user = User.query.get_or_404(uid)
    return jsonify(user=user.to_dict())
