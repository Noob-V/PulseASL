from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Session
import json

sessions_bp = Blueprint('sessions', __name__)


@sessions_bp.route('', methods=['GET'])
@jwt_required()
def list_sessions():
    uid     = int(get_jwt_identity())
    page    = request.args.get('page', 1, type=int)
    per_page = 20
    query   = Session.query.filter_by(user_id=uid).order_by(Session.created_at.desc())
    pag     = query.paginate(page=page, per_page=per_page, error_out=False)
    return jsonify(sessions=[s.to_dict() for s in pag.items],
                   total=pag.total, pages=pag.pages, page=page)


@sessions_bp.route('', methods=['POST'])
@jwt_required()
def create_session():
    uid  = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    lr   = data.get('letter_results', [])
    sess = Session(
        user_id        = uid,
        mode           = data.get('mode', 'practice'),
        sub_mode       = data.get('sub_mode', 'sequential'),
        score          = float(data.get('score', 0)),
        accuracy       = float(data.get('accuracy', 0)),
        duration_sec   = int(data.get('duration_sec', 0)),
        letter_results = json.dumps(lr) if isinstance(lr, list) else '[]',
    )
    db.session.add(sess)
    db.session.commit()
    return jsonify(session=sess.to_dict()), 201
