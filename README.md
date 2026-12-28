# 🏋️ AI Gym Workout Platform

An AI-powered fitness application that helps users improve their workout form, count repetitions accurately, and monitor performance over time. The platform combines real-time computer vision, performance analytics, and an LLM-powered virtual coach to deliver a more intelligent and personalized training experience.

![Python](https://img.shields.io/badge/Python-3.12-blue.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.1-green.svg)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose-orange.svg)
![Gemini](https://img.shields.io/badge/Gemini-AI-8A2BE2.svg)

---

## Overview

**WORK OUT AI** uses webcam-based MediaPipe Pose detection directly in the browser to monitor exercise form in real time. It identifies posture issues, counts reps using a finite state machine (FSM) with hysteresis guards and EMA smoothing, logs sessions locally in SQLite, and provides personalized feedback via Gemini AI.

---

## ✨ Core Features

### 1. Real-Time AI Kinematic Trainer
- Browser-based webcam pose detection using **MediaPipe Pose**
- Tracks exercise movement in real time with dynamic skeletal overlays
- **3-State FSM Rep Counter** (`start` → `descent` → `ascent`) with `±4°` hysteresis guards, 16:9 aspect-ratio correction, automatic left/right side detection, and velocity-based EMA smoothing
- Displays live form warnings and tracks session accuracy score
- Currently tracks **Push-ups**, **Squats**, and **Bicep Curls** live

### 2. Pose-to-Performance Analytics Engine
- Stores workout sessions locally in SQLite (`backend/gym_database.db`, auto-created on first run)
- Displays accuracy score ring, workout trajectory chart, and recent session cards on the Dashboard
- Interactive SVG donut chart showing workout volume distribution on the Analytics page
- Dynamic notifications in the header based on recent saved sessions

### 3. Virtual Gym Buddy
- Powered by **Gemini API** (`gemini-2.5-flash`) through the Flask backend
- Uses your last 5 saved sessions for personalized coaching context
- Grounded in **18 YAML exercise definitions** (`backend/exercises/`) covering target muscles, benefits, and common form cues

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python 3.10–3.12
- A Gemini API key

### 1. Backend Setup
1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the Flask server (runs on `http://localhost:5000`):
   ```bash
   python app.py
   ```
   > The local SQLite database (`gym_database.db`) is automatically initialized on startup.

### 2. Frontend Setup
1. In a new terminal at the repository root, install dependencies:
   ```bash
   npm install
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev
   ```
3. Open your browser at:
   ```text
   http://localhost:5173
   ```

---

## 📁 Repository Structure

```text
AI-Gym-Fitness-Assistant/
├── backend/                     # Flask API, Gemini integration & exercise specs
│   ├── app.py                   # REST API & SQLite session management
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example             # Environment variable template
│   └── exercises/               # 18 YAML exercise definitions (AI Buddy knowledge base)
├── docs/                        # Project documentation & testing report
│   ├── Testing_Report.md        # Formal kinematic & API validation notes
│   └── project report formate.txt
├── src/                         # React frontend source code
│   ├── components/              # UI views & shared components
│   │   ├── Analytics.jsx        # Session stats & SVG distribution chart
│   │   ├── BottomNav.jsx        # Bottom navigation bar
│   │   ├── Dashboard.jsx        # Home overview, accuracy ring & trajectory chart
│   │   ├── GymBuddy.jsx         # Virtual Gym Buddy chat interface
│   │   ├── Header.jsx           # Top bar & session notifications dropdown
│   │   ├── LiveTrainer.jsx      # Real-time webcam pose trainer & HUD
│   │   └── Toast.jsx            # Workout completion toast notification
│   ├── utils/
│   │   ├── RepCounter.js        # FSM rep-counting & form-checking engine
│   │   └── workout_descriptions.js
│   ├── App.jsx                  # Root view switcher
│   ├── index.css                # Tailwind & base styles
│   └── main.jsx                 # React entry point
├── .gitignore                   # Excludes secrets, DBs, node_modules & large media
├── index.html                   # App entry point & MediaPipe CDN scripts
├── package.json                 # Frontend dependencies and scripts
├── package-lock.json            # Locked frontend dependency versions
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.js           # Tailwind theme configuration
└── vite.config.js               # Vite configuration
```

---

## 🔒 Privacy & Security

- Your `.env` file (containing `GEMINI_API_KEY`) and `backend/gym_database.db` (personal workout logs) are excluded via `.gitignore`.
- Never commit API keys or local database files to a public repository.

---

*Made for an intelligent, AI-driven fitness journey.*
