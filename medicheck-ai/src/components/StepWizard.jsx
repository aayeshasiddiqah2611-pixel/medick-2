import React from 'react'
import { useI18n } from '../hooks/useI18n'

export default function StepWizard({ current, total }) {
  const { t } = useI18n()
  const labels = [t('upload'), t('details'), t('symptoms'), t('review')]

  return (
    <div className="steps-progress">
      {Array.from({ length: total }, (_, i) => {
        const num = i + 1
        const done = num < current
        const active = num === current
        return (
          <React.Fragment key={num}>
            <div className="step-item">
              <div className={`step-circle ${done ? 'done' : active ? 'active' : ''}`}>
                {done ? '✓' : num}
              </div>
              <div className={`step-label ${done ? 'done' : active ? 'active' : ''}`}>
                {labels[i]}
              </div>
            </div>
            {num < total && (
              <div className={`step-connector ${done ? 'done' : ''}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
