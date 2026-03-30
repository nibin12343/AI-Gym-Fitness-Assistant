# 🏋️ AI Gym Workout Platform

An integrated, full-stack fitness application that monitors your exercise form in real-time using localized AI, provides quantitative performance analytics, and offers a Virtual Gym Buddy (LLM-powered) to keep you motivated.

![Python](https://img.shields.io/badge/Python-3.12-blue.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0-green.svg)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose-orange.svg)

---

## ✨ Core Features

### 🎥 1. Real-Time AI Kinematic Trainer
- **Computer Vision Form Tracking**: Automatically processes webcam feeds to detect your skeletal posture.
- **Precision Rep Counting**: Sophisticated FSM Engine equipped with hysteresis guards and dynamic velocity-based EMA smoothing ensures buttery smooth 100% accurate rep counts.
- **Real-Time Corrections**: Built-in logic identifies poor form (e.g., *“Knees caving" or "Leaning too far forward"*) and flashes real-time warnings.

### 📈 2. Pose-to-Performance Analytics Engine
- **Session Visualization**: The frontend dynamically structures your logged performance history into distinct graphs, measuring accuracy consistently over time.
- **Pie Chart Distribution**: Easily visualize how your workout efforts are distributed across different disciplines.
- **SQLite Database**: Totally localized data storage ensures your fitness data safely resides on your hard drive.

### 🤖 3. The Virtual Gym Buddy
- **Context-Aware Motivation**: Powered by the Gemini API, the Gym Buddy knows *exactly* what you just did in your last 5 sessions. Let it review your performance!
- **Expert Kinematics Base**: Your Buddy possesses localized YAML-driven knowledge allowing it to perfectly describe muscle targeting and mechanical benefits for Squats, Pushups, Curls, and more.

---

## 🚀 Installation & Setup 

### 1. Requirements
- Node.js (Vite environment)
- Python 3.12
- Gemini API Key (Required for the Gym Buddy)

### 2. Backend Setup
1. Open a terminal in the `backend/` directory.
2. Install the requirements:
   ```bash
   pip install -r requirements.txt
   ```
3. Set your Gemini API key in an `.env` file within the `backend/` directory:
   ```env
   GEMINI_API_KEY=your_key_here
   ```
4. Start the Flask Server:
   ```bash
   python app.py
   ```

### 3. Frontend Setup
1. In a new terminal, run the following in the root directory:
   ```bash
   npm install
   npm run dev
   ```
2. Navigate to the local URL (typically `http://localhost:5173`) in your browser.

---

## 📁 Repository Structure
```
ai gym work out project/
├── backend/               # Flask server, AI integration, Database
│   ├── app.py             # Main API & WebSocket endpoint
│   ├── gym_database.db    # Localized session logging
│   └── exercises/         # YAML Definitions for pose kinematics
├── docs/                  # Project specifications and report guides
├── public/                # Static assets for React
├── src/                   # React frontend application
│   ├── components/        # UI components (Header, Dashboard, Analytics, etc.)
│   └── utils/             # Core engines like RepCounter.js
```

---

*Made for the ultimate AI-driven fitness journey.*
