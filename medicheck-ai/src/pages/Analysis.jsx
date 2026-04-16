import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { useI18n } from '../hooks/useI18n'
import Navbar from '../components/Navbar'
import RiskCard from '../components/RiskCard'
import CostComparison from '../components/CostComparison'
import '../styles/analysis.css'
import '../styles/components.css'

/* ── Section fade-in ── */
function FadeCard({ children, delay = 0, className = 'section-card' }) {
  return (
    <motion.div
      className={className}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ── Bill row with expand ── */
function BillRow({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="bill-row" onClick={() => setOpen(o => !o)}>
      <div className="bill-row-header">
        <span className="bill-name">{item.name}</span>
        <span className="bill-amount">{item.amount}</span>
        <span className={`bill-flag ${item.status === 'ok' ? 'flag-ok' : 'flag-dup'}`}>
          {item.status === 'ok' ? 'OK' : 'Duplicate'}
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-3)', marginLeft: 4 }}>{open ? '▲' : '▼'}</span>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="bill-detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {item.detail}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── ELI10 card ── */
function Eli10Card({ explanation }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="eli10-card" onClick={() => setOpen(o => !o)}>
      <div className="eli10-header">
        <div className="eli10-title">
          <span>🧒</span> Explain Like I'm 10
        </div>
        <span className={`eli10-arrow ${open ? 'open' : ''}`}>▼</span>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="eli10-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {explanation.split('\n\n').map((paragraph, i) => (
              <React.Fragment key={i}>
                {paragraph}
                {i < explanation.split('\n\n').length - 1 && <><br /><br /></>}
              </React.Fragment>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Main Analysis Page ── */
export default function Analysis() {
  const navigate = useNavigate()
  const { patientData, showToast } = useApp()
  const { t } = useI18n()

  // Get analysis result from backend
  const analysisResult = patientData.analysisResult

  // If no analysis result, redirect to dashboard
  if (!analysisResult) {
    return (
      <div className="analysis-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <h2>No Analysis Data</h2>
          <p>Please upload a medical report first.</p>
          <button className="btn-login" onClick={() => navigate('/dashboard')} style={{ marginTop: 20 }}>
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  // Extract data from backend response with safe defaults
  const {
    summary = 'Analysis completed. Please consult your doctor for detailed interpretation.',
    simpleSummary,
    keyFindings = [],
    allParameters = [],
    riskScore = 50,
    riskLevel = 'Moderate',
    conditions = [],
    abnormalParameters = [],
    recommendations = {},
    lifestyleSuggestions = [],
    redFlags = [],
    confidence = 75,
    fileName = 'Unknown',
    symptomAnalysis = {},
    eli10 = {},
    insurance = {},
    costComparison = [],
    homeRemedies = []
  } = analysisResult || {}

  // Add null/undefined checks for nested properties
  const safeRecommendations = recommendations || {}
  const safeSymptomAnalysis = symptomAnalysis || {}
  const safeEli10 = eli10 || {}
  const safeInsurance = insurance || {}

  function handleDownload() {
    window.print()
  }

  return (
    <motion.div
      className="analysis-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Navbar
        actions={
          <>
            <button className="btn-outline-sm" onClick={handleDownload}>
              📥 {t('downloadReport')}
            </button>
            <button className="btn-outline-sm" onClick={() => navigate('/dashboard')}>
              🔄 {t('newAnalysis')}
            </button>
          </>
        }
      />

      <div className="analysis-content">
        {/* Disclaimer */}
        <FadeCard delay={0} className="alert-bar">
          <span>⚕️</span>
          {t('disclaimer')}
        </FadeCard>

        {/* AI Summary */}
        <FadeCard delay={0.05} className="ai-summary-card">
          <div className="section-label">{t('aiSummary')}</div>
          <p className="ai-summary-text">
            {summary}
          </p>
          
          {/* Simple Summary (ELI10) */}
          {simpleSummary && (
            <div style={{ 
              marginTop: 16, 
              padding: '12px 16px', 
              background: 'var(--accent)', 
              borderRadius: '8px',
              borderLeft: '4px solid var(--primary)'
            }}>
              <div style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600, marginBottom: 4 }}>
                🧒 In Simple Words
              </div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
                {simpleSummary}
              </p>
            </div>
          )}
          
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)' }}>
            📄 Analyzed file: <strong>{fileName || 'Unknown'}</strong> | 
            🎯 Confidence: <strong>{confidence || 75}%</strong> | 
            ⚠️ Risk Level: <strong style={{ 
              color: riskLevel === 'High' || riskLevel === 'critical' ? '#E53E3E' : riskLevel === 'Medium' || riskLevel === 'high' ? '#D69E2E' : '#27AE60'
            }}>{riskLevel || 'Moderate'}</strong>
          </div>
        </FadeCard>

        {/* Test Analyzer + All Parameters */}
        <div className="grid-2">
          {/* Key Findings */}
          <FadeCard delay={0.1}>
            <div className="section-label">Key Findings</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12 }}>
              Important observations from your medical report
            </div>
            {keyFindings && keyFindings.length > 0 ? (
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {keyFindings.map((finding, i) => (
                  <li key={i} style={{ marginBottom: 8, fontSize: 14, lineHeight: 1.5 }}>
                    {typeof finding === 'object' ? (
                      <>
                        <strong>{finding.parameter || 'Parameter'}:</strong> {finding.value || 'N/A'}
                        <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
                          {finding.interpretation || finding.message || ''}
                        </div>
                      </>
                    ) : (
                      <span>{finding}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-3)' }}>
                No specific findings recorded.
              </div>
            )}
          </FadeCard>

          {/* All Parameters */}
          <FadeCard delay={0.15}>
            <div className="section-label">All Test Parameters</div>
            {allParameters && allParameters.length > 0 ? (
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {allParameters.map((param, i) => (
                  <div key={i} style={{ 
                    padding: '10px 12px', 
                    marginBottom: '6px',
                    background: 'var(--bg)',
                    borderRadius: '6px',
                    borderLeft: `3px solid ${param.status === 'Normal' ? '#27AE60' : param.status === 'High' ? '#E53E3E' : '#D69E2E'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontSize: 13 }}>{param.parameter}</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        fontSize: 13, 
                        fontWeight: 600,
                        color: param.status === 'Normal' ? '#27AE60' : param.status === 'High' ? '#E53E3E' : '#D69E2E'
                      }}>
                        {param.value}
                      </span>
                      <div style={{ fontSize: 10, color: 'var(--text-3)' }}>
                        Ref: {param.referenceRange}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-3)' }}>
                No parameters extracted from report
              </div>
            )}
          </FadeCard>
        </div>

        {/* Symptom Analysis */}
        {symptomAnalysis && symptomAnalysis.providedSymptoms && symptomAnalysis.providedSymptoms.length > 0 && (
          <FadeCard delay={0.18}>
            <div className="section-label">Symptom Analysis</div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>Reported Symptoms:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {symptomAnalysis.providedSymptoms.map((symptom, i) => (
                  <span key={i} style={{
                    padding: '4px 12px',
                    background: 'var(--accent)',
                    borderRadius: '16px',
                    fontSize: 13
                  }}>{symptom}</span>
                ))}
              </div>
            </div>
            
            {symptomAnalysis.potentialConditions && symptomAnalysis.potentialConditions.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>Conditions Related to Symptoms:</div>
                {symptomAnalysis?.potentialConditions?.map((condition, i) => (
                  <div key={i} style={{ 
                    padding: '10px 12px', 
                    marginBottom: '8px',
                    background: 'var(--bg)',
                    borderRadius: '8px',
                    borderLeft: `3px solid ${condition.likelihood === 'High' ? '#E53E3E' : condition.likelihood === 'Medium' ? '#D69E2E' : '#27AE60'}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong style={{ fontSize: 14 }}>{condition.name}</strong>
                      <span style={{ 
                        fontSize: 11,
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: condition.likelihood === 'High' ? '#E53E3E22' : condition.likelihood === 'Medium' ? '#D69E2E22' : '#27AE6022',
                        color: condition.likelihood === 'High' ? '#E53E3E' : condition.likelihood === 'Medium' ? '#D69E2E' : '#27AE60'
                      }}>
                        {condition.confidence}% match
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                      {condition.reason}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {symptomAnalysis.urgency && (
              <div style={{ 
                marginTop: 12,
                padding: '10px 14px',
                background: symptomAnalysis.urgency === 'critical' ? '#E53E3E11' : symptomAnalysis.urgency === 'high' ? '#D69E2E11' : '#27AE6011',
                borderRadius: '8px',
                borderLeft: `3px solid ${symptomAnalysis.urgency === 'critical' ? '#E53E3E' : symptomAnalysis.urgency === 'high' ? '#D69E2E' : '#27AE60'}`
              }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: symptomAnalysis.urgency === 'critical' ? '#E53E3E' : symptomAnalysis.urgency === 'high' ? '#D69E2E' : '#27AE60' }}>
                  Urgency Level: {symptomAnalysis.urgency.toUpperCase()}
                </span>
              </div>
            )}
          </FadeCard>
        )}

        {/* Risk Score + Conditions */}
        <div className="grid-2">
          {/* Risk Score */}
          <FadeCard delay={0.2}>
            <div className="section-label">{t('riskScore')}</div>
            <RiskCard score={riskScore} breakdown={[
              { label: 'Overall Risk', value: riskScore, color: riskLevel === 'High' ? '#E53E3E' : riskLevel === 'Moderate' ? '#D69E2E' : '#27AE60' }
            ]} />
          </FadeCard>

          {/* Potential Conditions */}
          <FadeCard delay={0.25}>
            <div className="section-label">Potential Conditions</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
              Based on AI analysis of your report
            </div>
            {conditions && conditions.length > 0 ? (
              <>
                {conditions?.map((condition, i) => (
                  <div key={i} style={{ 
                    padding: '12px', 
                    marginBottom: '10px',
                    background: 'var(--bg)',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${condition.likelihood === 'High' ? '#E53E3E' : condition.likelihood === 'Medium' ? '#D69E2E' : '#27AE60'}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong>{condition.name}</strong>
                      <span className="tag" style={{ 
                        background: condition.likelihood === 'High' ? '#E53E3E22' : condition.likelihood === 'Medium' ? '#D69E2E22' : '#27AE6022',
                        color: condition.likelihood === 'High' ? '#E53E3E' : condition.likelihood === 'Medium' ? '#D69E2E' : '#27AE60'
                      }}>
                        {condition.likelihood} Likelihood
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                      {condition.reason}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-3)' }}>
                No specific conditions identified
              </div>
            )}
          </FadeCard>
        </div>

        {/* ELI10 Explanations */}
        {eli10 && (eli10.abnormalParameters?.length > 0 || eli10.conditions?.length > 0) && (
          <FadeCard delay={0.25}>
            <div className="section-label">🧒 Explain Like I'm 10</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
              Simple explanations of your health results
            </div>
            
            {eli10.abnormalParameters?.map((item, i) => (
              <div key={i} style={{ 
                padding: '14px', 
                marginBottom: '12px',
                background: 'var(--bg)',
                borderRadius: '10px'
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--primary)' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 8 }}>
                  <strong>What it is:</strong> {item?.explanation?.whatIsIt}
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 8, fontStyle: 'italic', color: 'var(--text-2)' }}>
                  💡 {item?.explanation?.analogy}
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 8 }}>
                  <strong>What this means:</strong> {item?.explanation?.whatDoesThisMean}
                </div>
                {item?.explanation?.foodTips && item.explanation.foodTips.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>🥗 Food Tips:</div>
                    <ul style={{ paddingLeft: 18, margin: 0, fontSize: 12 }}>
                      {item.explanation.foodTips.map((tip, j) => (
                        <li key={j} style={{ marginBottom: 3 }}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
            
            {eli10.conditions?.map((item, i) => (
              <div key={`cond-${i}`} style={{ 
                padding: '14px', 
                marginBottom: '12px',
                background: '#FFF9E6',
                borderRadius: '10px',
                border: '1px solid #F0E68C'
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#856404' }}>
                  About {item.name}
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 6 }}>
                  {item?.explanation?.simple}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 8 }}>
                  <strong>Common causes:</strong> {item?.explanation?.commonCauses?.join(', ')}
                </div>
              </div>
            ))}
          </FadeCard>
        )}

        {/* Recommendations + Red Flags */}
        <div className="grid-2">
          {/* Recommendations */}
          <FadeCard delay={0.3}>
            <div className="section-label">Recommendations</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
              Suggested next steps
            </div>
            
            {/* Immediate Recommendations */}
            {recommendations?.immediate && recommendations.immediate.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#E53E3E', marginBottom: 8 }}>
                  🚨 Immediate Actions
                </div>
                {recommendations?.immediate?.map((rec, i) => (
                  <div key={i} style={{ 
                    padding: '10px 12px', 
                    marginBottom: '8px',
                    background: '#E53E3E11',
                    borderRadius: '8px',
                    borderLeft: '3px solid #E53E3E'
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{rec?.text || rec}</div>
                    {rec?.reason && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{rec.reason}</div>}
                  </div>
                ))}
              </div>
            )}
            
            {/* Follow-up Recommendations */}
            {recommendations?.followUp && recommendations.followUp.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginBottom: 8 }}>
                  📋 Follow-up Actions
                </div>
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  {recommendations?.followUp?.map((rec, i) => (
                    <li key={i} style={{ marginBottom: 8, fontSize: 13, lineHeight: 1.5 }}>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Recommended Tests */}
            {recommendations?.tests && recommendations.tests.length > 0 && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginBottom: 8 }}>
                  🧪 Recommended Tests
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {recommendations?.tests?.map((test, i) => (
                    <span key={i} style={{
                      padding: '4px 10px',
                      background: 'var(--accent)',
                      borderRadius: '4px',
                      fontSize: 12
                    }}>{test}</span>
                  ))}
                </div>
              </div>
            )}
          </FadeCard>

          {/* Red Flags + Lifestyle */}
          <FadeCard delay={0.35}>
            {redFlags && redFlags.length > 0 && (
              <>
                <div className="section-label" style={{ color: '#E53E3E' }}>⚠️ Red Flags</div>
                <div style={{ 
                  background: '#E53E3E11', 
                  border: '1px solid #E53E3E33',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: 20
                }}>
                  {redFlags.map((flag, i) => (
                    <div key={i} style={{ 
                      marginBottom: 10, 
                      padding: '8px',
                      background: '#fff',
                      borderRadius: '6px'
                    }}>
                      <div style={{ fontSize: 13, color: '#E53E3E', fontWeight: 500 }}>
                        {flag.message}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
                        💡 {flag.action}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="section-label" style={{ marginTop: redFlags && redFlags.length > 0 ? 20 : 0 }}>
              Lifestyle Suggestions
            </div>
            {lifestyleSuggestions && lifestyleSuggestions.length > 0 ? (
              <>
                {lifestyleSuggestions?.map((category, i) => (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginBottom: 8 }}>
                      {category.category}
                    </div>
                    <ul style={{ paddingLeft: 18, margin: 0 }}>
                      {category?.suggestions?.map((suggestion, j) => (
                        <li key={j} style={{ marginBottom: 6, fontSize: 13, lineHeight: 1.5 }}>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-3)' }}>
                No specific lifestyle suggestions
              </div>
            )}
          </FadeCard>
        </div>

        {/* Home Remedies - Evidence-Based */}
        {homeRemedies && homeRemedies.categories && homeRemedies.categories.length > 0 && (
          <FadeCard delay={0.4}>
            <div className="section-label">🏠 Evidence-Based Home Remedies</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 8, fontStyle: 'italic' }}>
              {homeRemedies.summary}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 16 }}>
              Based on your actual lab values • Scientifically proven remedies • Not medical advice
            </div>
            
            {homeRemedies.categories.map((category, i) => (
              <div key={i} style={{ 
                marginBottom: 24, 
                padding: '18px',
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                borderRadius: '12px',
                border: '1px solid #bae6fd'
              }}>
                <div style={{ 
                  fontSize: 15, 
                  fontWeight: 700, 
                  color: '#0369a1', 
                  marginBottom: 6,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>🌿 {category.category}</span>
                  <span style={{ 
                    fontSize: 11, 
                    padding: '4px 10px',
                    background: '#0369a1',
                    color: 'white',
                    borderRadius: '12px',
                    fontWeight: 500
                  }}>
                    {category.labValue}
                  </span>
                </div>
                
                <div style={{ marginTop: 16 }}>
                  {category.remedies.map((remedy, j) => (
                    <div key={j} style={{ 
                      marginBottom: 16,
                      padding: '14px',
                      background: 'white',
                      borderRadius: '8px',
                      border: '1px solid #e0f2fe'
                    }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0c4a6e', marginBottom: 8 }}>
                        {remedy.remedy}
                      </div>
                      <div style={{ fontSize: 13, color: '#334155', marginBottom: 8, lineHeight: 1.6 }}>
                        {remedy.details}
                      </div>
                      <div style={{ 
                        fontSize: 12, 
                        color: '#059669', 
                        marginBottom: 6,
                        padding: '6px 10px',
                        background: '#ecfdf5',
                        borderRadius: '6px'
                      }}>
                        <strong>📋 Dosage:</strong> {remedy.dosage}
                      </div>
                      <div style={{ 
                        fontSize: 12, 
                        color: '#7c3aed', 
                        marginBottom: 6,
                        padding: '6px 10px',
                        background: '#f5f3ff',
                        borderRadius: '6px'
                      }}>
                        <strong>🔬 Evidence:</strong> {remedy.evidence}
                      </div>
                      <div style={{ 
                        fontSize: 11, 
                        color: '#64748b',
                        fontStyle: 'italic'
                      }}>
                        ⏰ {remedy.when}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {/* Important Notes */}
            {homeRemedies.importantNotes && homeRemedies.importantNotes.length > 0 && (
              <div style={{ 
                marginTop: 20,
                padding: '16px',
                background: '#fef3c7',
                borderRadius: '10px',
                border: '1px solid #fcd34d'
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#92400e', marginBottom: 10 }}>
                  ⚠️ Important Notes
                </div>
                <ul style={{ paddingLeft: 18, margin: 0 }}>
                  {homeRemedies.importantNotes.map((note, i) => (
                    <li key={i} style={{ marginBottom: 6, fontSize: 12, color: '#78350f', lineHeight: 1.5 }}>
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Disclaimers */}
            {homeRemedies.disclaimers && homeRemedies.disclaimers.length > 0 && (
              <div style={{ 
                marginTop: 16,
                padding: '14px',
                background: '#fee2e2',
                borderRadius: '10px',
                border: '1px solid #fca5a5'
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#991b1b', marginBottom: 8 }}>
                  🩺 Medical Disclaimer
                </div>
                <ul style={{ paddingLeft: 18, margin: 0 }}>
                  {homeRemedies.disclaimers.map((disclaimer, i) => (
                    <li key={i} style={{ marginBottom: 4, fontSize: 11, color: '#7f1d1d', lineHeight: 1.5 }}>
                      {disclaimer}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </FadeCard>
        )}

        {/* Cost Comparison */}
        {costComparison && costComparison.length > 0 && (
          <FadeCard delay={0.4}>
            <div className="section-label">💰 Lab Cost Comparison</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
              Estimated Govt vs Private lab test costs
            </div>
            <CostComparison items={costComparison} />
          </FadeCard>
        )}

        {/* Insurance Recommendations */}
        {insurance && insurance.recommendations && (
          <FadeCard delay={0.45}>
            <div className="section-label">🛡️ Insurance Recommendations</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>
              Based on your health profile
            </div>
            
            {/* Primary Health Insurance */}
            {insurance.recommendations.primary && insurance.recommendations.primary.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Recommended Health Insurance Plans</div>
                {insurance?.recommendations?.primary?.map((plan, i) => (
                  <div key={i} style={{ 
                    padding: '14px', 
                    marginBottom: '12px',
                    background: 'var(--bg)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{plan.provider}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{plan.planName}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Premium</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#27AE60' }}>
                          ₹{plan.premium.min.toLocaleString()} - ₹{plan.premium.max.toLocaleString()}/year
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                      Sum Insured: ₹{plan?.sumInsured?.map(s => s.toLocaleString()).join(', ')}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {plan?.features?.slice(0, 3)?.map((feature, j) => (
                        <span key={j} style={{
                          padding: '3px 8px',
                          background: 'var(--accent)',
                          borderRadius: '4px',
                          fontSize: 11
                        }}>{feature}</span>
                      ))}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
                      Claim Settlement: {plan.claimSettlementRatio}% | Network Hospitals: {plan.networkHospitals.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Buying Guide */}
            {insurance.buyingGuide && (
              <div style={{ 
                padding: '14px', 
                background: '#E8F4FD',
                borderRadius: '10px',
                border: '1px solid #B8D4E3'
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#1A5276' }}>
                  📚 Insurance Buying Guide
                </div>
                <div style={{ fontSize: 12, marginBottom: 10 }}>
                  <strong>Key Factors to Consider:</strong>
                  <ul style={{ paddingLeft: 18, margin: '6px 0' }}>
                    {insurance?.buyingGuide?.keyFactors?.map((factor, i) => (
                      <li key={i} style={{ marginBottom: 3 }}>{factor}</li>
                    ))}
                  </ul>
                </div>
                <div style={{ fontSize: 12 }}>
                  <strong>Tax Benefits:</strong> Up to ₹{insurance.buyingGuide.taxBenefits?.totalMax.toLocaleString()} under Section {insurance.buyingGuide.taxBenefits?.section}
                </div>
              </div>
            )}
          </FadeCard>
        )}
      </div>
    </motion.div>
  )
}
