import { useState, useEffect } from 'react'
import Header from './Header'
import BottomNav from './BottomNav'
import { Play } from 'lucide-react'
import { motion } from 'framer-motion'

const API = 'http://localhost:5000/api'

const Dashboard = ({ setView }) => {
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    fetch(`${API}/history`)
      .then(res => res.json())
      .then(data => setSessions(data.history || []))
      .catch(err => console.error("Failed to load sessions", err))
  }, [])

  return (
    <div className="bg-background min-h-screen text-on-background font-body pb-32">
      <Header />

      <main className="pt-24 px-6 max-w-5xl mx-auto space-y-12">
        {/* Hero Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <p className="font-body text-xs tracking-[0.2em] text-secondary uppercase font-bold">Performance Overview</p>
            <h2 className="text-4xl md:text-6xl font-black font-headline tracking-tight leading-none">
              Welcome <br /><span className="text-primary-dim">Back.</span>
            </h2>
            <p className="text-white/40 max-w-md text-sm">
              {sessions.length > 0
                ? "Your kinetic alignment is improving. Precision is becoming permanent."
                : "No sessions recorded yet. Start your first session to track your performance."}
            </p>
            <div className="pt-4">
              <button
                onClick={() => setView('workout')}
                className="bg-primary hover:bg-primary-dim text-black px-8 py-4 rounded-full font-headline font-bold tracking-tight shadow-[0_0_20px_rgba(204,255,0,0.2)] hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
              >
                START NEW SESSION
                <Play size={18} fill="black" />
              </button>
            </div>
          </motion.div>

          {/* Accuracy Ring */}
          <div className="relative flex justify-center items-center py-10">
            <div className="absolute inset-0 bg-primary/5 blur-[100px] rounded-full"></div>
            <div className="relative w-64 h-64 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle className="text-white/10" cx="128" cy="128" fill="transparent" r="110" stroke="currentColor" strokeWidth="4" />
                <motion.circle
                  className={sessions.length > 0 ? "text-primary" : "text-white/5"}
                  initial={{ strokeDashoffset: 691 }}
                  animate={{ strokeDashoffset: sessions.length > 0 ? (691 - (691 * (sessions[0].accuracy ?? 0)) / 100) : 691 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  cx="128" cy="128" fill="transparent" r="110" stroke="currentColor" strokeDasharray="691" strokeLinecap="round" strokeWidth="12"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className={`text-5xl font-black font-headline tracking-tighter ${sessions.length > 0 ? 'text-white' : 'text-white/20'}`}>
                  {sessions.length > 0 ? (sessions[0].accuracy ?? '--') : '--'}
                </span>
                <span className={`font-body text-[10px] tracking-widest uppercase font-bold ${sessions.length > 0 ? 'text-white/40' : 'text-white/20'}`}>ACCURACY SCORE</span>
              </div>
            </div>
          </div>
        </section>

        {/* Trajectory Chart */}
        <section className="space-y-6">
          <h3 className="text-2xl font-black font-headline italic tracking-tight">WORK OUT TRAJECTORY</h3>

          {sessions.length === 0 ? (
            <div className="h-48 w-full bg-white/5 rounded-xl relative overflow-hidden border border-white/5 flex flex-col items-center justify-center gap-3">
              <span className="material-symbols-outlined text-4xl text-white/20">show_chart</span>
              <p className="font-body text-xs text-white/30 tracking-widest uppercase">No session data yet</p>
            </div>
          ) : (
            <div className="h-[250px] w-full bg-white/5 rounded-xl relative overflow-hidden pt-6 px-12 pb-16 group">
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
              <div className="relative h-full w-full flex items-end">
                
                {/* Y-Axis Labels */}
                {[100, 80, 60, 40, 20, 0].map(val => {
                  const ySvg = 150 - (val * 1.2);
                  const topPercent = (ySvg / 150) * 100;
                  return (
                    <div key={val} className="absolute -left-8 w-full border-t border-white/5 pointer-events-none flex items-center" style={{ top: `${topPercent}%` }}>
                      <span className="absolute -left-4 text-white/40 text-[9px] font-bold font-headline -translate-y-1/2">
                        {val}%
                      </span>
                    </div>
                  );
                })}

                <svg className="w-full h-full relative z-10" overflow="visible" preserveAspectRatio="none" viewBox="0 0 700 150">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00eefc" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#00eefc" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {(() => {
                    const data = [...sessions].reverse().slice(-7)
                    if (data.length === 0) return null

                    const getY = (acc) => 150 - (acc * 1.2) // Scaling 100% to fit 150 height

                    if (data.length === 1) {
                      return (
                        <motion.circle
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          cx={350}
                          cy={getY(data[0].accuracy ?? 0)}
                          r="6"
                          fill="#00eefc"
                          className="drop-shadow-[0_0_8px_#00eefc]"
                        />
                      )
                    }

                    const stepX = 700 / (data.length - 1)

                    let path = `M 0 ${getY(data[0].accuracy ?? 0)}`
                    let area = `M 0 150 L 0 ${getY(data[0].accuracy ?? 0)}`

                    data.forEach((s, i) => {
                      if (i === 0) return
                      const x = i * stepX
                      const y = getY(s.accuracy ?? 0)
                      path += ` L ${x} ${y}`
                      area += ` L ${x} ${y}`
                    })

                    area += ` L 700 150 Z`

                    return (
                      <>
                        <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2 }} d={path} fill="none" stroke="#00eefc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                        <motion.path initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }} d={area} fill="url(#chartGradient)" />
                        {data.map((s, i) => (
                          <motion.circle key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }} cx={i * stepX} cy={getY(s.accuracy ?? 0)} r="5" fill="#00eefc" className="drop-shadow-[0_0_8px_#00eefc]" />
                        ))}
                      </>
                    )
                  })()}
                </svg>
                <div className="absolute -bottom-12 left-0 w-full flex justify-between">
                  {sessions.length > 0 ? (
                    (() => {
                      const recent = [...sessions].reverse().slice(-7)
                      return recent.map((s, i) => {
                        // Helper to parse date string back to dd/mm/yyyy
                        let day = '', month = '', year = new Date().getFullYear();
                        if (s.date && s.date.toLowerCase() !== 'today') {
                          const parts = s.date.split('/');
                          day = parts[0]?.padStart(2, '0') || '01';
                          month = parts[1]?.padStart(2, '0') || '01';
                          if (parts.length > 2) year = parts[2];
                        } else {
                          const d = new Date();
                          day = String(d.getDate()).padStart(2, '0');
                          month = String(d.getMonth() + 1).padStart(2, '0');
                        }
                        const label = `${day}/${month}/${year}`;

                        // For extreme left and right labels, adjust alignment so it doesn't get clipped.
                        const alignment = recent.length === 1
                          ? 'items-center'
                          : i === 0
                            ? 'items-start'
                            : i === recent.length - 1
                              ? 'items-end'
                              : 'items-center';
                        const itemWidth = recent.length === 1 ? '100%' : `${100 / (recent.length - 1)}%`;

                        return (
                          <div key={i} className={`flex flex-col ${alignment}`} style={{ width: itemWidth }}>
                            <div className="w-[1px] h-3 bg-white/20 mb-2"></div>
                            <span className="font-headline font-bold text-xs text-white tracking-widest uppercase">{label}</span>
                          </div>
                        )
                      })
                    })()
                  ) : (
                    ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
                      <div key={day} className="flex flex-col items-center">
                        <div className="w-[1px] h-3 bg-white/20 mb-2"></div>
                        <span className="font-headline font-bold text-xs text-white tracking-widest">{day}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Recent Sessions */}
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-black font-headline italic tracking-tight uppercase">RECENT SESSIONS</h3>
            {sessions.length > 0 && (
              <button
                onClick={() => setView('analytics')}
                className="text-primary font-body text-xs tracking-widest border-b border-primary/30 pb-1 hover:opacity-80 transition-opacity"
              >
                VIEW ALL HISTORY
              </button>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-4 py-16">
              <span className="material-symbols-outlined text-5xl text-white/20">fitness_center</span>
              <p className="font-body text-sm text-white/30">No sessions recorded yet</p>
              <button
                onClick={() => setView('workout')}
                className="mt-2 border border-primary/40 text-primary text-xs font-bold tracking-widest px-6 py-2 rounded-full hover:bg-primary/10 transition-colors"
              >
                START FIRST SESSION
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sessions.slice(0, 5).map((s, i) => (
                <SessionCard
                  key={s.id}
                  title={s.type}
                  date={s.date}
                  reps={s.volume || 0}
                  sets={1}
                  accuracy={s.accuracy ?? 0}
                  icon="fitness_center"
                  color={i === 0 ? "text-primary" : "text-white"}
                  barColor={i === 0 ? "bg-primary" : "bg-white"}
                />
              ))}
            </div>
          )}
        </section>

        {/* AI Buddy Insight */}
        <section className="bg-white/5 rounded-3xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-secondary/5 rounded-full blur-[80px]"></div>
          <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border border-white/10 shrink-0">
              <span className="material-symbols-outlined text-5xl text-white/30">smart_toy</span>
            </div>
            <div className="space-y-2">
              <span className="font-body text-[10px] text-secondary tracking-widest font-black uppercase">BUDDY INSIGHT</span>
              {sessions.length === 0 ? (
                <>
                  <h4 className="text-xl font-headline font-bold text-white/60">No insights yet</h4>
                  <p className="text-white/30 leading-relaxed text-sm">Complete a session to get personalised form corrections and performance insights from your AI coach.</p>
                </>
              ) : (
                <>
                  <h4 className="text-2xl font-headline font-bold">
                    {(sessions[0].accuracy ?? 0) >= 90 ? "Excellent Form Detected" : "Form Focus Required"}
                  </h4>
                  <p className="text-white/60 leading-relaxed">
                    {(sessions[0].accuracy ?? 0) >= 90
                      ? `During your last ${sessions[0].type} session, your kinetic alignment was exceptional. Keep maintaining this precision!`
                      : `During your last ${sessions[0].type} session, your form accuracy was ${(sessions[0].accuracy ?? 0)}%. For your next session, prioritize strict form over speed.`}
                  </p>
                </>
              )}
            </div>
            <button
              onClick={() => setView('buddy')}
              className="shrink-0 border border-white/10 text-white/40 px-6 py-3 rounded-full font-body text-xs tracking-widest font-bold hover:bg-white/5 transition-colors"
            >
              OPEN BUDDY
            </button>
          </div>
        </section>
      </main>

      <BottomNav setView={setView} activeView="dashboard" />
    </div>
  )
}

const SessionCard = ({ title, date, reps, sets, accuracy, icon, color = "text-primary", barColor = "bg-primary" }) => (
  <div className="bg-white/5 rounded-xl p-5 border border-white/5 hover:border-primary/20 transition-colors group">
    <div className="flex justify-between items-start mb-6">
      <div className="p-2 bg-secondary/10 rounded-lg">
        <span className="material-symbols-outlined text-secondary">{icon}</span>
      </div>
      <span className="font-body text-[10px] text-white/40 font-bold">{date}</span>
    </div>
    <h4 className="font-headline font-bold text-lg text-white mb-1">{title}</h4>
    <div className="flex items-end gap-2 mb-4">
      <span className={`text-2xl font-black font-headline ${color}`}>{reps}</span>
      <span className="font-body text-[10px] text-white/40 pb-1 uppercase tracking-tighter">REPS × {sets} SETS</span>
    </div>
    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${accuracy}%` }} className={`${barColor} h-full`}></motion.div>
    </div>
    <p className={`mt-2 font-body text-[9px] ${color} tracking-widest uppercase`}>{accuracy}% FORM ACCURACY</p>
  </div>
)

export default Dashboard

