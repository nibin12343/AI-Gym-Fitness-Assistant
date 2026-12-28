// ─── RepCounter.js ────────────────────────────────────────────────────────────
// Robust rep-counting engine for Push-ups, Squats, and Bicep Curls.
// Features:
//   • Dynamic Side Detection  — picks Left or Right based on MediaPipe visibility
//   • Dot-Product Angle Math  — scaled for 16:9 aspect ratio to prevent 2D distortion
//   • 3-State Logic FSM       — start -> descent -> ascent, exactly matching reference implementation
//   • Visibility Floor        — pauses counting when landmarks are occluded
// ──────────────────────────────────────────────────────────────────────────────

const MIN_VISIBILITY = 0.5    // below this, the landmark is considered unreliable
const REP_COOLDOWN_MS = 1000   // minimum milliseconds between any two rep counts
const ANGLE_SMOOTHING = 0.4    // for EMA filter to prevent jitter (lower = smoother)
const ASPECT_RATIO = 16 / 9    // Typical webcam aspect ratio multiplier for X coords

// MediaPipe Pose landmark indices
const LM = {
  L_SHOULDER: 11, R_SHOULDER: 12,
  L_ELBOW: 13, R_ELBOW: 14,
  L_WRIST: 15, R_WRIST: 16,
  L_HIP: 23, R_HIP: 24,
  L_KNEE: 25, R_KNEE: 26,
  L_ANKLE: 27, R_ANKLE: 28,
}

// ── 2D Dot-product angle calculation matching python reference ──
function getAngle(A, B, C) {
  // We apply the aspect ratio multiplier to x to correct the 2D distortion of normalized coordinates
  const ax = A.x * ASPECT_RATIO
  const ay = A.y
  const bx = B.x * ASPECT_RATIO
  const by = B.y
  const cx = C.x * ASPECT_RATIO
  const cy = C.y

  const ba = { x: ax - bx, y: ay - by }
  const bc = { x: cx - bx, y: cy - by }
  const dot = ba.x * bc.x + ba.y * bc.y
  
  const magBA = Math.sqrt(ba.x ** 2 + ba.y ** 2)
  const magBC = Math.sqrt(bc.x ** 2 + bc.y ** 2)
  
  if (magBA === 0 || magBC === 0) return 0
  
  const cosine = Math.max(-1, Math.min(1, dot / (magBA * magBC)))
  return (Math.acos(cosine) * 180) / Math.PI
}

// ── Exercise configurations (Values mapped directly from reference YAMLs) ───
const EXERCISE_CONFIG = {

  'PUSH-UPS': {
    getIndices: (s) => s === 'L'
      ? [LM.L_SHOULDER, LM.L_ELBOW, LM.L_WRIST]
      : [LM.R_SHOULDER, LM.R_ELBOW, LM.R_WRIST],
    startThreshold: 150,  
    ascentThreshold: 70,    // Rep completes when going lower than 70, then back up
    formCheck: (lm, s) => {
      const sh = lm[s === 'L' ? LM.L_SHOULDER : LM.R_SHOULDER]
      const hip = lm[s === 'L' ? LM.L_HIP : LM.R_HIP]
      const ankle = lm[s === 'L' ? LM.L_ANKLE : LM.R_ANKLE]
      if (!sh || !hip || !ankle) return false
      const bodyAngle = getAngle(sh, hip, ankle)
      return bodyAngle > 140 
    },
    formCue: "Keep your core tight! Straighten your back & hips.",
    getJointIndex: (s) => s === 'L' ? LM.L_ELBOW : LM.R_ELBOW,
  },

  'SQUATS': {
    getIndices: (s) => s === 'L'
      ? [LM.L_HIP, LM.L_KNEE, LM.L_ANKLE]
      : [LM.R_HIP, LM.R_KNEE, LM.R_ANKLE],
    startThreshold: 165,   
    ascentThreshold: 90,    
    formCheck: (lm, s) => {
      const sh = lm[s === 'L' ? LM.L_SHOULDER : LM.R_SHOULDER]
      const hip = lm[s === 'L' ? LM.L_HIP : LM.R_HIP]
      const knee = lm[s === 'L' ? LM.L_KNEE : LM.R_KNEE]
      if (!sh || !hip || !knee) return false
      return (sh.y < hip.y) && (hip.y < knee.y + 0.1) 
    },
    formCue: 'Keep your chest up and back straight as you squat.',
    getJointIndex: (s) => s === 'L' ? LM.L_KNEE : LM.R_KNEE,
  },

  'BICEP CURLS': {
    getIndices: (s) => s === 'L'
      ? [LM.L_SHOULDER, LM.L_ELBOW, LM.L_WRIST]
      : [LM.R_SHOULDER, LM.R_ELBOW, LM.R_WRIST],
    startThreshold: 150,   // Arm extended downwards
    ascentThreshold: 50,   // Arm fully curled
    formCheck: (lm, s) => {
      const sh = lm[s === 'L' ? LM.L_SHOULDER : LM.R_SHOULDER]
      const el = lm[s === 'L' ? LM.L_ELBOW    : LM.R_ELBOW]
      const hip = lm[s === 'L'? LM.L_HIP      : LM.R_HIP]
      if (!sh || !el || !hip) return false
      const swingAngle = getAngle(sh, el, hip)
      return swingAngle < 45
    },
    formCue: 'Keep elbows tucked tightly to your sides! Do not swing your arms.',
    getJointIndex: (s) => s === 'L' ? LM.L_ELBOW : LM.R_ELBOW,
  },
}

// ── Main RepCounter Class ─────────────────────────────────────────────────────
export class RepCounter {
  constructor(exerciseKey) {
    this._cfg = EXERCISE_CONFIG[exerciseKey] || null
    this._exerciseKey = exerciseKey
    this.reset()
  }

  static getKeys() {
    return Object.keys(EXERCISE_CONFIG)
  }

  _detectSide(lm) {
    const lVis = (lm[LM.L_SHOULDER]?.visibility ?? 0) + (lm[LM.L_HIP]?.visibility ?? 0)
    const rVis = (lm[LM.R_SHOULDER]?.visibility ?? 0) + (lm[LM.R_HIP]?.visibility ?? 0)
    return lVis >= rVis ? 'L' : 'R'
  }

  _isReliable(lm, indices) {
    return indices.every(i => (lm[i]?.visibility ?? 0) >= MIN_VISIBILITY)
  }

  update(lm) {
    if (!this._cfg || !lm) return this._result()

    this.side = this._detectSide(lm)
    const indices = this._cfg.getIndices(this.side)

    if (!this._isReliable(lm, indices)) return this._result()

    const [A, B, C] = indices.map(i => lm[i])
    const rawAngle = getAngle(A, B, C)
    
    // Smooth angle (Dynamic EMA filter based on velocity)
    if (!this._angle) {
      this._angle = rawAngle
    } else {
      const delta = Math.abs(rawAngle - this._angle)
      // Faster movement = less smoothing (higher alpha) to stay responsive
      // Slower movement = more smoothing (lower alpha) to reduce jitter on holds
      const dynamicAlpha = Math.min(0.8, Math.max(0.15, delta / 30))
      const alpha = Math.max(ANGLE_SMOOTHING, dynamicAlpha)
      this._angle = this._angle * (1 - alpha) + rawAngle * alpha
    }
    
    this._formGood = this._cfg.formCheck(lm, this.side)

    // Reference Engine 3-State FSM
    const now = Date.now()
    const { startThreshold, ascentThreshold } = this._cfg
    
    // Hysteresis buffer to prevent UI flutter around threshold lines
    const GUARD = 4
    
    // Evaluate the instantaneous physical state using the hysteresis buffer
    let physicalState = this._stage || "start"
    if (this._angle > startThreshold + GUARD) {
      physicalState = "start"        // e.g. standing up firmly
    } else if (this._angle < ascentThreshold - GUARD) {
      physicalState = "ascent"       // e.g. squatted down firmly
    } else if (this._angle < startThreshold - GUARD && this._angle > ascentThreshold + GUARD) {
      physicalState = "descent"      // firmly in the middle zone
    }
    
    // If we hit the absolute bottom threshold of the movement, flag it
    if (physicalState === "ascent") {
      this._hasHitBottom = true
    }
    
    // Increment the counter ONLY if we return to the start threshold AFTER hitting the bottom
    // This strictly enforces a Full Range of Motion (Full Rep)
    if (physicalState === "start" && this._hasHitBottom) {
      if (now - this._lastRepTime > REP_COOLDOWN_MS) {
        this._count++
        this._lastRepTime = now
        this._hasHitBottom = false // reset for next rep
      }
    }
    
    this._stage = physicalState

    return this._result()
  }

  // ── Build the result object returned to the UI ──────────────────────────────
  _result() {
    return {
      reps: this._count,
      angle: Math.round(this._angle),
      stage: this._stage,
      side: this.side,
      formGood: this._formGood,
      formCue: this._formGood ? '' : (this._cfg?.formCue ?? ''),
      jointIndex: this._cfg?.getJointIndex(this.side) ?? 14,
      // Pass thresholds to UI for the progress bar rendering
      upThreshold: this._cfg?.startThreshold ?? 165,
      downThreshold: this._cfg?.ascentThreshold ?? 90,
    }
  }

  // ── Reset for a new workout session ────────────────────────────────────────
  reset() {
    this._count = 0
    this._stage = null
    this._angle = 180
    this._formGood = true
    this._lastRepTime = 0
    this._hasHitBottom = false
    this.side = 'R'
  }
}
