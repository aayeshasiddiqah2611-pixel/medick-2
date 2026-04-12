import React from 'react'
import { useApp } from '../context/AppContext'
import '../styles/dashboard.css'

const LANGS = [
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'hi', label: 'हिंदी' },
]

export default function Navbar({ actions }) {
  const { darkMode, toggleDark, lang, switchLang } = useApp()

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <div className="nav-logo-heart">❤</div>
        MediCheck <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>AI</span>
      </div>
      <div className="nav-actions">
        <select
          className="lang-select"
          value={lang}
          onChange={e => switchLang(e.target.value)}
        >
          {LANGS.map(l => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
        {actions}
        <button
          className={`dark-toggle-btn ${darkMode ? 'active' : ''}`}
          onClick={toggleDark}
          title="Toggle dark mode"
          aria-label="Toggle dark mode"
        >
          <span className="dark-toggle-thumb" />
        </button>
      </div>
    </nav>
  )
}
