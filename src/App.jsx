import React, { useState, useCallback } from 'react'
import Dashboard from './components/Dashboard'
import LiveTrainer from './components/LiveTrainer'
import Analytics from './components/Analytics'
import GymBuddy from './components/GymBuddy'
import Toast from './components/Toast'

function App() {
  const [view, setView] = useState('dashboard')
  const [toast, setToast] = useState(null)

  // Call this to show any top-right notification toast
  const showToast = useCallback((message) => {
    setToast({ message })
  }, [])

  const closeToast = useCallback(() => setToast(null), [])

  return (
    <>
      <Toast toast={toast} onClose={closeToast} />
      {view === 'dashboard' && <Dashboard setView={setView} />}
      {view === 'workout'   && <LiveTrainer setView={setView} showToast={showToast} />}
      {view === 'analytics' && <Analytics setView={setView} />}
      {view === 'buddy'     && <GymBuddy setView={setView} />}
    </>
  )
}

export default App
