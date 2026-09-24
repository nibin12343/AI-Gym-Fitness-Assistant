# 🏋️ AI Gym Workout Platform

An AI-powered fitness application that helps users improve their workout form, count repetitions accurately, and monitor performance over time. The platform combines computer vision, analytics, and a virtual coach to deliver a more intelligent and personalized training experience.

![Python](https://img.shields.io/badge/Python-3.12-blue.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0-green.svg)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose-orange.svg)
![Gemini](https://img.shields.io/badge/Gemini-AI-8A2BE2.svg)

---

## Overview

AI Gym Workout Platform uses webcam-based pose detection to monitor exercise form in real time. It identifies posture issues, counts reps, tracks workout history, and provides actionable insights to help users train smarter and safer.

This project is designed for:
- posture correction
- rep counting
- progress tracking
- fitness motivation
- personalized coaching

---

## ✨ Core Features

### 1. Real-Time AI Kinematic Trainer
- Detects body posture using computer vision
- Tracks exercise movement in real time
- Counts reps with high precision using motion-state analysis
- Warns users when posture is poor or unsafe
- Provides instant feedback during sets

### 2. Pose-to-Performance Analytics Engine
- Stores workout data locally in SQLite
- Tracks workout sessions and results over time
- Visualizes performance trends and consistency
- Highlights progress in rep counts and form quality
- Helps identify patterns across multiple training sessions

### 3. Virtual Gym Buddy
- Uses Gemini AI for workout guidance
- Remembers recent training context
- Gives motivation and personalized fitness feedback
- Explains movement mechanics, muscle use, and workout benefits

---

## 🏋️ Supported Exercise Types

The system is designed to work with key strength and movement patterns, including:

- Squats
- Push-ups
- Bicep curls
- Other exercise motions supported by the pose-analysis engine

These exercise types are analyzed for:
- movement accuracy
- range of motion
- posture alignment
- repetition quality
- training consistency

---

## 📊 Expected Results

By using the platform, users can expect:

- More accurate rep counting
- Better exercise form and posture awareness
- Early detection of incorrect movement patterns
- Clearer insight into workout performance
- Improved consistency across training sessions
- A more guided and motivating workout experience

This leads to:
- safer training
- better technique
- measurable workout progress
- stronger long-term fitness habits

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js
- Python 3.12
- Gemini API key

### 1. Backend Setup
1. Open a terminal in the `backend/` directory.
2. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```
3. Create a `.env` file inside `backend/`:
   ```env
   GEMINI_API_KEY=your_key_here
   ```
4. Start the Flask server:
   ```bash
   python app.py
   ```

### 2. Frontend Setup
1. In a new terminal, go to the project root.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open the browser at:
   ```text
   http://localhost:5173
   ```

---

## 📁 Repository Structure

```text
AI-Gym-Fitness-Assistant/
├── backend/                 # Flask backend and AI logic
│   ├── app.py               # Main API and WebSocket logic
│   ├── gym_database.db      # Local session data
│   └── exercises/           # Exercise and kinematic definitions
├── docs/                    # Project documentation and reports
├── public/                  # Static frontend assets
├── src/                     # React frontend source code
│   ├── components/          # UI components
│   ├── pages/               # Screen layouts
│   └── utils/               # Workout logic and analysis utilities
├── package.json             # Frontend dependencies and scripts
├── vite.config.js           # Vite setup
├── tailwind.config.js       # Tailwind configuration
├── postcss.config.js        # PostCSS config
├── index.html               # App entry point
├── README.md                # Project documentation
└── LICENSE                  # License
```

---

## 🎯 Final Outcome

AI Gym Workout Platform aims to transform a regular workout session into an intelligent training experience where users can:
- exercise with confidence
- improve muscle control
- reduce form mistakes
- understand performance over time
- stay motivated with AI coaching

---

*Made for the ultimate AI-driven fitness journey.*
