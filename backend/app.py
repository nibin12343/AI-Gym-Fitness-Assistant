from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os
import glob
import yaml
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

try:
    genai.configure(api_key=os.environ.get("GEMINI_API_KEY", ""))
    model = genai.GenerativeModel('gemini-2.5-flash')
except Exception as e:
    print(f"Failed to configure Gemini: {e}")
    model = None

app = Flask(__name__)
# Enable CORS for local React frontend origins
ALLOWED_ORIGINS = os.environ.get(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
).split(",")
CORS(app, resources={r"/api/*": {"origins": ALLOWED_ORIGINS}})

DB_PATH = os.path.join(os.path.dirname(__file__), 'gym_database.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    # Create tables
    c.execute('''
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL,
            date TEXT NOT NULL,
            duration INTEGER,
            accuracy INTEGER,
            volume INTEGER
        )
    ''')
    conn.commit()
    conn.close()

# Ensure database schema exists even when launched via flask run / WSGI
init_db()

def get_workout_knowledge():
    knowledge = "Here is the knowledge base for various exercises derived from the system:\n"
    defs_path = os.path.join(os.path.dirname(__file__), 'exercises', '*.yaml')

    files = glob.glob(defs_path)
    for file in files:
        try:
            with open(file, 'r', encoding='utf-8') as f:
                data = yaml.safe_load(f)
                if data:
                    knowledge += f"\n--- {data.get('display_name', data.get('name', 'Exercise'))} ---\n"
                    target = data.get('target_muscles', [])
                    knowledge += f"Target Muscles: {', '.join(target) if isinstance(target, list) else target}\n"
                    benefits = data.get('benefits', [])
                    knowledge += f"Benefits: {', '.join(benefits) if isinstance(benefits, list) else benefits}\n"
                    feedback = data.get('feedback', {})
                    if feedback and isinstance(feedback, dict):
                        knowledge += "Common Form Corrections:\n"
                        for k, v in feedback.items():
                            if isinstance(v, dict):
                                knowledge += f" - {v.get('message', k)}\n"
        except Exception as e:
            print(f"Error parsing yaml {file}: {e}")
            pass
    return knowledge

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({"status": "Backend is running", "db_status": "initialized"})

@app.route('/api/buddy/chat', methods=['POST'])
def buddy_chat():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400
    user_message = str(data.get('message', '')).strip()[:1000]
    if not user_message:
        return jsonify({"error": "Message cannot be empty"}), 400
    
    knowledge = get_workout_knowledge()
    
    # Get recent sessions
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT type, date, duration, accuracy, volume FROM sessions ORDER BY id DESC LIMIT 5')
    rows = c.fetchall()
    conn.close()
    
    history_text = "Recent User Workout History:\n"
    if rows:
        for r in rows:
            history_text += f"- {r[1]}: {r[0]} | Duration: {r[2]} mins | Accuracy: {r[3]}% | Volume: {r[4]}\n"
    else:
        history_text += "No recent workouts found. The user is just starting out.\n"

    system_prompt = f"""You are the 'Virtual Gym Buddy', an enthusiastic, knowledgeable, and concise personal trainer AI. 
Keep your responses short (2-3 sentences max) and highly motivational. Use emojis.
Use the following knowledge base for exercise guidelines:
{knowledge}

{history_text}

Respond directly to the user's message providing motivation, form correction, or insights based on their recent performance.
"""
    
    if model:
        try:
            # We use flash as default, fallback text if it fails
            response = model.generate_content([{"role": "user", "parts": [system_prompt]}, {"role": "model", "parts": ["Understood. I am the Virtual Gym Buddy. How can I help?"]}, {"role": "user", "parts": [user_message]}])
            return jsonify({"reply": response.text})
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return jsonify({"reply": "I'm having trouble connecting to my AI core right now, but keep pushing hard!"})
    else:
        return jsonify({"reply": "AI is not configured. But keep up the great work! To configure it, check the backend setup."})

@app.route('/api/sessions', methods=['GET'])
def get_sessions():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM sessions ORDER BY id DESC LIMIT 5')
    rows = c.fetchall()
    conn.close()
    
    sessions = []
    for row in rows:
        sessions.append({
            "id": row[0],
            "type": row[1],
            "date": row[2],
            "duration": row[3],
            "accuracy": row[4],
            "volume": row[5]
        })
    return jsonify({"sessions": sessions})

@app.route('/api/history', methods=['GET'])
def get_history():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM sessions ORDER BY id DESC')
    rows = c.fetchall()
    conn.close()
    
    sessions = []
    for row in rows:
        sessions.append({
            "id": row[0],
            "type": row[1],
            "date": row[2],
            "duration": row[3],
            "accuracy": row[4],
            "volume": row[5]
        })
    return jsonify({"history": sessions})

@app.route('/api/sessions', methods=['POST'])
def save_session():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400
    workout_type = str(data.get('type', 'Full Body')).strip()[:100] or 'Full Body'
    date = str(data.get('date', 'Today')).strip()[:32] or 'Today'
    try:
        duration = max(0, int(data.get('duration', 0)))
        accuracy = max(0, min(100, int(data.get('accuracy', 0))))
        volume = max(0, int(data.get('volume', 0)))
    except (TypeError, ValueError):
        return jsonify({"error": "duration, accuracy, and volume must be integers"}), 400

    # Save to database
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        INSERT INTO sessions (type, date, duration, accuracy, volume)
        VALUES (?, ?, ?, ?, ?)
    ''', (workout_type, date, duration, accuracy, volume))
    conn.commit()
    conn.close()

    return jsonify({"status": "success", "message": "Session saved."})

if __name__ == '__main__':
    init_db()
    host = os.environ.get('FLASK_HOST', '127.0.0.1')
    port = int(os.environ.get('FLASK_PORT', '5000'))
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    print(f"Starting Flask server on {host}:{port}...")
    app.run(host=host, port=port, debug=debug, use_reloader=False)
