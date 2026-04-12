import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { useI18n } from '../hooks/useI18n'
import Navbar from '../components/Navbar'
import StepWizard from '../components/StepWizard'
import FileUpload from '../components/FileUpload'
import { uploadReport } from '../services/api'
import '../styles/dashboard.css'
import '../styles/components.css'

const SYMPTOMS = [
  'Fever', 'Fatigue', 'Cough', 'Headache',
  'Shortness of breath', 'Chest pain', 'Nausea',
  'Body ache', 'Sore throat', 'Loss of taste',
  'Joint pain', 'Dizziness', 'Vomiting', 'Chills',
  'Runny nose', 'Loss of appetite', 'Sweating',
]

const TOTAL_STEPS = 4

const slideVariants = {
  enter: dir => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: dir => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { patientData, setPatientData, showToast, backendConnected } = useApp()
  const { t } = useI18n()

  const [step, setStep] = useState(1)
  const [dir, setDir] = useState(1)
  const [files, setFiles] = useState([])
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('Male')
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [customSymptom, setCustomSymptom] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  function goTo(next) {
    setDir(next > step ? 1 : -1)
    setStep(next)
  }

  function toggleSymptom(s) {
    setSelectedSymptoms(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )
  }

  function addCustomSymptom() {
    const trimmed = customSymptom.trim()
    if (trimmed && !selectedSymptoms.includes(trimmed)) {
      setSelectedSymptoms(prev => [...prev, trimmed])
      setCustomSymptom('')
    }
  }

  function handleCustomSymptomKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addCustomSymptom()
    }
  }

  async function startAnalysis() {
    if (!backendConnected) {
      showToast('Backend not connected. Please check server.')
      return
    }

    if (files.length === 0) {
      showToast('Please upload at least one file')
      return
    }

    setIsAnalyzing(true)
    showToast('Uploading and analyzing... This may take a moment.')

    try {
      // Upload the first file for analysis
      const result = await uploadReport(files[0], {
        name,
        age,
        gender,
        symptoms: selectedSymptoms
      })

      if (result.success) {
        setPatientData({
          name, age, gender,
          symptoms: selectedSymptoms,
          files,
          analysisResult: result.data,
          isAnalyzing: false
        })
        showToast('Analysis complete!')
        navigate('/analysis')
      } else {
        throw new Error(result.message || 'Analysis failed')
      }
    } catch (error) {
      console.error('Analysis error:', error)
      showToast(error.message || 'Analysis failed. Please try again.')
      setIsAnalyzing(false)
    }
  }

  return (
    <motion.div
      className="dashboard-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Navbar />

      <div className="wizard-wrapper">
        <StepWizard current={step} total={TOTAL_STEPS} />

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            className="wizard-card"
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Step 1: Upload */}
            {step === 1 && (
              <>
                <h2 className="wizard-card-title">{t('uploadDocs')}</h2>
                <p className="wizard-card-sub">
                  Upload your prescription, test reports, and hospital bills for AI analysis
                </p>
                <FileUpload files={files} onFilesChange={setFiles} />
                <div className="wizard-nav">
                  <div />
                  <button className="btn-next" onClick={() => goTo(2)}>
                    {t('next')} →
                  </button>
                </div>
              </>
            )}

            {/* Step 2: Patient Details */}
            {step === 2 && (
              <>
                <h2 className="wizard-card-title">{t('patientInfo')}</h2>
                <p className="wizard-card-sub">Tell us a bit about the patient</p>
                <div className="form-grid">
                  <div className="form-group">
                    <label>{t('fullName')}</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Ramesh Kumar"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('age')}</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="e.g. 42"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      min={1}
                      max={120}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('gender')}</label>
                    <select
                      className="form-select"
                      value={gender}
                      onChange={e => setGender(e.target.value)}
                    >
                      <option value="Male">{t('male')}</option>
                      <option value="Female">{t('female')}</option>
                      <option value="Other">{t('other')}</option>
                    </select>
                  </div>
                </div>
                <div className="wizard-nav">
                  <button className="btn-back" onClick={() => goTo(1)}>← {t('back')}</button>
                  <button className="btn-next" onClick={() => goTo(3)}>{t('next')} →</button>
                </div>
              </>
            )}

            {/* Step 3: Symptoms */}
            {step === 3 && (
              <>
                <h2 className="wizard-card-title">{t('selectSymptoms')}</h2>
                <p className="wizard-card-sub">
                  Select all symptoms you are currently experiencing, or add your own
                </p>
                
                {/* Custom Symptom Input */}
                <div className="custom-symptom-input" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Type a custom symptom (e.g., 'Itchy skin')..."
                      value={customSymptom}
                      onChange={e => setCustomSymptom(e.target.value)}
                      onKeyDown={handleCustomSymptomKeyDown}
                      style={{ flex: 1 }}
                    />
                    <button 
                      className="btn-add-symptom" 
                      onClick={addCustomSymptom}
                      disabled={!customSymptom.trim()}
                    >
                      + Add
                    </button>
                  </div>
                </div>

                <div className="chip-grid">
                  {SYMPTOMS.map(s => (
                    <motion.button
                      key={s}
                      className={`symptom-chip ${selectedSymptoms.includes(s) ? 'selected' : ''}`}
                      onClick={() => toggleSymptom(s)}
                      whileTap={{ scale: 0.95 }}
                    >
                      {selectedSymptoms.includes(s) ? '✓ ' : ''}{s}
                    </motion.button>
                  ))}
                </div>

                {/* Custom Symptoms Display */}
                {selectedSymptoms.some(s => !SYMPTOMS.includes(s)) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: 16 }}
                  >
                    <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                      Your custom symptoms:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {selectedSymptoms.filter(s => !SYMPTOMS.includes(s)).map(s => (
                        <span 
                          key={s} 
                          className="symptom-chip selected"
                          style={{ cursor: 'pointer' }}
                          onClick={() => toggleSymptom(s)}
                          title="Click to remove"
                        >
                          ✓ {s} ✕
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {selectedSymptoms.length > 0 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 12 }}
                  >
                    {selectedSymptoms.length} symptom{selectedSymptoms.length > 1 ? 's' : ''} selected
                  </motion.p>
                )}
                <div className="wizard-nav">
                  <button className="btn-back" onClick={() => goTo(2)}>← {t('back')}</button>
                  <button className="btn-next" onClick={() => goTo(4)}>{t('next')} →</button>
                </div>
              </>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <>
                <h2 className="wizard-card-title">{t('reviewAnalyze')}</h2>
                <p className="wizard-card-sub">
                  Confirm your details before running the AI analysis
                </p>
                <div className="review-table">
                  {[
                    { label: t('patient'), value: `${name || '—'}, ${age ? age + ' yrs' : '—'}` },
                    { label: t('gender'), value: gender },
                    { label: t('files'), value: files.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'None uploaded' },
                    { label: t('symptoms'), value: selectedSymptoms.length ? selectedSymptoms.slice(0, 4).join(', ') + (selectedSymptoms.length > 4 ? ` +${selectedSymptoms.length - 4} more` : '') : 'None selected' },
                  ].map((row, i) => (
                    <div className="review-row" key={i}>
                      <span className="review-row-label">{row.label}</span>
                      <span className="review-row-value">{row.value}</span>
                    </div>
                  ))}
                </div>

                <motion.button
                  className="analyze-btn"
                  onClick={startAnalysis}
                  whileHover={{ scale: isAnalyzing ? 1 : 1.01 }}
                  whileTap={{ scale: isAnalyzing ? 1 : 0.99 }}
                  disabled={isAnalyzing || !backendConnected}
                  style={{ 
                    opacity: isAnalyzing || !backendConnected ? 0.7 : 1,
                    cursor: isAnalyzing || !backendConnected ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isAnalyzing ? '⏳ Analyzing...' : `🔍 ${t('analyzeNow')}`}
                </motion.button>
                
                {!backendConnected && (
                  <p style={{ color: 'var(--risk-r)', fontSize: 12, marginTop: 8, textAlign: 'center' }}>
                    ⚠️ Backend not connected. Please ensure the server is running on port 5001.
                  </p>
                )}

                <div className="wizard-nav" style={{ paddingTop: 12, marginTop: 0, borderTop: 'none' }}>
                  <button className="btn-back" onClick={() => goTo(3)}>← {t('back')}</button>
                  <div />
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
