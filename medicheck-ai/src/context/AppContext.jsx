import React, { createContext, useContext, useState, useEffect } from 'react'
import { checkBackendHealth } from '../services/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('medi-dark') === 'true' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches
  )
  const [lang, setLang] = useState(localStorage.getItem('medi-lang') || 'en')
  const [toast, setToast] = useState(null)
  const [patientData, setPatientData] = useState({
    name: '', age: '', gender: 'Male',
    symptoms: [], files: [],
    analysisResult: null,
    isAnalyzing: false
  })
  const [backendConnected, setBackendConnected] = useState(false)
  const [reports, setReports] = useState([])

  // Check backend health on mount
  useEffect(() => {
    checkBackendConnection()
    const interval = setInterval(checkBackendConnection, 30000) // Check every 30s
    return () => clearInterval(interval)
  }, [])

  const checkBackendConnection = async () => {
    const isHealthy = await checkBackendHealth()
    setBackendConnected(isHealthy)
  }

  useEffect(() => {
    localStorage.setItem('medi-dark', darkMode)
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('medi-lang', lang)
  }, [lang])

  function showToast(msg, duration = 3000) {
    setToast(msg)
    setTimeout(() => setToast(null), duration)
  }

  function toggleDark() { setDarkMode(d => !d) }
  function switchLang(l) { setLang(l) }

  return (
    <AppContext.Provider value={{
      darkMode, toggleDark,
      lang, switchLang,
      toast, showToast,
      patientData, setPatientData,
      backendConnected,
      reports, setReports
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
