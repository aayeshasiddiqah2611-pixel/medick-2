import React from 'react'

const MAX_WIDTH = 180

export default function CostComparison({ items }) {
  const maxVal = Math.max(...items.flatMap(i => [i.govt, i.private]))

  return (
    <div>
      {items.map((item, i) => {
        const saving = item.private - item.govt
        const gw = Math.round((item.govt / maxVal) * MAX_WIDTH)
        const pw = Math.round((item.private / maxVal) * MAX_WIDTH)

        return (
          <div className="cost-item" key={i}>
            <div className="cost-item-header">
              <span className="cost-item-name">{item.name}</span>
              <span className="savings-badge">Save ₹{saving.toLocaleString('en-IN')}</span>
            </div>
            <div className="comp-bar-row">
              <span className="comp-bar-label">Govt</span>
              <div className="comp-bar" style={{ width: gw, background: '#27AE60' }}>
                <span>₹{item.govt.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="comp-bar-row">
              <span className="comp-bar-label">Private</span>
              <div className="comp-bar" style={{ width: pw, background: '#2F80ED' }}>
                <span>₹{item.private.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
