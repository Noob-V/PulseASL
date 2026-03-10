from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import QuizResult, LetterAttempt

quiz_bp = Blueprint('quiz', __name__)


@quiz_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_quiz():
    uid  = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    score = int(data.get('score', 0))
    total = int(data.get('total', 0))

    for item in (data.get('answers') or []):
        att = LetterAttempt(
            user_id   = uid,
            letter    = item.get('letter', 'A').upper()[0],
            correct   = bool(item.get('correct', False)),
            confidence= float(item.get('confidence', 1.0)),
            mode      = 'quiz',
        )
        db.session.add(att)

    result = QuizResult(user_id=uid, score=score, total=total)
    db.session.add(result)
    db.session.commit()
    return jsonify(result=result.to_dict()), 201


@quiz_bp.route('/history', methods=['GET'])
@jwt_required()
def history():
    uid  = int(get_jwt_identity())
    rows = (QuizResult.query
            .filter_by(user_id=uid)
            .order_by(QuizResult.created_at.desc())
            .limit(20).all())
    return jsonify(results=[r.to_dict() for r in rows])
