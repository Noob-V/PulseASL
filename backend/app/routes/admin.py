from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from app import db
from app.models import User, Session, LetterAttempt, MLModel, QuizResult

admin_bp = Blueprint('admin', __name__)


def _require_admin():
    uid  = int(get_jwt_identity())
    user = User.query.get(uid)
    if not user or user.role != 'admin':
        return None, (jsonify(error='Admin only'), 403)
    return user, None


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def stats():
    _, err = _require_admin()
    if err: return err

    from datetime import datetime, timedelta, timezone
    now      = datetime.now(timezone.utc)
    today    = now.date()
    week_ago = now - timedelta(days=7)

    total_users    = User.query.count()
    total_sessions = Session.query.count()
    total_quizzes  = QuizResult.query.count()
    total_attempts = LetterAttempt.query.count()
    sessions_today = Session.query.filter(func.date(Session.created_at) == today).count()
    new_users_week = User.query.filter(User.created_at >= week_ago).count()

    avg_acc_row = db.session.query(func.avg(Session.accuracy)).scalar()
    avg_acc     = round(float(avg_acc_row or 0), 1)
    active_model = MLModel.query.filter_by(is_active=True).first()

    return jsonify(
        total_users     = total_users,
        total_sessions  = total_sessions,
        total_quizzes   = total_quizzes,
        total_attempts  = total_attempts,
        sessions_today  = sessions_today,
        new_users_week  = new_users_week,
        avg_accuracy    = avg_acc,
        active_model    = active_model.to_dict() if active_model else None,
    )


@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    _, err = _require_admin()
    if err: return err

    search = request.args.get('search', '').strip()
    role   = request.args.get('role', '')
    sort   = request.args.get('sort', 'newest')
    page   = request.args.get('page', 1, type=int)

    q = User.query
    if search:
        like = f'%{search}%'
        q = q.filter((User.username.ilike(like)) | (User.email.ilike(like)))
    if role in ('student', 'admin'):
        q = q.filter(User.role == role)
    if sort == 'username':
        q = q.order_by(User.username.asc())
    elif sort == 'oldest':
        q = q.order_by(User.created_at.asc())
    else:
        q = q.order_by(User.created_at.desc())

    pag = q.paginate(page=page, per_page=25, error_out=False)

    user_ids = [u.id for u in pag.items]
    sess_count = {}
    sess_avg   = {}
    if user_ids:
        for uid, cnt, avg in db.session.query(
            Session.user_id,
            func.count(Session.id),
            func.avg(Session.accuracy),
        ).filter(Session.user_id.in_(user_ids)).group_by(Session.user_id).all():
            sess_count[uid] = cnt
            sess_avg[uid]   = round(float(avg or 0), 1)

    users_out = []
    for u in pag.items:
        d = u.to_dict()
        d['session_count'] = sess_count.get(u.id, 0)
        d['avg_accuracy']  = sess_avg.get(u.id, 0)
        users_out.append(d)

    if sort == 'sessions':
        users_out.sort(key=lambda x: x['session_count'], reverse=True)

    return jsonify(users=users_out, total=pag.total, pages=pag.pages, page=pag.page)


@admin_bp.route('/users/<int:uid>/stats', methods=['GET'])
@jwt_required()
def user_stats(uid):
    _, err = _require_admin()
    if err: return err

    u        = User.query.get_or_404(uid)
    total_s  = Session.query.filter_by(user_id=uid).count()
    avg_acc  = db.session.query(func.avg(Session.accuracy)).filter_by(user_id=uid).scalar()
    recent   = Session.query.filter_by(user_id=uid).order_by(Session.created_at.desc()).limit(10).all()

    letter_rows = (
        db.session.query(
            LetterAttempt.letter,
            func.count().label('total'),
            func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct'),
        )
        .filter_by(user_id=uid)
        .group_by(LetterAttempt.letter)
        .all()
    )
    letter_stats = {
        r.letter: {
            'total'   : r.total,
            'correct' : int(r.correct or 0),
            'accuracy': round(int(r.correct or 0) / r.total * 100) if r.total else 0,
        }
        for r in letter_rows
    }

    quiz_count = QuizResult.query.filter_by(user_id=uid).count()

    return jsonify(
        user             = u.to_dict(),
        total_sessions   = total_s,
        avg_accuracy     = round(float(avg_acc or 0), 1),
        quiz_count       = quiz_count,
        letter_stats     = letter_stats,
        recent_sessions  = [
            dict(id=s.id, mode=s.mode, accuracy=s.accuracy,
                 score=s.score, duration_sec=s.duration_sec,
                 created_at=s.created_at.isoformat())
            for s in recent
        ],
    )


@admin_bp.route('/users/<int:uid>', methods=['PATCH'])
@jwt_required()
def update_user(uid):
    _, err = _require_admin()
    if err: return err
    import bcrypt
    data     = request.get_json(silent=True) or {}
    u        = User.query.get_or_404(uid)
    changed  = False

    new_username = (data.get('username') or '').strip()
    new_email    = (data.get('email')    or '').strip().lower()
    new_password = data.get('password')  or ''

    if new_username and new_username != u.username:
        if User.query.filter(User.username == new_username, User.id != uid).first():
            return jsonify(error='Username already taken'), 409
        u.username = new_username
        changed = True

    if new_email and new_email != u.email:
        if User.query.filter(User.email == new_email, User.id != uid).first():
            return jsonify(error='Email already taken'), 409
        u.email = new_email
        changed = True

    if new_password:
        if len(new_password) < 6:
            return jsonify(error='Password must be at least 6 characters'), 400
        u.password = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
        changed = True

    if changed:
        db.session.commit()
    return jsonify(user=u.to_dict())


@admin_bp.route('/users/<int:uid>/role', methods=['PATCH'])
@jwt_required()
def set_role(uid):
    _, err = _require_admin()
    if err: return err
    data = request.get_json(silent=True) or {}
    role = data.get('role')
    if role not in ('student', 'admin'):
        return jsonify(error='role must be student or admin'), 400
    u = User.query.get_or_404(uid)
    u.role = role
    db.session.commit()
    return jsonify(user=u.to_dict())


@admin_bp.route('/users/<int:uid>', methods=['DELETE'])
@jwt_required()
def delete_user(uid):
    _, err = _require_admin()
    if err: return err
    u = User.query.get_or_404(uid)
    db.session.delete(u)
    db.session.commit()
    return jsonify(message='deleted')


@admin_bp.route('/confusion-matrix', methods=['GET'])
@jwt_required()
def confusion_matrix():
    _, err = _require_admin()
    if err: return err
    # Return per-letter accuracy stats from real LetterAttempt data
    from sqlalchemy import func
    rows = db.session.query(
        LetterAttempt.letter,
        func.count().label('total'),
        func.sum(db.case((LetterAttempt.correct == True, 1), else_=0)).label('correct_count')
    ).group_by(LetterAttempt.letter).all()
    letter_stats = {}
    for r in rows:
        letter_stats[r.letter] = {
            'total': r.total,
            'correct': int(r.correct_count or 0),
            'accuracy': round(int(r.correct_count or 0) / r.total * 100) if r.total else 0,
        }
    return jsonify(letter_stats=letter_stats)


@admin_bp.route('/users', methods=['POST'])
@jwt_required()
def create_user():
    _, err = _require_admin()
    if err: return err
    import bcrypt
    data = request.get_json(silent=True) or {}
    username  = (data.get('username') or '').strip()
    email     = (data.get('email') or '').strip().lower()
    password  = data.get('password') or ''
    role      = data.get('role', 'student')
    age       = data.get('age')
    avatar_id = int(data.get('avatar_id') or 1)
    if not all([username, email, password]):
        return jsonify(error='username, email and password required'), 400
    if role not in ('student', 'admin'):
        return jsonify(error='role must be student or admin'), 400
    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify(error='Username or email already taken'), 409
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    u = User(username=username, email=email, password=hashed,
             age=age, avatar_id=avatar_id, role=role)
    db.session.add(u)
    db.session.commit()
    return jsonify(user=u.to_dict()), 201


@admin_bp.route('/weekly', methods=['GET'])
@jwt_required()
def weekly_sessions():
    _, err = _require_admin()
    if err: return err
    from datetime import datetime, timedelta, timezone
    today = datetime.now(timezone.utc).date()
    days  = []
    for i in range(6, -1, -1):
        d     = today - timedelta(days=i)
        count = Session.query.filter(func.date(Session.created_at) == d).count()
        new_u = User.query.filter(func.date(User.created_at) == d).count()
        days.append(dict(day=d.strftime('%a'), sessions=count, new_users=new_u))
    return jsonify(weekly=days)


@admin_bp.route('/activity', methods=['GET'])
@jwt_required()
def recent_activity():
    _, err = _require_admin()
    if err: return err
    limit    = request.args.get('limit', 20, type=int)
    sessions = Session.query.order_by(Session.created_at.desc()).limit(limit).all()
    user_ids = list({s.user_id for s in sessions})
    users    = {u.id: u for u in User.query.filter(User.id.in_(user_ids)).all()}
    return jsonify(activity=[
        dict(
            id           = s.id,
            user_id      = s.user_id,
            username     = users[s.user_id].username if s.user_id in users else '?',
            mode         = s.mode,
            accuracy     = s.accuracy,
            score        = s.score,
            duration_sec = s.duration_sec,
            created_at   = s.created_at.isoformat(),
        )
        for s in sessions
    ])


@admin_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def leaderboard():
    _, err = _require_admin()
    if err: return err

    sort_by = request.args.get('sort', 'sessions')   # sessions | accuracy | mastered
    limit   = request.args.get('limit', 10, type=int)

    # All users (exclude admins)
    users = User.query.filter_by(role='student').all()
    user_ids = [u.id for u in users]

    # Session stats per user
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

    # Mastered letters per user (>=3 attempts, >=80% accuracy)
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
            'id'        : u.id,
            'username'  : u.username,
            'avatar_id' : u.avatar_id,
            'sessions'  : sm['total'],
            'avg_acc'   : sm['avg_acc'],
            'mastered'  : mastered_map.get(u.id, 0),
            'joined'    : u.created_at.isoformat(),
        })

    if sort_by == 'accuracy':
        board.sort(key=lambda x: x['avg_acc'], reverse=True)
    elif sort_by == 'mastered':
        board.sort(key=lambda x: x['mastered'], reverse=True)
    else:
        board.sort(key=lambda x: x['sessions'], reverse=True)

    return jsonify(leaderboard=board[:limit])


@admin_bp.route('/letter-stats', methods=['GET'])
@jwt_required()
def letter_stats():
    _, err = _require_admin()
    if err: return err
    rows = (
        db.session.query(
            LetterAttempt.letter,
            func.count().label('total'),
            func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct_count'),
        )
        .group_by(LetterAttempt.letter)
        .all()
    )
    result = {}
    for r in rows:
        result[r.letter] = {
            'total'   : r.total,
            'correct' : int(r.correct_count or 0),
            'accuracy': round(int(r.correct_count or 0) / r.total * 100) if r.total else 0,
        }
    return jsonify(letter_stats=result)


@admin_bp.route('/analytics', methods=['GET'])
@jwt_required()
def analytics():
    _, err = _require_admin()
    if err: return err

    from datetime import datetime, timezone

    # ── Mode distribution ──────────────────────────────────────────
    MODES = ['practice', 'quiz', 'translate', 'learn']
    mode_rows = (
        db.session.query(
            Session.mode,
            func.count(Session.id).label('count'),
            func.avg(Session.accuracy).label('avg_acc'),
        )
        .group_by(Session.mode)
        .all()
    )
    mode_map = {r.mode: {'count': r.count, 'avg_acc': round(float(r.avg_acc or 0), 1)} for r in mode_rows}
    mode_stats = [
        {'mode': m, 'count': mode_map.get(m, {}).get('count', 0), 'avg_acc': mode_map.get(m, {}).get('avg_acc', 0)}
        for m in MODES
    ]

    # ── Hourly activity (0-23) ─────────────────────────────────────
    hour_rows = (
        db.session.query(
            func.extract('hour', Session.created_at).label('hour'),
            func.count(Session.id).label('count'),
        )
        .group_by(func.extract('hour', Session.created_at))
        .all()
    )
    hour_map = {int(r.hour): r.count for r in hour_rows}
    hourly = [{'hour': h, 'label': f'{h:02d}:00', 'count': hour_map.get(h, 0)} for h in range(24)]

    # ── Letter difficulty ──────────────────────────────────────────
    letter_rows = (
        db.session.query(
            LetterAttempt.letter,
            func.count(LetterAttempt.id).label('total'),
            func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct'),
        )
        .group_by(LetterAttempt.letter)
        .having(func.count(LetterAttempt.id) >= 5)
        .all()
    )
    letter_list = [
        {
            'letter'  : r.letter,
            'total'   : r.total,
            'correct' : int(r.correct or 0),
            'accuracy': round(int(r.correct or 0) / r.total * 100),
        }
        for r in letter_rows
    ]
    hardest = sorted(letter_list, key=lambda x: x['accuracy'])[:5]
    easiest = sorted(letter_list, key=lambda x: x['accuracy'], reverse=True)[:5]
    top_attempted = sorted(letter_list, key=lambda x: x['total'], reverse=True)[:5]

    # ── Quiz performance ───────────────────────────────────────────
    quiz_rows = db.session.query(
        func.count(QuizResult.id).label('count'),
        func.avg(QuizResult.score).label('avg_score'),
        func.avg(QuizResult.total).label('avg_total'),
    ).first()
    quiz_avg_pct = 0
    if quiz_rows and quiz_rows.avg_total and float(quiz_rows.avg_total) > 0:
        quiz_avg_pct = round(float(quiz_rows.avg_score or 0) / float(quiz_rows.avg_total) * 100, 1)

    # ── Session duration buckets ──────────────────────────────────
    dur_rows = db.session.query(Session.duration_sec).filter(Session.duration_sec != None).all()
    buckets = {'<1m': 0, '1-5m': 0, '5-15m': 0, '15m+': 0}
    for (d,) in dur_rows:
        if d < 60:     buckets['<1m']   += 1
        elif d < 300:  buckets['1-5m']  += 1
        elif d < 900:  buckets['5-15m'] += 1
        else:          buckets['15m+']  += 1
    duration_dist = [{'bucket': k, 'count': v} for k, v in buckets.items()]

    return jsonify(
        mode_stats      = mode_stats,
        hourly          = hourly,
        hardest         = hardest,
        easiest         = easiest,
        top_attempted   = top_attempted,
        quiz_avg_pct    = quiz_avg_pct,
        duration_dist   = duration_dist,
    )


@admin_bp.route('/models', methods=['GET'])
@jwt_required()
def list_models():
    _, err = _require_admin()
    if err: return err
    models = MLModel.query.order_by(MLModel.created_at.desc()).all()
    return jsonify(models=[m.to_dict() for m in models])


@admin_bp.route('/models/<int:mid>/activate', methods=['POST'])
@jwt_required()
def activate_model(mid):
    _, err = _require_admin()
    if err: return err
    MLModel.query.update({MLModel.is_active: False})
    model = MLModel.query.get_or_404(mid)
    model.is_active = True
    db.session.commit()
    return jsonify(model=model.to_dict())


@admin_bp.route('/models/<int:mid>/deactivate', methods=['POST'])
@jwt_required()
def deactivate_model(mid):
    _, err = _require_admin()
    if err: return err
    model = MLModel.query.get_or_404(mid)
    model.is_active = False
    db.session.commit()
    return jsonify(model=model.to_dict())
