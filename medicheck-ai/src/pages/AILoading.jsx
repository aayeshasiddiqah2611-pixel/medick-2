import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { uploadReport } from '../services/api'
import '../styles/components.css'

const AI_MESSAGES = [
  { text: 'Analyzing your documents...', icon: '📄' },
  { text: 'Checking WHO & ICMR guidelines...', icon: '🏥' },
  { text: 'Scanning prescription details...', icon: '💊' },
  { text: 'Comparing hospital costs...', icon: '💰' },
  { text: 'Detecting duplicate charges...', icon: '🔍' },
  { text: 'Computing risk & transparency score...', icon: '📊' },
  { text: 'Optimizing insurance coverage...', icon: '🛡️' },
  { text: 'Generating your personalized report...', icon: '✨' },
]

const TOTAL_DURATION = 7500
const MSG_INTERVAL = TOTAL_DURATION / AI_MESSAGES.length

export default function AILoading() {
  const navigate = useNavigate()
  const [msgIndex, setMsgIndex] = useState(0)
  const [progress, setProgress] = useState(0)

  const { patientData, setPatientData, showToast } = useApp()

  useEffect(() => {
    let active = true

    const doAnalysis = async () => {
      try {
        if (!patientData.files || patientData.files.length === 0) {
          throw new Error('No files provided')
        }

        const result = await uploadReport(patientData.files[0], {
          name: patientData.name,
          age: patientData.age,
          gender: patientData.gender,
          symptoms: patientData.symptoms
        })

        if (!active) return

        if (result.success) {
          setPatientData(prev => ({
            ...prev,
            analysisResult: result.data,
            isAnalyzing: false
          }))
          showToast('Analysis complete!')
          // Provide a small delay for smooth transition if it was too fast
          setTimeout(() => navigate('/analysis'), 500)
        } else {
          throw new Error(result.message || 'Analysis failed')
        }
      } catch (err) {
        if (!active) return
        console.error('Analysis error:', err)
        showToast(err.message || 'Analysis failed. Please try again.')
        setPatientData(prev => ({ ...prev, isAnalyzing: false }))
        navigate('/dashboard')
      }
    }

    doAnalysis()

    const msgTimer = setInterval(() => {
      setMsgIndex(i => {
        if (i >= AI_MESSAGES.length - 1) return i
        return i + 1
      })
    }, MSG_INTERVAL)

    const progTimer = setInterval(() => {
      setProgress(p => {
        // Slow down progress so it doesn't hit 100 before real data comes back, but slowly creeps up
        const next = p + (100 / (TOTAL_DURATION / 60))
        return next >= 95 ? 95 : next // cap at 95% until done
      })
    }, 60)

    return () => {
      active = false
      clearInterval(msgTimer)
      clearInterval(progTimer)
    }
  }, [navigate, patientData, setPatientData, showToast])

  const current = AI_MESSAGES[msgIndex]

  return (
    <motion.div
      className="loading-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Orb */}
      <motion.div
        className="ai-orb"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        🧬
      </motion.div>

      {/* Message */}
      <AnimatePresence mode="wait">
        <motion.div
          key={msgIndex}
          className="ai-loading-msg"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {current.icon} {current.text}
        </motion.div>
      </AnimatePresence>

      {/* Dots */}
      <div className="loading-dots">
        <div className="loading-dot" />
        <div className="loading-dot" />
        <div className="loading-dot" />
      </div>

      {/* Progress bar */}
      <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ height: 4, background: 'var(--card-border)', borderRadius: 4, overflow: 'hidden' }}>
          <motion.div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, var(--blue), #7C3AED)',
              borderRadius: 4,
              width: `${Math.round(progress)}%`,
            }}
            transition={{ duration: 0.1 }}
          />
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center' }}>
          {Math.round(progress)}% complete
        </div>
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        {AI_MESSAGES.map((_, i) => (
          <motion.div
            key={i}
            style={{
              width: i === msgIndex ? 20 : 6,
              height: 6,
              borderRadius: 3,
              background: i <= msgIndex ? 'var(--blue)' : 'var(--card-border)',
              transition: 'all 0.3s',
            }}
          />
        ))}
      </div>

      <p className="loading-sub">Powered by WHO &amp; ICMR guidelines · Not a medical diagnosis</p>
    </motion.div>
  )
}
