import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, X } from 'lucide-react'

/**
 * Toast notification bar — renders fixed top-right corner.
 * Props:
 *   toast: { message, type } | null
 *   onClose: () => void
 */
const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  return (
    <div className="fixed top-5 right-5 z-[9999] pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="pointer-events-auto flex items-start gap-4 bg-[#111] border border-primary/30 shadow-[0_0_30px_rgba(204,255,0,0.15)] rounded-2xl px-5 py-4 max-w-sm"
          >
            {/* Icon */}
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle size={20} className="text-primary" />
            </div>

            {/* Text */}
            <div className="flex-1 space-y-0.5">
              <p className="font-headline font-bold text-sm text-white tracking-tight uppercase">
                Workout Complete 🎉
              </p>
              <p className="text-white/60 text-xs leading-relaxed font-body">
                {toast.message}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="text-white/30 hover:text-white transition-colors mt-0.5"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Toast
