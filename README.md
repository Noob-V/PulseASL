# PulseASL

**PulseASL** is a full-stack web application for learning and practicing American Sign Language (ASL) fingerspelling. It combines a real-time AI recognition pipeline with interactive learning modes, analytics, and YouTube caption sync — all in the browser.

---

## Table of Contents

- [Demo & Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Backend](#backend-setup)
  - [Frontend](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Recognition Pipeline](#recognition-pipeline)

---

## Features

### Public
- **Landing page** with animated hero content and calls-to-action
- **About page** describing the product and its modules
- **Learn page** — browse all 26 ASL alphabet letters with GIF references

### Authentication
- Multi-step registration (info → password → avatar selection)
- JWT-based login with role-based redirect (admin / student)
- Session persistence via `localStorage`; Axios auto-attaches `Authorization: Bearer <token>`
- Protected routes; admin-only guard for `/admin`

### Real-Time AI Recognition
- Webcam capture via `getUserMedia`; frames sent as JPEG multipart to backend
- **MediaPipe HandLandmarker** extracts 21 hand landmarks → 42-feature bounding-box-normalised vector
- **scikit-learn** classifier predicts one of 24 static ASL letters (A–I, K–Y; J/Z require motion and are excluded)
- Confidence score returned alongside the prediction

### Translate Mode
- Live frame capture ~every 800 ms
- Stability buffer: 3 consistent detections + confidence ≥ 0.55 → auto-appends letter
- Text controls: Space (with autocorrect), Backspace, Clear
- Word suggestions (prefix match) with one-tap apply
- Text-to-speech via Web Speech API with animated visualiser

### Practice Mode
| Sub-mode | Description |
|----------|-------------|
| Sequential | Work through A–Y in order |
| Shuffle | Randomised letter order |
| Weak Focus | Pulls your weakest letters from backend stats |
| Timed | 60-second sprint |

- Camera-based confirmation: hold the correct sign for 2 consecutive detections
- Per-letter feedback card (confidence, encouragement)
- Session summary (accuracy, correct/skipped, avg confidence, duration)
- Printable HTML report generation

### Quiz Mode
- 10-question multiple-choice quiz from the 24 supported letters
- Shows sign GIF, 4 options, immediate reveal, running score
- Milestone achievement toasts (1, 5, 20 quizzes)

### Dashboard Analytics
- Summary stats: average accuracy, total sessions, day streak, mastered letter count
- Weekly accuracy chart (last 7 days via Recharts)
- Recent sessions list with per-session report download

### Profile & Achievements
- Avatar, role badge, join date
- Editable username, email, avatar
- Tabs: Stats (per-letter A–Z accuracy chart) | Achievements | History
- Achievement system driven by real backend stats

### YouTube → ASL Sync
- Paste any YouTube URL → backend fetches caption track via `youtube-transcript-api`
- `requestAnimationFrame` loop with binary search drives per-word, per-letter sync to video time
- Animated canvas hand panel (260 px) renders the current ASL letter in real time
- Clickable word grid; manual fingerspell panel (Prev / Play All / Next at 750 ms)
- Download transcript as `.txt` or copy to clipboard

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Framer Motion, Recharts, Axios |
| Styling | Tailwind CSS (utility-first) |
| Backend | Flask 3, Flask-SQLAlchemy, Flask-JWT-Extended, Flask-CORS |
| AI / CV | MediaPipe HandLandmarker (Tasks API), scikit-learn, OpenCV, NumPy |
| NLP | pyspellchecker, language-tool-python |
| Database | PostgreSQL (via psycopg2) |
| Auth | JWT (HS256), bcrypt |
| Captions | youtube-transcript-api |

---

## Project Structure

```
PulseTheASL/
├── backend/
│   ├── run.py                  # Flask entry point
│   └── app/
│       ├── __init__.py         # App factory
│       ├── config.py           # Config from .env
│       ├── models.py           # SQLAlchemy models
│       ├── grammar.py          # Spell-check / grammar helpers
│       └── routes/
│           ├── auth.py
│           ├── predict.py      # /api/predict — landmark + inference
│           ├── practice.py
│           ├── quiz.py
│           ├── sessions.py
│           ├── user.py
│           ├── youtube.py
│           └── admin.py
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── components/         # AnimatedHand, Navbar, ProtectedRoute, …
│       ├── context/            # AuthContext
│       ├── pages/              # All page components
│       └── utils/              # reportUtils, wordSuggest
├── .env                        # (not committed — see below)
└── README.md
```

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL running locally (or a connection string)

### Backend Setup

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# 2. Install Python dependencies
pip install -r backend/requirements.txt

# 3. Copy and fill in the environment file
cp .env.example .env   # then edit DATABASE_URL, JWT_SECRET_KEY, etc.

# 4. Run the Flask dev server
python backend/run.py
```

The API will be available at `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The React app will be available at `http://localhost:5173`.

---

## Environment Variables

Create a `.env` file in the project root. Required keys:

```dotenv
DATABASE_URL=postgresql://user:password@localhost:5432/pulseasl
JWT_SECRET_KEY=your-secret-key
```

> The `.env` file is gitignored and must never be committed.

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/predict` | Upload frame → predicted letter + confidence |
| GET/POST | `/api/practice/attempt` | Log a practice attempt |
| GET | `/api/practice/sessions` | Recent practice sessions |
| POST | `/api/quiz/submit` | Submit quiz results |
| GET | `/api/quiz/history` | Quiz history |
| GET | `/api/sessions` | All sessions for user |
| GET | `/api/user/profile` | Get profile |
| PUT | `/api/user/profile` | Update profile |
| GET | `/api/youtube/transcript` | Fetch YouTube captions |
| GET | `/api/admin/*` | Admin-only endpoints |

---

## Recognition Pipeline

```
Browser (webcam)
    │  JPEG frame (multipart/form-data)
    ▼
Flask /api/predict
    │  MediaPipe HandLandmarker
    │  → 21 landmarks (x, y)
    │  → normalise to bounding box → 42-feature vector
    │  scikit-learn classifier
    ▼
{ "letter": "A", "confidence": 0.97 }
    │
    ▼
Frontend stability buffer (3× same letter, conf ≥ 0.55)
    │
    ▼
Appended to translated text
```

---

## License

This project was built as a university dissertation project. Feel free to fork and build on it.
