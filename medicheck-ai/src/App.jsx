import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useApp } from './context/AppContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Analysis from './pages/Analysis'
import AILoading from './pages/AILoading'
import Toast from './components/Toast'

export default function App() {
  const { darkMode, toast } = useApp()

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="app-root">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/loading" element={<AILoading />} />
            <Route path="/analysis" element={<Analysis />} />
          </Routes>
        </AnimatePresence>
        {toast && <Toast message={toast} />}
      </div>
    </div>
  )
}
