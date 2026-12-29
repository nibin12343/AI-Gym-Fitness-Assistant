import { useState, useEffect, useRef, useCallback } from 'react'
import Header from './Header'
import BottomNav from './BottomNav'
import { motion, AnimatePresence } from 'framer-motion'
import { RepCounter } from '../utils/RepCounter'

const API = 'http://localhost:5000/api'

const EXERCISE_KEYS = RepCounter.getKeys()

// ─── Main Component ───────────────────────────────────────────
const LiveTrainer = ({ setView, showToast }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const poseRef = useRef(null)
  const streamRef = useRef(null)
  const animFrameRef = useRef(null)
  const repCounterRef = useRef(null)   // RepCounter instance
  const accuracyPenaltyRef = useRef(0)
  const startTimeRef = useRef(null)
  const elapsedBeforePauseRef = useRef(0)
  const timerIntervalRef = useRef(null)

  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reps, setReps] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [timer, setTimer] = useState('00:00')
  const [formCue, setFormCue] = useState('')
  const [cameraReady, setCameraReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeSide, setActiveSide] = useState('R')

  const [devices, setDevices] = useState([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')

  const exerciseKey = EXERCISE_KEYS[exerciseIndex]

  // ── Rep Counting on each pose result ──────────────────────────
  const onResults = useCallback((results) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas

    ctx.clearRect(0, 0, width, height)

    if (!results.poseLandmarks) return

    // Draw skeleton on canvas
    const drawingUtils = window.drawingUtils
    if (drawingUtils) {
      drawingUtils.drawConnectors(ctx, results.poseLandmarks, window.POSE_CONNECTIONS, { color: 'rgba(147,250,165,0.4)', lineWidth: 2 })
      drawingUtils.drawLandmarks(ctx, results.poseLandmarks, { color: '#B3FF00', lineWidth: 1, radius: 4 })
    }

    if (!started || paused || !repCounterRef.current) return

    const lm = results.poseLandmarks

    // ── Delegate all rep logic to the RepCounter engine ─────────
    const result = repCounterRef.current.update(lm)

    // Update UI state from engine result
    setActiveSide(result.side)
    setReps(result.reps)

    // Form accuracy
    if (!result.formGood) {
      accuracyPenaltyRef.current = Math.min(accuracyPenaltyRef.current + 0.04, 40)
      setFormCue(result.formCue)
      setAccuracy(Math.max(Math.round(100 - accuracyPenaltyRef.current), 60))
    } else {
      setFormCue('')
    }

    // Draw angle label dynamically on the tracked joint
    const joint = lm[result.jointIndex]
    if (joint) {
      // Side indicator badge
      const label = `${result.angle}°  [${result.side === 'L' ? 'LEFT' : 'RIGHT'}]`
      ctx.font = 'bold 13px monospace'
      // Shadow for readability
      ctx.shadowColor = 'rgba(0,0,0,0.8)'
      ctx.shadowBlur = 6
      ctx.fillStyle = result.formGood ? '#B3FF00' : '#FF4444'
      ctx.fillText(label, joint.x * width + 6, joint.y * height - 10)
      ctx.shadowBlur = 0
    }
  }, [started, paused])

  // ── Enumerate Cameras ─────────────────────────────────────────
  // Scoring: strongly prefer built-in laptop cameras, block phone/virtual cameras.
  const scoreCamera = (label = '') => {
    const l = label.toLowerCase()

    // ── Hard exclusions: virtual camera apps ──────────────────────
    const virtualApps = ['droidcam', 'epoccam', 'ivcam', 'iriun', 'ndivirtualcam',
      'virtual', 'obs', 'snap camera', 'manycam', 'splitcam', 'xsplit', 'mmhmm']
    if (virtualApps.some(k => l.includes(k))) return -100

    // ── Phone brand names that appear when connected via USB/Wi-Fi ──
    const phoneBrands = ['oppo', 'samsung', 'xiaomi', 'redmi', 'realme', 'huawei',
      'honor', 'vivo', 'oneplus', 'motorola', 'nokia', 'infinix', 'tecno',
      'iphone', 'android', 'pixel', 'poco', 'iqoo', 'lava', 'micromax']
    if (phoneBrands.some(k => l.includes(k))) return -100

    // ── Strong preferences: built-in laptop/PC cameras ────────────
    if (l.includes('integrated') || l.includes('built-in'))  return 100
    if (l.includes('facetime')   || l.includes('internal'))   return 90
    if (l.includes('hd camera')  || l.includes('front'))      return 70
    if (l.includes('webcam'))                                  return 50
    if (l.includes('usb'))                                     return 10

    return 1  // unknown — slight preference over phone brands (which are -100)
  }

  useEffect(() => {
    const getDevices = async () => {
      try {
        // Use plain {video:true} for the permission prompt only.
        // We stop those tracks immediately so we don't accidentally
        // open the phone camera — we let our scoring pick the right one.
        const permStream = await navigator.mediaDevices.getUserMedia({ video: true })
        permStream.getTracks().forEach(t => t.stop())

        const all = await navigator.mediaDevices.enumerateDevices()
        const videoDevices = all.filter(d => d.kind === 'videoinput')

        // Sort highest score first
        const scored = videoDevices
          .map(d => ({ device: d, score: scoreCamera(d.label) }))
          .filter(x => x.score > -50)           // drop hard-excluded devices
          .sort((a, b) => b.score - a.score)

        const displayList = scored.map(x => x.device)
        setDevices(displayList)

        if (displayList.length > 0) {
          setSelectedDeviceId(displayList[0].deviceId)
        } else {
          // Fallback: show all cameras so the user can pick manually
          setDevices(videoDevices)
          if (videoDevices.length > 0) setSelectedDeviceId(videoDevices[0].deviceId)
        }
      } catch (e) {
        console.error('Camera enumeration error:', e)
      }
    }
    getDevices()
  }, [])

  // ── Frame Loop ────────────────────────────────────────────────
  const processFrame = useCallback(async () => {
    try {
      if (videoRef.current && poseRef.current && videoRef.current.readyState >= 2) {
        await poseRef.current.send({ image: videoRef.current })
      }
    } catch (e) {
      console.error('Pose frame processing error:', e)
    }
    animFrameRef.current = requestAnimationFrame(processFrame)
  }, [])

  // ── Start Stream ──────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true

    const startStream = async () => {
      if (!selectedDeviceId) return

      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
        }
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
        
        setCameraReady(false)

        // Use 'ideal' rather than 'exact' so the browser can fall back
        // to another camera if the selected one becomes unavailable.
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: { ideal: selectedDeviceId },
            facingMode: { ideal: 'user' },   // prefer front-facing / laptop cam
            width:  { ideal: 1280 },
            height: { ideal: 720 }
          }
        })

        if (!isMounted || !videoRef.current) {
          stream.getTracks().forEach(t => t.stop())
          return
        }
        
        videoRef.current.srcObject = stream
        streamRef.current = stream

        videoRef.current.onloadedmetadata = () => {
          if (!isMounted || !videoRef.current) return
          if (canvasRef.current && videoRef.current.videoWidth && videoRef.current.videoHeight) {
            canvasRef.current.width = videoRef.current.videoWidth
            canvasRef.current.height = videoRef.current.videoHeight
          }
          videoRef.current.play()
          setCameraReady(true)
          processFrame()
        }
      } catch (e) {
        console.error('Camera switch error', e)
      }
    }
    startStream()
    
    return () => {
      isMounted = false
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
  }, [selectedDeviceId, processFrame])

  // ── MediaPipe Init ────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!poseRef.current && window.Pose) {
        const pose = new window.Pose({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
        })
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          smoothSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        })
        pose.onResults(onResults)
        poseRef.current = pose
      }
    }, 800)
    return () => clearTimeout(timer)
  }, [onResults])

  // ── Start Session ──────────────────────────────────────────────
  const handleStart = () => {
    // Instantiate (or reset) the RepCounter for the chosen exercise
    if (repCounterRef.current) {
      repCounterRef.current.reset()
    } else {
      repCounterRef.current = new RepCounter(exerciseKey)
    }
    // If the exercise changed since last session, recreate
    if (repCounterRef.current._exerciseKey !== exerciseKey) {
      repCounterRef.current = new RepCounter(exerciseKey)
    }

    accuracyPenaltyRef.current = 0
    elapsedBeforePauseRef.current = 0
    setReps(0)
    setAccuracy(100)
    setFormCue('')
    setTimer('00:00')
    setPaused(false)
    setStarted(true)
    startTimeRef.current = Date.now()

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    timerIntervalRef.current = setInterval(() => {
      const elapsed = Math.floor((elapsedBeforePauseRef.current + (Date.now() - startTimeRef.current)) / 1000)
      const m = String(Math.floor(elapsed / 60)).padStart(2, '0')
      const s = String(elapsed % 60).padStart(2, '0')
      setTimer(`${m}:${s}`)
    }, 1000)
  }

  // ── Pause / Resume Session ─────────────────────────────────────
  const handleTogglePause = () => {
    if (!started) return
    if (!paused) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
      elapsedBeforePauseRef.current += Date.now() - startTimeRef.current
      setPaused(true)
    } else {
      startTimeRef.current = Date.now()
      timerIntervalRef.current = setInterval(() => {
        const elapsed = Math.floor((elapsedBeforePauseRef.current + (Date.now() - startTimeRef.current)) / 1000)
        const m = String(Math.floor(elapsed / 60)).padStart(2, '0')
        const s = String(elapsed % 60).padStart(2, '0')
        setTimer(`${m}:${s}`)
      }, 1000)
      setPaused(false)
    }
  }

  // ── End Workout & Submit ───────────────────────────────────────
  const handleEndWorkout = async () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

    const finalReps = repCounterRef.current?._count ?? reps
    const totalElapsedMs = elapsedBeforePauseRef.current + (paused || !startTimeRef.current ? 0 : Date.now() - startTimeRef.current)
    const durationMin = Math.round(totalElapsedMs / 60000)

    setSaving(true)
    try {
      await fetch(`${API}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: exerciseKey,
          date: new Date().toLocaleDateString('en-IN'),
          duration: durationMin || 1,
          accuracy: accuracy,
          volume: finalReps
        })
      })
    } catch (e) {
      console.error('Failed to save session:', e)
    } finally {
      setSaving(false)
      showToast && showToast(`🏆 ${finalReps} reps done! Accuracy: ${accuracy}% — Great work!`)
      setView('analytics')
    }
  }

  // Update onResults when exercise changes
  useEffect(() => {
    if (poseRef.current) {
      poseRef.current.onResults(onResults)
    }
  }, [onResults])

  return (
    <div className="bg-surface min-h-screen text-on-surface font-body overflow-hidden">
      <Header />

      <main className="relative h-screen w-full bg-black flex flex-col items-center justify-center pt-16 pb-24 overflow-hidden">
        <div className="relative w-full h-full max-w-4xl mx-auto overflow-hidden bg-[#050505] flex flex-col items-center justify-center">

          {/* Live Video Feed */}
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            style={{ opacity: cameraReady ? 0.85 : 0 }}
            playsInline
            muted
          />

          {/* Canvas Skeleton Overlay */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1] pointer-events-none"
            width={1280}
            height={720}
            style={{ opacity: cameraReady ? 1 : 0 }}
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
          />

          {/* Loading State */}
          {!cameraReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="font-body text-xs text-white/40 tracking-widest uppercase">Initializing Camera &amp; AI...</p>
            </div>
          )}

          {/* HUD Overlay */}
          <div className="absolute inset-0 p-6 pointer-events-none flex flex-col justify-between z-20">

            {/* Top Row */}
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-2">
                <HudCard label="Session Timer" value={started ? timer : '--:--'} />
                {started && (
                  <div className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-primary/20 flex items-center gap-2 self-start">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-[10px] font-bold tracking-widest text-primary/80 uppercase">
                      Tracking: {activeSide === 'L' ? 'Left' : 'Right'} Side
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col items-end gap-2">
                {/* Exercise Selector */}
                <div className="pointer-events-auto flex gap-2 flex-wrap justify-end max-w-xs">
                  {EXERCISE_KEYS.map((key, i) => (
                    <button
                      key={key}
                      onClick={() => !started && setExerciseIndex(i)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all
                        ${i === exerciseIndex
                          ? 'bg-primary text-black'
                          : 'bg-black/40 text-white/30 border border-white/10 hover:border-primary/50'
                        } ${started ? 'cursor-not-allowed opacity-60' : ''}`}
                    >
                      {key}
                    </button>
                  ))}
                </div>

                {/* Camera Selector */}
                <div className="pointer-events-auto max-w-xs">
                  <select
                    value={selectedDeviceId}
                    onChange={(e) => !started && setSelectedDeviceId(e.target.value)}
                    disabled={started}
                    className="bg-black/40 text-[10px] font-bold tracking-widest text-white/50 border border-white/10 rounded-full px-3 py-2 outline-none uppercase appearance-none hover:border-primary/50 disabled:opacity-50"
                  >
                    {devices.map((d, i) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Center Rep Counter */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 rounded-full border-4 border-white/5 scale-125"></div>
                <div className="bg-black/70 backdrop-blur-md w-36 h-36 rounded-full flex flex-col items-center justify-center border-2 border-primary/30">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-primary/60 uppercase mt-2">Reps</span>
                  <span className="font-headline text-6xl font-black text-white leading-none">
                    {started ? reps : '--'}
                  </span>
                  <span className="text-[10px] font-bold text-white/30 mb-2">
                    {started ? `${accuracy}% ACC` : '/ --'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom HUD */}
            <div className="flex flex-col items-center gap-3">

              {/* Form Cue */}
              <AnimatePresence>
                {formCue && started && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="bg-red-500/20 backdrop-blur-md border border-red-500/40 px-6 py-2 rounded-full flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-red-400 text-sm">warning</span>
                    <span className="font-headline text-xs font-bold text-red-300 tracking-tight">{formCue}</span>
                  </motion.div>
                )}
                {!formCue && started && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-primary/10 backdrop-blur-md border border-primary/20 px-6 py-2 rounded-full flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                    <span className="font-headline text-xs font-bold text-primary tracking-tight">GOOD FORM</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Buttons */}
              <div className="flex gap-4 pointer-events-auto">
                {!started ? (
                  <button
                    onClick={handleStart}
                    disabled={!cameraReady}
                    className="bg-primary text-black px-10 py-3 rounded-full font-headline font-black text-sm tracking-widest uppercase transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(179,255,0,0.4)]"
                  >
                    {cameraReady ? 'START SESSION' : 'LOADING...'}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleTogglePause}
                      className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-headline font-bold text-sm tracking-widest border border-white/15 uppercase transition-all active:scale-95"
                    >
                      {paused ? 'RESUME' : 'PAUSE'}
                    </button>
                    <button
                      onClick={handleEndWorkout}
                      disabled={saving}
                      className="bg-tertiary hover:opacity-80 text-white px-8 py-3 rounded-full font-headline font-bold text-sm tracking-widest transition-all active:scale-95 uppercase disabled:opacity-50"
                    >
                      {saving ? 'SAVING...' : 'END WORKOUT'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <BottomNav setView={setView} activeView="workout" />
    </div>
  )
}

const HudCard = ({ label, value, textAlign = 'left' }) => (
  <div className={`bg-black/50 backdrop-blur-md p-4 rounded-xl flex flex-col gap-1 border border-primary/20 ${textAlign === 'right' ? 'items-end' : 'items-start'}`}>
    <span className="text-[10px] font-bold tracking-[0.2em] text-white/30 uppercase">{label}</span>
    <span className="font-headline text-3xl font-bold text-primary leading-none">{value}</span>
  </div>
)

export default LiveTrainer
