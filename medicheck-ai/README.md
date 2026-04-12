# MediCheck AI 🏥

An AI-powered healthcare frontend built with **React + Vite + Framer Motion**.

## Features

- 🔐 Login / Signup with validation & animations
- 📋 4-step interactive wizard (Upload → Details → Symptoms → Review)
- 🤖 AI loading experience with animated messages
- 📊 Smart Test Analyzer (WHO & ICMR guidelines)
- 🧾 Hospital Bill Analyzer with duplicate detection
- 📈 Risk & Transparency Score (animated circular meter)
- 💰 Govt vs Private cost comparison (India-specific)
- 🛡️ Insurance optimizer (Star Health, Niva Bupa, HDFC ERGO)
- 🧒 "Explain Like I'm 10" expandable card
- 🌙 Dark mode with smooth transitions
- 🌐 Multi-language support (English / Tamil / Hindi)
- ✨ Framer Motion page transitions & micro-interactions

## Tech Stack

- **React 18** + **Vite 5**
- **React Router v6** — client-side routing
- **Framer Motion** — page transitions, animations
- **DM Sans + DM Serif Display** — Google Fonts

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open in browser
# http://localhost:5173
```

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── pages/
│   ├── Login.jsx          ← Split layout login/signup
│   ├── Dashboard.jsx      ← 4-step wizard
│   ├── AILoading.jsx      ← Animated AI loading screen
│   └── Analysis.jsx       ← Full results page
│
├── components/
│   ├── Navbar.jsx          ← Top navigation bar
│   ├── FileUpload.jsx      ← Drag & drop file uploader
│   ├── StepWizard.jsx      ← Step progress indicator
│   ├── RiskCard.jsx        ← Animated circular score
│   ├── CostComparison.jsx  ← Govt vs private bars
│   ├── ProgressBar.jsx     ← Reusable progress bar
│   └── Toast.jsx           ← Notification toasts
│
├── context/
│   └── AppContext.jsx      ← Global state (dark mode, lang, patient data)
│
├── hooks/
│   └── useI18n.js          ← i18n translation hook (EN/TA/HI)
│
└── styles/
    ├── global.css          ← CSS variables, base styles
    ├── login.css
    ├── dashboard.css
    ├── analysis.css
    └── components.css
```

## Connecting to a Backend (MERN)

To connect to a real Express/MongoDB backend:

1. Create an `.env` file:
```
VITE_API_URL=http://localhost:5000/api
```

2. Replace the mock data in `Analysis.jsx` with real API calls:
```js
const res = await fetch(`${import.meta.env.VITE_API_URL}/analyze`, {
  method: 'POST',
  body: formData,
})
const data = await res.json()
```

## Disclaimer

> MediCheck AI provides AI-assisted guidance only — **not a medical diagnosis**.  
> Always consult a qualified healthcare professional for medical advice.
