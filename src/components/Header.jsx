import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const API = 'http://localhost:5000/api'

const Header = () => {
  const [showDropdown, setShowDropdown] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [hasUnread, setHasUnread] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    // Fetch real sessions and convert to notifications
    fetch(`${API}/sessions`)
      .then(res => res.json())
      .then(data => {
        if (data.sessions && data.sessions.length > 0) {
          const notifs = data.sessions.map((s, index) => {
            const isHighAcc = (s.accuracy || 85) >= 90;
            return {
              id: s.id,
              date: s.date,
              type: s.type,
              message: isHighAcc 
                ? `🏆 Congratulations! You nailed your ${s.type} session with ${s.accuracy || 85}% accuracy.`
                : `💪 Good effort on ${s.type}! Focus on form to push past ${s.accuracy || 85}% next time.`,
              isNew: index === 0 // Mark the most recent session as new
            }
          });
          setNotifications(notifs);
          if (notifs.length > 0) setHasUnread(true);
        }
      })
      .catch(err => console.error("Failed to load notifications", err))
      
    // Handle click outside to close the dropdown
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown)
    if (!showDropdown) setHasUnread(false) // clear unread badge when opened
  }

  return (
    <header className="fixed top-0 w-full z-50 bg-[#0e0e0e]/60 backdrop-blur-xl flex justify-between items-center px-6 h-16">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full overflow-hidden border border-primary-dim/20">
          <img 
            alt="User Profile" 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAaQ-rkwTocNJzVYNdhotoNCdg4ZsBCN2H2F-DWKcxW9a_KV3ZeJJIK_OD09Gj743OxddsoGv3Vp0CLRYdVy7q2IC24RQlwg_mkURIh3yDEwpjLleiHqEz9V86HpjhIfyZw8v5aZ142QpOIGi1cZNgJboEF4ZLz-TzXpEf-UyB_4ftoE6TMvwtvMncDM4rBhgpWEeP3s4qJen_nabDF3U1WZxYvATYWTuEa239i9Ysga5l8wbkKZ3NnmWiCVD1EFh4-Aujyp9riNJyU"
          />
        </div>
        <h1 className="text-xl font-black italic tracking-tighter text-[#CCFF00] font-headline">WORK OUT AI</h1>
      </div>
      <div className="flex items-center gap-4 relative" ref={dropdownRef}>
        <button 
          onClick={toggleDropdown}
          className="text-white/60 hover:text-[#CCFF00] transition-colors duration-200 relative"
        >
          <span className="material-symbols-outlined">notifications</span>
          {hasUnread && (
            <span className="absolute top-0 right-0 w-2 h-2 bg-[#CCFF00] rounded-full shadow-[0_0_8px_#CCFF00]"></span>
          )}
        </button>
        
        {/* Notification Dropdown using Framer Motion for smooth UI */}
        <AnimatePresence>
          {showDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-12 right-0 w-80 max-h-96 overflow-y-auto bg-[#0e0e0e]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 p-4 scrollbar-hide"
            >
              <h3 className="text-white font-headline font-black italic mb-4 flex justify-between items-center text-lg tracking-tight">
                NOTIFICATIONS
                <span className="text-[10px] font-body bg-white/10 px-2 py-1 rounded-full text-white/50 uppercase tracking-widest not-italic">Recent</span>
              </h3>
              
              <div className="space-y-3">
                {notifications.length === 0 ? (
                  <p className="text-white/40 text-xs font-body tracking-wider text-center py-6 uppercase">No recent history.</p>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 rounded-xl border ${notif.isNew ? 'border-[#CCFF00]/30 bg-[#CCFF00]/5' : 'border-white/5 bg-white/5'} transition-all`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[9px] text-[#CCFF00] uppercase font-bold tracking-widest">{notif.type}</span>
                        {/* Make sure the date renders clearly */}
                        <span className="text-[9px] text-white/30 tracking-widest font-bold">
                          {(() => {
                            if (!notif.date) return '';
                            const d = new Date(notif.date.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$3-$2-$1'));
                            return isNaN(d) ? notif.date : notif.date; 
                          })()}
                        </span>
                      </div>
                      <p className="text-white/80 text-xs leading-relaxed font-body">
                        {notif.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Header
