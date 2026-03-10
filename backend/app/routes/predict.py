import os
import pickle
import numpy as np
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.config import Config

predict_bp = Blueprint('predict', __name__)

# ── model singleton ──────────────────────────────────────────────────────────
_model = None

# Matches the SVM training labels (24 letters: A-I, K-Y — no J/Z)
_LABELS = {
    0:'A',1:'B',2:'C',3:'D',4:'E',5:'F',6:'G',7:'H',8:'I',
    9:'K',10:'L',11:'M',12:'N',13:'O',14:'P',15:'Q',16:'R',
    17:'S',18:'T',19:'U',20:'V',21:'W',22:'X',23:'Y',
}

def _load_model():
    global _model
    if _model is None:
        path = Config.MODEL_PATH
        # Handle relative path - resolve to correct backend/models directory
        if not os.path.isabs(path):
            backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
            path = os.path.join(backend_dir, path)
        if os.path.exists(path):
            with open(path, 'rb') as f:
                loaded = pickle.load(f)
                _model = loaded['model'] if isinstance(loaded, dict) and 'model' in loaded else loaded
        else:
            print(f'[predict] Model not found at: {path}')
    return _model


def _map_prediction(pred):
    """Convert model output (int or str) to the correct ASL letter."""
    if isinstance(pred, (int, np.integer)):
        return _LABELS.get(int(pred), str(pred))
    try:
        return _LABELS.get(int(pred), str(pred))
    except (ValueError, TypeError):
        return str(pred).upper()


# ── MediaPipe hand-landmark helper ───────────────────────────────────────────
_hand_detector = None

def _get_hand_detector():
    """Lazily initialise the MediaPipe HandLandmarker (new Tasks API)."""
    global _hand_detector
    if _hand_detector is None:
        import mediapipe as mp
        from mediapipe.tasks.python import BaseOptions, vision
        task_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'models', 'hand_landmarker.task')
        opts = vision.HandLandmarkerOptions(
            base_options=BaseOptions(model_asset_path=task_path),
            num_hands=1,
            min_hand_detection_confidence=0.3,
            min_hand_presence_confidence=0.3,
        )
        _hand_detector = vision.HandLandmarker.create_from_options(opts)
    return _hand_detector


def _extract_landmarks(image_bytes: bytes):
    """Return bounding-box normalised 42-feature vector from raw JPEG/PNG bytes,
       matching the training pipeline in inference_classifier.py."""
    try:
        import cv2
        import mediapipe as mp

        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if frame is None:
            return None

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        detector = _get_hand_detector()
        result = detector.detect(mp_img)

        if not result.hand_landmarks:
            return None

        lm = result.hand_landmarks[0]
        xs = [p.x for p in lm]
        ys = [p.y for p in lm]
        min_x, min_y = min(xs), min(ys)
        max_x, max_y = max(xs), max(ys)

        feats = []
        for p in lm:
            feats.extend([
                (p.x - min_x) / (max_x - min_x + 1e-6),
                (p.y - min_y) / (max_y - min_y + 1e-6),
            ])
        return np.asarray(feats, dtype=float)
    except Exception as e:
        print(f'[_extract_landmarks] error: {e}')
        return None


# ── /api/predict  (image frame) ──────────────────────────────────────────────
@predict_bp.route('/predict', methods=['POST'])
@jwt_required()
def predict():
    model = _load_model()
    if model is None:
        return jsonify(error='Model not loaded. Check MODEL_PATH in .env'), 503

    # Accept either a JSON landmarks array or a raw image upload
    if request.content_type and 'multipart' in request.content_type:
        file = request.files.get('frame')
        if file is None:
            return jsonify(error='No frame field in form data'), 400
        features = _extract_landmarks(file.read())
    else:
        data = request.get_json(silent=True) or {}
        raw  = data.get('landmarks')
        if raw is None:
            return jsonify(error='Provide landmarks array or multipart frame'), 400
        features = np.array(raw, dtype=float)

    if features is None:
        return jsonify(letter=None, confidence=0, message='No hand detected'), 200

    features    = features.reshape(1, -1)
    prediction  = model.predict(features)[0]
    letter      = _map_prediction(prediction)

    try:
        proba      = model.predict_proba(features)[0]
        confidence = float(np.max(proba))
    except Exception:
        confidence = 1.0

    return jsonify(letter=letter, confidence=round(confidence, 4))


# ── /api/dashboard/stats ─────────────────────────────────────────────────────
@predict_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def dashboard_stats():
    from flask_jwt_extended import get_jwt_identity
    from app.models import Session, LetterAttempt, QuizResult
    from sqlalchemy import func
    from app import db

    uid = int(get_jwt_identity())

    total_sessions = Session.query.filter_by(user_id=uid).count()
    avg_acc_row    = db.session.query(func.avg(Session.accuracy)).filter_by(user_id=uid).scalar()
    avg_acc        = round(float(avg_acc_row or 0), 1)

    # Streak: consecutive days with at least one session
    from datetime import date, timedelta
    sessions = (Session.query.filter_by(user_id=uid)
                .order_by(Session.created_at.desc()).all())
    streak = 0
    check  = date.today()
    seen   = set(s.created_at.date() for s in sessions)
    while check in seen:
        streak += 1
        check  -= timedelta(days=1)

    # Mastered = letters with accuracy >= 80% over at least 5 attempts
    rows = (db.session.query(
                LetterAttempt.letter,
                func.count(LetterAttempt.id).label('total'),
                func.sum(db.cast(LetterAttempt.correct, db.Integer)).label('correct'))
            .filter_by(user_id=uid).group_by(LetterAttempt.letter).all())
    mastered = sum(1 for _, t, c in rows if t >= 3 and (c or 0) / t >= 0.8)
    mastered_letters = [l for l, t, c in rows if t >= 3 and (c or 0) / t >= 0.8]

    # Weekly accuracy (last 7 days)
    from datetime import datetime, timezone
    today_dt = datetime.now(timezone.utc)
    weekly   = []
    for i in range(6, -1, -1):
        day = today_dt.date() - timedelta(days=i)
        day_sessions = [s for s in sessions if s.created_at.date() == day]
        acc = round(sum(s.accuracy for s in day_sessions) / len(day_sessions), 1) if day_sessions else 0
        weekly.append(dict(day=day.strftime('%a'), accuracy=acc))

    # Quiz count
    total_quizzes = QuizResult.query.filter_by(user_id=uid).count()

    return jsonify(
        avg_accuracy    = avg_acc,
        total_sessions  = total_sessions,
        streak          = streak,
        mastered        = mastered,
        mastered_letters= sorted(mastered_letters),
        weekly          = weekly,
        total_quizzes   = total_quizzes,
    )


# ── /api/correct  (spell + grammar correction) ───────────────────────────────
@predict_bp.route('/correct', methods=['POST'])
@jwt_required()
def correct_grammar():
    data = request.get_json(silent=True) or {}
    text = data.get('text', '').strip()
    if not text:
        return jsonify(corrected=text, changes=0)

    from app.grammar import correct
    corrected, changes = correct(text)
    return jsonify(corrected=corrected, changes=changes)

