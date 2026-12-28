import React from 'react'

const navItems = [
  { id: 'dashboard', label: 'DASHBOARD', icon: 'grid_view' },
  { id: 'workout',   label: 'WORKOUT',   icon: 'fitness_center' },
  { id: 'analytics', label: 'ANALYTICS', icon: 'query_stats' },
  { id: 'buddy',     label: 'BUDDY',     icon: 'smart_toy' },
]

const BottomNav = ({ setView, activeView }) => {
  return (
    <nav className="fixed bottom-0 w-full z-50 rounded-t-[2rem] bg-[#0e0e0e]/80 backdrop-blur-2xl shadow-[0_-8px_30px_rgb(204,255,0,0.05)] flex justify-around items-center h-24 px-4">
      {navItems.map(item => {
        const isActive = activeView === item.id
        return (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-full transition-all active:scale-90 duration-300 ${
              isActive ? 'text-[#CCFF00] bg-[#CCFF00]/10 scale-110' : 'text-white/40 hover:text-white'
            }`}
          >
            <span
              className="material-symbols-outlined mb-1"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="font-body font-bold text-[10px] tracking-widest uppercase">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default BottomNav
