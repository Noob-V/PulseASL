from datetime import datetime, timezone
from app import db

class User(db.Model):
    __tablename__ = 'users'

    id         = db.Column(db.Integer, primary_key=True)
    username   = db.Column(db.String(50), unique=True, nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(255), nullable=False)   # bcrypt hash
    age        = db.Column(db.Integer)
    avatar_id  = db.Column(db.Integer, default=1)            # 1-10
    role       = db.Column(db.String(20), default='student') # student | admin
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    sessions       = db.relationship('Session', backref='user', lazy=True,
                                     cascade='all, delete-orphan')
    letter_attempts = db.relationship('LetterAttempt', backref='user', lazy=True,
                                      cascade='all, delete-orphan')
    quiz_results   = db.relationship('QuizResult', backref='user', lazy=True,
                                     cascade='all, delete-orphan')

    def to_dict(self):
        return dict(id=self.id, username=self.username, email=self.email,
                    age=self.age, avatar_id=self.avatar_id, role=self.role,
                    created_at=self.created_at.isoformat())


class Session(db.Model):
    __tablename__ = 'sessions'

    id             = db.Column(db.Integer, primary_key=True)
    user_id        = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    mode           = db.Column(db.String(20), nullable=False)  # translate|practice|quiz
    sub_mode       = db.Column(db.String(20), default='sequential')  # sequential|shuffle|weak|timed
    score          = db.Column(db.Float, default=0)
    accuracy       = db.Column(db.Float, default=0)
    duration_sec   = db.Column(db.Integer, default=0)
    letter_results = db.Column(db.Text, default='[]')  # JSON: [{letter,correct,confidence}]
    created_at     = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        import json
        try:
            lr = json.loads(self.letter_results or '[]')
        except Exception:
            lr = []
        return dict(id=self.id, user_id=self.user_id, mode=self.mode,
                    sub_mode=self.sub_mode, score=self.score, accuracy=self.accuracy,
                    duration_sec=self.duration_sec, letter_results=lr,
                    created_at=self.created_at.isoformat())


class LetterAttempt(db.Model):
    __tablename__ = 'letter_attempts'

    id          = db.Column(db.Integer, primary_key=True)
    user_id     = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    letter      = db.Column(db.CHAR(1), nullable=False)
    correct     = db.Column(db.Boolean, nullable=False)
    confidence  = db.Column(db.Float)
    mode        = db.Column(db.String(20))                   # translate|practice|quiz
    created_at  = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return dict(id=self.id, user_id=self.user_id, letter=self.letter,
                    correct=self.correct, confidence=self.confidence, mode=self.mode,
                    created_at=self.created_at.isoformat())


class QuizResult(db.Model):
    __tablename__ = 'quiz_results'

    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    score      = db.Column(db.Integer, nullable=False)
    total      = db.Column(db.Integer, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return dict(id=self.id, user_id=self.user_id, score=self.score,
                    total=self.total,
                    pct=round(self.score / self.total * 100, 1) if self.total else 0,
                    created_at=self.created_at.isoformat())


class MLModel(db.Model):
    __tablename__ = 'ml_models'

    id          = db.Column(db.Integer, primary_key=True)
    name        = db.Column(db.String(80), nullable=False)
    filename    = db.Column(db.String(120), nullable=False)
    accuracy    = db.Column(db.Float)
    is_active   = db.Column(db.Boolean, default=False)
    uploaded_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    created_at  = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return dict(id=self.id, name=self.name, filename=self.filename,
                    accuracy=self.accuracy, is_active=self.is_active,
                    created_at=self.created_at.isoformat())
