import { useState, useEffect, useMemo } from 'react'
import Header from './Header'
import BottomNav from './BottomNav'
import { motion } from 'framer-motion'
import { getWorkoutInfo } from '../utils/workout_descriptions'

const API = 'http://localhost:5000/api'

// SVG Pie chart helper function
const calculatePie = (data) => {
  let total = data.reduce((acc, curr) => acc + curr.value, 0);
  if (total === 0) return []
  let cumulativeValue = 0;
  return data.map((slice) => {
    const startAngle = (cumulativeValue / total) * 360;
    cumulativeValue += slice.value;
    const endAngle = (cumulativeValue / total) * 360;
    
    // Converting angles to Path coordinates
    const startRadians = (startAngle - 90) * Math.PI / 180;
    const endRadians = (endAngle - 90) * Math.PI / 180;
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    const x1 = 100 + 80 * Math.cos(startRadians);
    const y1 = 100 + 80 * Math.sin(startRadians);
    const x2 = 100 + 80 * Math.cos(endRadians);
    const y2 = 100 + 80 * Math.sin(endRadians);
    
    // SVG path string (M = move to center, L = line to edge, A = arc around, L = line back)
    const d = `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2} L 100 100`;
    
    return { ...slice, d, percent: Math.round((slice.value / total) * 100) };
  });
}

const Analytics = ({ setView }) => {
  const [latestSession, setLatestSession] = useState(null)
  const [history, setHistory] = useState([])
  const [hoveredSlice, setHoveredSlice] = useState(null)
  
  useEffect(() => {
    fetch(`${API}/history`)
      .then(res => res.json())
      .then(data => {
        if (data.history && data.history.length > 0) {
          setHistory(data.history)
          setLatestSession(data.history[0])
        }
      })
      .catch(err => console.error("Failed to load history", err))
  }, [])

  // Process history into distribution volumes
  const distribution = useMemo(() => {
    const counts = {};
    history.forEach(session => {
        const t = session.type.toUpperCase()
        counts[t] = (counts[t] || 0) + session.volume
    })
    
    const colors = ['#B3FF00', '#00EEFC', '#FF4444', '#B266FF']
    return Object.keys(counts).map((key, i) => ({
        name: key,
        value: counts[key],
        color: colors[i % colors.length]
    }))
  }, [history])

  const pieSlices = calculatePie(distribution)

  return (
    <div className="bg-background min-h-screen text-on-background font-body pb-32">
      <Header />

      <main className="pt-24 px-6 max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <section className="relative">
          <div className="absolute -top-12 -left-12 w-64 h-64 bg-primary/5 blur-[100px] rounded-full"></div>
          <div className="relative space-y-2">
            <span className="font-body text-[10px] tracking-[0.3em] text-white/30 uppercase font-bold">LAST SESSION</span>
            <h1 className={`font-headline text-5xl md:text-7xl font-black tracking-tighter leading-tight italic ${latestSession ? 'text-white' : 'text-white/20'}`}>
              {latestSession ? latestSession.type.toUpperCase() : 'NO DATA'}
            </h1>

            <div className="mt-8 p-6 bg-white/5 rounded-xl border-l-4 border-white/10 flex items-center justify-start gap-8 md:gap-12">
              {[
                { label: 'Accuracy Score', value: latestSession ? latestSession.accuracy : '--', unit: '/100', color: latestSession ? 'text-primary' : 'text-white/20' },
                { label: 'Duration', value: latestSession ? latestSession.duration : '--', unit: 'MIN', color: latestSession ? 'text-white' : 'text-white/20' },
                { label: 'Volume', value: latestSession ? latestSession.volume : '--', unit: 'REPS', color: latestSession ? 'text-white' : 'text-white/20' },
              ].map((stat, i) => (
                <div key={i} className={i > 0 ? 'border-l border-white/10 pl-6' : ''}>
                  <p className="font-body text-[10px] text-white/30 uppercase tracking-widest mb-1">{stat.label}</p>
                  <div className="flex items-baseline gap-1">
                    <span className={`font-headline text-5xl font-bold ${stat.color}`}>{stat.value}</span>
                    <span className="font-headline text-xl text-white/20">{stat.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Empty State vs Data State */}
        {history.length === 0 ? (
          <section className="bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-4 py-20">
            <span className="material-symbols-outlined text-6xl text-white/20">query_stats</span>
            <p className="font-body text-sm text-white/30 text-center max-w-xs">Complete a workout session to see your performance metrics and joint consistency data here.</p>
            <button
              onClick={() => setView('workout')}
              className="mt-2 bg-primary text-black text-xs font-bold tracking-widest px-8 py-3 rounded-full hover:bg-primary-dim transition-colors"
            >
              START A SESSION
            </button>
          </section>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {/* PIE CHART / DISTRIBUTION */}
            <section className="bg-white/5 rounded-2xl border border-white/5 p-8 relative overflow-hidden group">
              <div className="flex justify-between items-center mb-6 relative z-10">
                <h3 className="font-headline font-bold text-xl italic drop-shadow-md text-white">WORKOUT DISTRIBUTION</h3>
              </div>
              
              <div className="flex flex-col items-center justify-center h-64 mt-4 relative z-10">
                <svg viewBox="0 0 200 200" className="w-48 h-48 drop-shadow-2xl">
                    <circle cx="100" cy="100" r="80" fill="#111" />
                    {pieSlices.length === 1 ? (
                        <motion.circle
                            cx="100"
                            cy="100"
                            r="80"
                            fill={pieSlices[0].color}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.5 }}
                            onMouseEnter={() => setHoveredSlice(pieSlices[0].name)}
                            onMouseLeave={() => setHoveredSlice(null)}
                            style={{ cursor: 'pointer' }}
                            stroke="#050505"
                            strokeWidth="2"
                        />
                    ) : (
                        pieSlices.map((slice, i) => (
                            <motion.path 
                                key={i} 
                                d={slice.d} 
                                fill={slice.color}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                onMouseEnter={() => setHoveredSlice(slice.name)}
                                onMouseLeave={() => setHoveredSlice(null)}
                                style={{ 
                                    opacity: hoveredSlice && hoveredSlice !== slice.name ? 0.4 : 1, 
                                    cursor: 'pointer',
                                    transition: 'opacity 0.3s'
                                }}
                                stroke="#050505"
                                strokeWidth="2"
                            />
                        ))
                    )}
                    {/* Inner hole for donut style */}
                    <circle cx="100" cy="100" r="45" fill="#0A0A0A" /> 
                </svg>
                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-10">
                  <span className="font-headline font-black text-white text-xl">
                      {hoveredSlice ? `${pieSlices.find(s => s.name === hoveredSlice)?.percent}%` : '100%'}
                  </span>
                  <span className="text-[8px] tracking-[0.2em] font-bold text-white/40 uppercase">
                      {hoveredSlice ? hoveredSlice : 'TOTAL'}
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-6 justify-center">
                  {pieSlices.map((slice, i) => (
                      <div key={i} className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: slice.color }}></span>
                          <span className="text-xs font-bold text-white/50 tracking-widest">{slice.name}</span>
                      </div>
                  ))}
              </div>
            </section>

            {/* RECENT SESSIONS LIST */}
            <section className="bg-white/5 rounded-2xl border border-white/5 p-8 flex flex-col">
              <h3 className="font-headline font-bold text-xl italic drop-shadow-md text-white mb-6">RECENT FOCUS</h3>
              <div className="space-y-4 flex-grow overflow-y-auto max-h-72 pr-2 custom-scrollbar">
                  {history.slice(0, 4).map((session, i) => {
                      const info = getWorkoutInfo(session.type)
                      return (
                          <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-colors">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/20">
                                  <span className="material-symbols-outlined text-primary text-sm">fitness_center</span>
                              </div>
                              <div>
                                  <h4 className="font-headline font-bold text-sm tracking-widest text-white uppercase">{session.type}</h4>
                                  <p className="text-xs text-secondary mt-1 tracking-wider">{info.title}</p>
                                  <p className="text-[10px] text-white/40 mt-1 leading-relaxed line-clamp-2">{info.short}</p>
                                  
                                  <div className="flex items-center gap-4 mt-3">
                                      <span className="text-[10px] font-bold text-white/60">ACC: <span className={session.accuracy >= 80 ? 'text-primary' : 'text-red-400'}>{session.accuracy}%</span></span>
                                      <span className="text-[10px] font-bold text-white/60">REP VOL: <span className="text-white">{session.volume}</span></span>
                                  </div>
                              </div>
                          </div>
                      )
                  })}
              </div>
            </section>
          </div>
        )}
      </main>

      <BottomNav setView={setView} activeView="analytics" />
    </div>
  )
}

export default Analytics
