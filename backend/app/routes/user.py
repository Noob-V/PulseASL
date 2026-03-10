from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from app import db
from app.models import User, Session, LetterAttempt

user_bp = Blueprint('user', __name__)


@user_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def leaderboard():
    """Public leaderboard accessible to all authenticated users."""
    sort_by = request.args.get('sort', 'sessions')  # sessions | accuracy | mastered
    limit   = request.args.get('limit', 50, type=int)

    users    = User.query.filter_by(role='student').all()
    user_ids = [u.id for u in users]

    sess_rows = (
        db.session.query(
            Session.user_id,
            func.count(Session.id).label('total'),
            func.avg(Session.accuracy).label('avg_acc'),
        )
        .filter(Session.user_id.in_(user_ids))
        .group_by(Session.user_id)
        .all()
    )
    sess_map = {r.user_id: {'total': r.total, 'avg_acc': round(float(r.avg_acc or 0), 1)} for r in sess_rows}

    attempt_rows = (
        db.session.query(
            LetterAttempt.user_id,
            LetterAttempt.letter,
            func.count(LetterAttempt.id).label('total'),
            func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct'),
        )
        .filter(LetterAttempt.user_id.in_(user_ids))
        .group_by(LetterAttempt.user_id, LetterAttempt.letter)
        .all()
    )
    mastered_map = {}
    for r in attempt_rows:
        if r.total >= 3 and (r.correct or 0) / r.total >= 0.8:
            mastered_map[r.user_id] = mastered_map.get(r.user_id, 0) + 1

    board = []
    for u in users:
        sm = sess_map.get(u.id, {'total': 0, 'avg_acc': 0})
        board.append({
            'id'       : u.id,
            'username' : u.username,
            'avatar_id': u.avatar_id,
            'sessions' : sm['total'],
            'avg_acc'  : sm['avg_acc'],
            'mastered' : mastered_map.get(u.id, 0),
            'joined'   : u.created_at.isoformat(),
        })

    if sort_by == 'accuracy':
        board.sort(key=lambda x: x['avg_acc'], reverse=True)
    elif sort_by == 'mastered':
        board.sort(key=lambda x: x['mastered'], reverse=True)
    else:
        board.sort(key=lambda x: x['sessions'], reverse=True)

    return jsonify(leaderboard=board[:limit])


@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update the current user's profile (username, email, avatar)."""
    uid = int(get_jwt_identity())
    user = User.query.get_or_404(uid)
    
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip().lower()
    avatar_id = data.get('avatar_id')

    # Validate required fields
    if not username or not email:
        return jsonify(error='Username and email are required'), 400
    
    # Check for conflicts (excluding current user)
    existing = User.query.filter(
        ((User.username == username) | (User.email == email)) &
        (User.id != uid)
    ).first()
    if existing:
        return jsonify(error='Username or email already taken'), 409

    # Update user fields
    user.username = username
    user.email = email
    if avatar_id is not None:
        user.avatar_id = int(avatar_id)
    
    db.session.commit()
    return jsonify(user=user.to_dict()), 200
