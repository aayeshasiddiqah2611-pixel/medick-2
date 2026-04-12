import React, { useEffect, useRef } from 'react'

const RADIUS = 44
const CIRC = 2 * Math.PI * RADIUS

function getColor(score) {
  if (score >= 75) return '#27AE60'
  if (score >= 50) return '#D69E2E'
  return '#E53E3E'
}

export default function RiskCard({ score = 74, breakdown = [] }) {
  const arcRef = useRef(null)

  useEffect(() => {
    const arc = arcRef.current
    if (!arc) return
    const timer = setTimeout(() => {
      arc.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.4, 0, 0.2, 1)'
      arc.style.strokeDashoffset = CIRC * (1 - score / 100)
    }, 200)
    return () => clearTimeout(timer)
  }, [score])

  const color = getColor(score)

  return (
    <div className="risk-card-inner">
      <div className="risk-circle-wrap">
        <svg viewBox="0 0 110 110" width="120" height="120">
          <circle cx="55" cy="55" r={RADIUS} fill="none" stroke="var(--bg-2)" strokeWidth="10" />
          <circle
            ref={arcRef}
            cx="55" cy="55" r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC}
          />
        </svg>
        <div className="risk-score-label">
          <div className="risk-score-num" style={{ color }}>{score}</div>
          <div className="risk-score-denom">/100</div>
        </div>
      </div>

      <div className="risk-bars">
        {breakdown.map((item, i) => (
          <div className="risk-bar-row" key={i}>
            <div className="risk-bar-header">
              <span>{item.label}</span>
              <span>{item.value}%</span>
            </div>
            <div className="mini-bar-wrap">
              <div
                className="mini-bar-fill"
                style={{
                  width: `${item.value}%`,
                  background: item.color || 'var(--blue)',
                  animationDelay: `${i * 0.15}s`
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
