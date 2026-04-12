import React from 'react'

export default function ProgressBar({ value, color = 'var(--blue)', height = 5, delay = 0 }) {
  return (
    <div
      style={{
        height,
        background: 'var(--bg-2)',
        borderRadius: height,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${value}%`,
          background: color,
          borderRadius: height,
          animation: `barFill 0.9s ease forwards`,
          animationDelay: `${delay}s`,
        }}
      />
    </div>
  )
}
