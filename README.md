# AI Gym & Fitness Assistant

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Flask](https://img.shields.io/badge/Flask-3.1-black.svg)](https://flask.palletsprojects.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose-orange.svg)](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker)
[![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-4285F4.svg)](https://ai.google.dev/)

**WORK OUT AI** is a browser-based fitness assistant that tracks webcam exercise form in real time using MediaPipe Pose, counts repetitions with a finite state machine (FSM) and smoothing filters, logs workout history locally in SQLite, and provides session-aware coaching through Google Gemini.

> Watch the 1-minute live walkthrough on the [portfolio showcase](https://nibin12343.github.io/#projects).

## Preview

| Performance Dashboard | Session-Aware Coach Chat |
| :---: | :---: |
| ![Performance Dashboard](docs/images/dashboard.png) | ![Virtual Gym Buddy Chat](docs/images/buddy_chat.png) |

## Core Features

### 1. Real-Time Kinematic Trainer
- Browser-based webcam pose detection using **MediaPipe Pose** at **30+ FPS** with live skeletal overlays.
- **3-stage FSM rep counter** (`start -> descent -> ascent`) with `±4°` hysteresis guards, velocity-based EMA smoothing (`alpha = 0.4`), `16:9` aspect-ratio correction, and automatic left/right side detection.
- Tracks **Push-ups** (`150° -> 70°`), **Squats** (`165° -> 90°`), and **Bicep Curls** (`150° -> 50°`) with live form warnings and session accuracy scoring. See [`docs/Testing_Report.md`](docs/Testing_Report.md) for kinematic validation notes.

### 2. Pose-to-Performance Analytics
- Persists workout sessions locally in SQLite (`backend/gym_database.db`, initialized automatically on first run).
- Displays an accuracy score ring, workout trajectory chart, recent session cards, and an interactive SVG donut chart for volume distribution.

### 3. Virtual Gym Buddy
- Powered by the **Gemini API** (`gemini-2.5-flash`) through the Flask backend.
- Injects your last **5 saved sessions** for personalized coaching context, grounded in **18 YAML exercise definitions** (`backend/exercises/`) covering target muscles, benefits, and form cues.

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python 3.10–3.12
- A Google Gemini API key

### 1. Backend Setup
1. Move into the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the Flask server (runs on `http://localhost:5000`):
   ```bash
   python app.py
   ```
   The local SQLite database (`gym_database.db`) is created automatically on startup.

### 2. Frontend Setup
1. From the repository root, install packages:
   ```bash
   npm install
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## Repository Structure

```text
AI-Gym-Fitness-Assistant/
├── backend/                     # Flask API, Gemini integration & exercise specs
│   ├── app.py                   # REST API & SQLite session management
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example             # Environment variable template
│   └── exercises/               # 18 YAML exercise definitions (coach knowledge base)
├── docs/                        # Testing notes & preview screenshots
│   ├── Testing_Report.md        # Formal kinematic & API validation report
│   └── images/                  # Dashboard and coach screenshots
├── src/                         # React frontend source code
│   ├── components/              # Dashboard, LiveTrainer, Analytics, GymBuddy, Header, BottomNav, Toast
│   ├── utils/
│   │   ├── RepCounter.js        # FSM rep-counting & form-checking engine
│   │   └── workout_descriptions.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Privacy & Security

- `.env` (API keys) and `backend/gym_database.db` (personal workout logs) are excluded via `.gitignore`.
- Never commit API keys or local database files to a public repository.
