import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { useI18n } from '../hooks/useI18n'
import '../styles/login.css'

const FEATURES = [
  { icon: '📊', text: 'Smart test analysis based on WHO & ICMR guidelines' },
  { icon: '🏥', text: 'Compare govt vs private hospital costs across India' },
  { icon: '🛡️', text: 'Insurance optimization & duplicate bill detection' },
]

export default function Login() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { t } = useI18n()
  const [isSignup, setIsSignup] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrors(er => ({ ...er, [e.target.name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.email || !form.email.includes('@'))
      errs.email = t('emailError')
    if (form.password.length < 6)
      errs.password = t('passwordError')
    if (isSignup && form.confirm !== form.password)
      errs.confirm = t('passwordMatch')
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    showToast('Welcome to MediCheck AI! 👋')
    navigate('/dashboard')
  }

  return (
    <motion.div
      className="login-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="login-container">
        {/* Left */}
        <motion.div
          className="login-left"
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="heart-pulse">❤️</div>
          <h1>MediCheck AI</h1>
          <p className="tagline">
            AI-powered healthcare assistant<br />for smarter medical decisions
          </p>
          <div className="feature-pills">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                className="feature-pill"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <span className="feature-pill-icon">{f.icon}</span>
                <span className="feature-pill-text">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right */}
        <motion.div
          className="login-right"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="login-header">
            <h2>{isSignup ? t('createAccount') : t('welcome')}</h2>
            <p>{isSignup ? 'Join MediCheck AI today' : t('signIn') + ' to your account'}</p>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>{t('email')}</label>
              <input
                type="email"
                name="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
              <div className="err-msg">{errors.email && `⚠ ${errors.email}`}</div>
            </div>

            <div className="form-group">
              <label>{t('password')}</label>
              <input
                type="password"
                name="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <div className="err-msg">{errors.password && `⚠ ${errors.password}`}</div>
            </div>

            {isSignup && (
              <motion.div
                className="form-group"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <label>{t('confirmPassword')}</label>
                <input
                  type="password"
                  name="confirm"
                  className={`form-input ${errors.confirm ? 'error' : ''}`}
                  placeholder="••••••••"
                  value={form.confirm}
                  onChange={handleChange}
                />
                <div className="err-msg">{errors.confirm && `⚠ ${errors.confirm}`}</div>
              </motion.div>
            )}

            <button type="submit" className="btn-login">
              {isSignup ? t('signUp') : t('signIn')}
            </button>
          </form>

          <div className="login-toggle">
            {isSignup ? t('haveAccount') : t('noAccount')}
            <button className="login-toggle-link" onClick={() => setIsSignup(s => !s)}>
              {isSignup ? t('signIn') : t('signUp')}
            </button>
          </div>

          <div className="login-disclaimer">
            ⚕️ <strong>Disclaimer:</strong> {t('disclaimer')}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
