import { useState } from 'react'
import Header from './Header'
import BottomNav from './BottomNav'
import { motion } from 'framer-motion'
import { Send, PlusCircle, Loader } from 'lucide-react'

const API = 'http://localhost:5000/api'

const GymBuddy = ({ setView }) => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = {
      text,
      isAi: false,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API}/buddy/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { text: data.reply, isAi: true }])
    } catch {
      setMessages(prev => [...prev, {
        text: "Could not connect to the AI backend. Make sure the Python server is running on port 5000.",
        isAi: true
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-background min-h-screen text-on-background font-body pb-32">
      <Header />

      <main className="pt-24 px-4 md:px-8 max-w-4xl mx-auto min-h-screen flex flex-col">
        {/* Chat Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="relative mb-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px]">
              <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
                <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
              </div>
            </div>
            <div className="absolute bottom-1 right-1 w-4 h-4 bg-primary rounded-full border-2 border-background animate-pulse"></div>
          </div>
          <h2 className="font-headline font-bold text-2xl tracking-tight text-white uppercase">WORK OUT BUDDY</h2>
          <p className="text-white/40 text-xs mt-1 max-w-xs">Your AI performance coach. Ask me anything about your workouts.</p>
        </div>

        {/* Chat History */}
        <div className="flex-grow overflow-y-auto pr-2 space-y-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <span className="material-symbols-outlined text-4xl text-white/20">chat_bubble</span>
              <p className="text-white/30 text-xs tracking-widest uppercase">No messages yet. Say hello!</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <Message key={i} text={msg.text} isAi={msg.isAi} time={msg.time} />
            ))
          )}
          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                <span className="material-symbols-outlined text-sm text-primary">smart_toy</span>
              </div>
              <div className="p-4 rounded-xl bg-primary/5 border-l-2 border-primary rounded-tl-none flex items-center gap-2">
                <Loader size={14} className="text-primary animate-spin" />
                <p className="text-xs text-white/40 uppercase tracking-widest">Thinking...</p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Replies */}
        <div className="mt-6 flex flex-wrap gap-2">
          {['How can I improve form?', "What's my next goal?", 'Log Nutrition'].map(tip => (
            <button
              key={tip}
              onClick={() => setInput(tip)}
              className="px-4 py-2 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:border-primary hover:text-primary transition-all duration-300"
            >
              {tip}
            </button>
          ))}
        </div>
      </main>

      {/* Input Dock */}
      <div className="fixed bottom-24 left-0 w-full px-4 z-50">
        <div className="max-w-4xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-full p-2 flex items-center gap-3 shadow-2xl">
          <button
            onClick={() => setMessages([])}
            title="New Chat"
            aria-label="New Chat"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-primary transition-colors"
          >
            <PlusCircle size={20} />
          </button>
          <input
            className="bg-transparent border-none flex-grow text-sm font-body tracking-wider focus:ring-0 text-white placeholder:text-white/20 uppercase outline-none"
            placeholder="ASK BUDDY..."
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-black active:scale-90 transition-transform shadow-[0_0_15px_rgba(204,255,0,0.3)] disabled:opacity-50"
          >
            <Send size={18} fill="black" />
          </button>
        </div>
      </div>

      <BottomNav setView={setView} activeView="buddy" />
    </div>
  )
}

const Message = ({ text, isAi, time }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className={`flex items-start gap-4 ${isAi ? 'max-w-[85%]' : 'flex-row-reverse max-w-[85%] ml-auto'}`}
  >
    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${isAi ? 'bg-white/5' : 'bg-primary'}`}>
      <span className={`material-symbols-outlined text-sm ${isAi ? 'text-primary' : 'text-black'}`}>
        {isAi ? 'smart_toy' : 'person'}
      </span>
    </div>
    <div className={`p-4 rounded-xl ${isAi ? 'bg-primary/5 border-l-2 border-primary rounded-tl-none' : 'bg-white/10 rounded-tr-none'}`}>
      <p className="text-sm leading-relaxed text-white">{text}</p>
      {time && <span className="block mt-1 text-[9px] text-right text-white/40 uppercase tracking-widest">{time}</span>}
    </div>
  </motion.div>
)

export default GymBuddy
