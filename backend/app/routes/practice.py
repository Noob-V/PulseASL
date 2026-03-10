from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from app import db
from app.models import LetterAttempt, Session

practice_bp = Blueprint('practice', __name__)


@practice_bp.route('/attempt', methods=['POST'])
@jwt_required()
def record_attempt():
    uid  = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    att  = LetterAttempt(
        user_id    = uid,
        letter     = (data.get('letter') or 'A').upper()[0],
        correct    = bool(data.get('correct', False)),
        confidence = float(data.get('confidence', 0)),
        mode       = data.get('mode', 'practice'),
    )
    db.session.add(att)
    db.session.commit()
    return jsonify(attempt=att.to_dict()), 201


@practice_bp.route('/stats', methods=['GET'])
@jwt_required()
def stats():
    uid = int(get_jwt_identity())
    rows = (db.session.query(
                LetterAttempt.letter,
                func.count(LetterAttempt.id).label('total'),
                func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct')
            )
            .filter_by(user_id=uid)
            .group_by(LetterAttempt.letter)
            .all())

    result = {}
    for letter, total, correct in rows:
        result[letter] = dict(
            total=total, correct=correct or 0,
            accuracy=round((correct or 0) / total * 100, 1) if total else 0)
    return jsonify(letter_stats=result)


@practice_bp.route('/weak', methods=['GET'])
@jwt_required()
def weak_letters():
    uid = int(get_jwt_identity())
    rows = (db.session.query(
                LetterAttempt.letter,
                func.count(LetterAttempt.id).label('total'),
                func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct')
            )
            .filter_by(user_id=uid)
            .group_by(LetterAttempt.letter)
            .having(func.count(LetterAttempt.id) >= 3)
            .all())

    weak = [
        dict(letter=l, total=t, accuracy=round((c or 0) / t * 100, 1))
        for l, t, c in rows
        if (c or 0) / t < 0.6
    ]
    weak.sort(key=lambda x: x['accuracy'])
    return jsonify(weak_letters=weak[:6])


@practice_bp.route('/recent', methods=['GET'])
@jwt_required()
def recent_attempts():
    uid = int(get_jwt_identity())
    rows = (LetterAttempt.query
            .filter_by(user_id=uid)
            .order_by(LetterAttempt.created_at.desc())
            .limit(10).all())
    return jsonify(attempts=[a.to_dict() for a in rows])


@practice_bp.route('/sessions', methods=['GET'])
@jwt_required()
def practice_sessions():
    uid   = int(get_jwt_identity())
    limit = request.args.get('limit', 10, type=int)
    rows  = (Session.query
             .filter_by(user_id=uid, mode='practice')
             .order_by(Session.created_at.desc())
             .limit(limit).all())
    return jsonify(sessions=[s.to_dict() for s in rows])

