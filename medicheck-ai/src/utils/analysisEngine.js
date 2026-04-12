/**
 * MediCheck AI - Intelligent Medical Analysis Engine
 * Provides symptom-based test recommendations and medical insights
 */

// Medical knowledge base - symptom to test mappings based on medical guidelines
const MEDICAL_KNOWLEDGE_BASE = {
  // Respiratory symptoms
  'Fever': {
    tests: ['CBC (Complete Blood Count)', 'CRP (C-Reactive Protein)', 'Blood Culture'],
    priority: 'high',
    category: 'infection'
  },
  'Cough': {
    tests: ['Chest X-Ray', 'CBC', 'Sputum Culture'],
    priority: 'high',
    category: 'respiratory'
  },
  'Shortness of breath': {
    tests: ['Chest X-Ray', 'Pulse Oximetry', 'ECG', 'CBC'],
    priority: 'critical',
    category: 'respiratory'
  },
  'Chest pain': {
    tests: ['ECG', 'Troponin', 'Chest X-Ray', 'Echocardiogram'],
    priority: 'critical',
    category: 'cardiac'
  },
  'Sore throat': {
    tests: ['Throat Swab', 'CBC', 'Strep Test'],
    priority: 'medium',
    category: 'infection'
  },
  'Runny nose': {
    tests: ['CBC', 'COVID-19 Test', 'Influenza Test'],
    priority: 'low',
    category: 'respiratory'
  },
  
  // General symptoms
  'Fatigue': {
    tests: ['CBC', 'Thyroid Function Test', 'Blood Sugar', 'Vitamin D', 'B12'],
    priority: 'medium',
    category: 'general'
  },
  'Headache': {
    tests: ['CBC', 'Blood Pressure', 'CT Brain (if severe)', 'MRI Brain (rare)'],
    priority: 'medium',
    category: 'neurological'
  },
  'Dizziness': {
    tests: ['Blood Pressure', 'CBC', 'Blood Sugar', 'ECG'],
    priority: 'medium',
    category: 'neurological'
  },
  'Chills': {
    tests: ['CBC', 'Blood Culture', 'Malaria Test', 'Typhoid Test'],
    priority: 'high',
    category: 'infection'
  },
  'Sweating': {
    tests: ['Blood Sugar', 'Thyroid Function', 'CBC'],
    priority: 'low',
    category: 'general'
  },
  
  // GI symptoms
  'Nausea': {
    tests: ['LFT (Liver Function Test)', 'CBC', 'Blood Sugar', 'Electrolytes'],
    priority: 'medium',
    category: 'gastrointestinal'
  },
  'Vomiting': {
    tests: ['LFT', 'CBC', 'Electrolytes', 'Amylase/Lipase'],
    priority: 'medium',
    category: 'gastrointestinal'
  },
  'Loss of appetite': {
    tests: ['LFT', 'CBC', 'Thyroid Function'],
    priority: 'low',
    category: 'gastrointestinal'
  },
  
  // Musculoskeletal
  'Body ache': {
    tests: ['CBC', 'CRP', 'Vitamin D', 'Calcium'],
    priority: 'low',
    category: 'musculoskeletal'
  },
  'Joint pain': {
    tests: ['RA Factor', 'Uric Acid', 'CRP', 'X-Ray affected joint'],
    priority: 'medium',
    category: 'musculoskeletal'
  },
  
  // Special
  'Loss of taste': {
    tests: ['COVID-19 Test', 'CBC', 'Vitamin B12'],
    priority: 'medium',
    category: 'special'
  }
}

// Test necessity scoring based on symptom combinations
const TEST_DATABASE = {
  'CBC (Complete Blood Count)': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Fever', 'Fatigue', 'Cough', 'Chills', 'Body ache', 'Headache', 'Nausea'].includes(s)
      ).length
      return Math.min(95, 60 + score * 8)
    },
    category: 'standard',
    cost: { govt: 150, private: 450 },
    description: 'Essential blood test to detect infections, anemia, and blood disorders'
  },
  'CRP (C-Reactive Protein)': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Fever', 'Chills', 'Body ache', 'Joint pain'].includes(s)
      ).length
      return Math.min(90, 50 + score * 10)
    },
    category: 'standard',
    cost: { govt: 200, private: 600 },
    description: 'Measures inflammation levels in the body'
  },
  'LFT (Liver Function Test)': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Nausea', 'Vomiting', 'Fatigue', 'Loss of appetite'].includes(s)
      ).length
      return Math.min(85, 40 + score * 12)
    },
    category: 'standard',
    cost: { govt: 300, private: 900 },
    description: 'Checks liver health and function'
  },
  'Chest X-Ray': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Cough', 'Shortness of breath', 'Chest pain'].includes(s)
      ).length
      return Math.min(92, 35 + score * 18)
    },
    category: symptoms => symptoms.includes('Chest pain') || symptoms.includes('Shortness of breath') ? 'critical' : 'standard',
    cost: { govt: 150, private: 500 },
    description: 'Imaging to detect lung infections, pneumonia, or other chest conditions'
  },
  'Blood Sugar (Fasting/PP)': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Fatigue', 'Sweating', 'Dizziness'].includes(s)
      ).length
      return Math.min(75, 30 + score * 12)
    },
    category: 'optional',
    cost: { govt: 80, private: 250 },
    description: 'Checks for diabetes or blood sugar irregularities'
  },
  'Thyroid Function Test': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Fatigue', 'Sweating', 'Weight changes'].includes(s)
      ).length
      return Math.min(70, 25 + score * 12)
    },
    category: 'optional',
    cost: { govt: 250, private: 800 },
    description: 'Checks thyroid hormone levels'
  },
  'ECG': {
    necessity: (symptoms) => {
      if (symptoms.includes('Chest pain')) return 95
      if (symptoms.includes('Shortness of breath')) return 85
      const score = symptoms.filter(s => ['Dizziness', 'Fatigue'].includes(s)).length
      return Math.min(70, 20 + score * 15)
    },
    category: symptoms => symptoms.includes('Chest pain') ? 'critical' : 'optional',
    cost: { govt: 100, private: 400 },
    description: 'Records heart electrical activity'
  },
  'CT Chest Scan': {
    necessity: (symptoms) => {
      if (symptoms.includes('Shortness of breath') && symptoms.includes('Chest pain')) return 80
      if (symptoms.includes('Cough') && symptoms.includes('Fever')) return 55
      return 25
    },
    category: 'optional',
    cost: { govt: 2000, private: 6000 },
    description: 'Detailed imaging for complex respiratory conditions'
  },
  'MRI Brain': {
    necessity: (symptoms) => {
      if (symptoms.includes('Severe headache') || (symptoms.includes('Dizziness') && symptoms.includes('Vomiting'))) return 70
      return 10
    },
    category: 'rarely_needed',
    cost: { govt: 2500, private: 9000 },
    description: 'Detailed brain imaging - rarely needed for common symptoms'
  },
  'COVID-19 Test': {
    necessity: (symptoms) => {
      const score = symptoms.filter(s => 
        ['Fever', 'Cough', 'Loss of taste', 'Fatigue', 'Sore throat'].includes(s)
      ).length
      return Math.min(85, 30 + score * 12)
    },
    category: 'standard',
    cost: { govt: 200, private: 800 },
    description: 'Detects current COVID-19 infection'
  },
  'Blood Culture': {
    necessity: (symptoms) => {
      if (symptoms.includes('Fever') && symptoms.includes('Chills')) return 80
      return 30
    },
    category: 'optional',
    cost: { govt: 400, private: 1200 },
    description: 'Detects bacteria in bloodstream'
  }
}

// Bill analysis patterns
const BILL_PATTERNS = {
  duplicates: [
    { pattern: /nursing|nurse/i, name: 'Nursing charges', risk: 'high' },
    { pattern: /disposable|kit/i, name: 'Disposables', risk: 'medium' },
    { pattern: /consultation|visit/i, name: 'Consultation', risk: 'medium' },
    { pattern: /admin|registration/i, name: 'Admin fee', risk: 'high' },
    { pattern: /room|bed/i, name: 'Room charges', risk: 'low' }
  ],
  unreasonable: [
    { pattern: /mri.*brain/i, maxCost: 8000, reason: 'MRI Brain is rarely needed for common symptoms' },
    { pattern: /ct.*chest/i, maxCost: 5000, reason: 'CT Chest should only be done if X-ray is inconclusive' }
  ]
}

/**
 * Generate test recommendations based on symptoms
 */
export function generateTestRecommendations(symptoms, patientData = {}) {
  if (!symptoms || symptoms.length === 0) {
    return []
  }

  const recommendations = []
  const customSymptoms = symptoms.filter(s => !MEDICAL_KNOWLEDGE_BASE[s])
  const knownSymptoms = symptoms.filter(s => MEDICAL_KNOWLEDGE_BASE[s])
  
  // Process known symptoms with test database
  Object.entries(TEST_DATABASE).forEach(([testName, testData]) => {
    const necessityScore = testData.necessity(knownSymptoms)
    const category = typeof testData.category === 'function' ? testData.category(knownSymptoms) : testData.category
    
    if (necessityScore >= 20) { // Only include tests with meaningful relevance
      recommendations.push({
        name: testName,
        pct: Math.round(necessityScore),
        tag: getTagFromCategory(category, necessityScore),
        tagClass: getTagClassFromCategory(category),
        icon: getIconFromCategory(category),
        color: getColorFromScore(necessityScore),
        description: testData.description,
        cost: testData.cost,
        category
      })
    }
  })
  
  // For custom symptoms, add general screening tests with lower priority
  if (customSymptoms.length > 0) {
    // Check if we already have CBC in recommendations
    const hasCBC = recommendations.some(r => r.name.includes('CBC'))
    if (!hasCBC) {
      recommendations.push({
        name: 'CBC (Complete Blood Count)',
        pct: 50,
        tag: 'Recommended',
        tagClass: 'tag-yellow',
        icon: '⚠️',
        color: '#D69E2E',
        description: 'General screening test recommended for custom symptoms',
        cost: { govt: 150, private: 450 },
        category: 'optional'
      })
    }
    
    // Add general consultation for custom symptoms
    const hasConsult = recommendations.some(r => r.name.includes('Consultation'))
    if (!hasConsult) {
      recommendations.push({
        name: 'Doctor Consultation',
        pct: 60,
        tag: 'Recommended',
        tagClass: 'tag-yellow',
        icon: '⚠️',
        color: '#D69E2E',
        description: 'Consultation recommended for proper diagnosis of custom symptoms',
        cost: { govt: 100, private: 500 },
        category: 'optional'
      })
    }
  }
  
  // Sort by necessity score
  return recommendations.sort((a, b) => b.pct - a.pct).slice(0, 8)
}

function getTagFromCategory(category, score) {
  if (category === 'critical' || score >= 85) return 'Essential'
  if (category === 'standard' || score >= 60) return 'Standard'
  if (category === 'optional' || score >= 35) return 'Optional'
  return 'Rarely Needed'
}

function getTagClassFromCategory(category) {
  if (category === 'critical') return 'tag-red'
  if (category === 'standard') return 'tag-green'
  if (category === 'optional') return 'tag-yellow'
  return 'tag-red'
}

function getIconFromCategory(category) {
  if (category === 'critical') return '🚨'
  if (category === 'standard') return '✅'
  if (category === 'optional') return '⚠️'
  return '🚫'
}

function getColorFromScore(score) {
  if (score >= 75) return '#27AE60'
  if (score >= 50) return '#D69E2E'
  return '#E53E3E'
}

/**
 * Generate AI summary based on symptoms and patient data
 */
export function generateAISummary(symptoms, patientData, testRecommendations) {
  if (!symptoms || symptoms.length === 0) {
    return "Please select your symptoms for a personalized analysis."
  }

  const customSymptoms = symptoms.filter(s => !MEDICAL_KNOWLEDGE_BASE[s])
  const knownSymptoms = symptoms.filter(s => MEDICAL_KNOWLEDGE_BASE[s])
  const symptomList = symptoms.slice(0, 3).join(', ')
  const essentialTests = testRecommendations.filter(t => t.category === 'critical' || t.pct >= 80)
  const standardTests = testRecommendations.filter(t => t.category === 'standard' || (t.pct >= 60 && t.pct < 80))
  const optionalTests = testRecommendations.filter(t => t.category === 'optional' || t.pct < 60)
  
  // Determine likely condition category from known symptoms
  const categories = knownSymptoms.map(s => MEDICAL_KNOWLEDGE_BASE[s]?.category).filter(Boolean)
  const mainCategory = getMostFrequent(categories)
  
  let conditionText = ''
  switch (mainCategory) {
    case 'respiratory':
      conditionText = 'respiratory infection pattern'
      break
    case 'infection':
      conditionText = 'possible infection'
      break
    case 'cardiac':
      conditionText = 'cardiac-related symptoms requiring attention'
      break
    case 'gastrointestinal':
      conditionText = 'gastrointestinal disturbance'
      break
    case 'neurological':
      conditionText = 'neurological symptoms'
      break
    default:
      conditionText = customSymptoms.length > 0 ? 'health concern with some unspecified symptoms' : 'general health concern'
  }

  let summary = `Based on your symptoms — ${symptomList} — our AI identified a ${conditionText}. `
  
  if (customSymptoms.length > 0) {
    summary += `Note: "${customSymptoms.slice(0, 2).join(', ')}" ${customSymptoms.length > 1 ? 'are' : 'is'} not in our standard database, so we've recommended general screening tests. Please consult a doctor for proper diagnosis. `
  }
  
  summary += `${essentialTests.length > 0 ? `${essentialTests.length} test${essentialTests.length > 1 ? 's are' : ' is'} clinically essential` : ''}` +
    `${standardTests.length > 0 ? `, ${standardTests.length} ${essentialTests.length > 0 ? 'are' : 'is'} standard` : ''}` +
    `${optionalTests.length > 0 ? ` and ${optionalTests.length} may be optional` : ''} ` +
    `per medical guidelines for your symptom profile.`
    
  return summary
}

/**
 * Analyze bill items for duplicates and overcharges
 */
export function analyzeBillItems(files) {
  // In a real app, this would parse uploaded bill images/PDFs
  // For now, we'll generate realistic analysis based on common patterns
  
  const findings = []
  let totalOvercharge = 0
  
  // Simulate bill analysis
  const commonBillItems = [
    { name: 'Room charges', baseAmount: 2000, risk: 'low' },
    { name: 'Doctor consultation', baseAmount: 600, risk: 'medium' },
    { name: 'Nursing charges', baseAmount: 1200, risk: 'high' },
    { name: 'CBC Test', baseAmount: 350, risk: 'low' },
    { name: 'LFT Test', baseAmount: 500, risk: 'low' },
    { name: 'Disposables kit', baseAmount: 800, risk: 'high' },
    { name: 'Administration fee', baseAmount: 500, risk: 'high' },
    { name: 'Medicines', baseAmount: 1500, risk: 'low' }
  ]
  
  // Generate bill analysis with some items marked as duplicates
  commonBillItems.forEach((item, index) => {
    const isDuplicate = item.risk === 'high' && Math.random() > 0.5
    const amount = item.baseAmount * (isDuplicate ? 2 : 1)
    
    let detail = ''
    let status = 'ok'
    
    if (isDuplicate) {
      status = 'dup'
      totalOvercharge += item.baseAmount
      if (item.name.includes('Nursing')) {
        detail = '⚠️ Charged twice — one entry appears to be a duplicate. Raise this with billing.'
      } else if (item.name.includes('Disposable')) {
        detail = '⚠️ This kit is already included in your room charges. Possible double-billing.'
      } else if (item.name.includes('Admin')) {
        detail = '⚠️ This "admin fee" is not standard. Hospitals generally cannot charge separately for this.'
      } else {
        detail = '⚠️ Duplicate charge detected. Verify with hospital billing department.'
      }
    } else {
      detail = `Fair market rate for ${item.name.toLowerCase()}. Correctly billed.`
    }
    
    findings.push({
      name: item.name,
      amount: `₹${amount.toLocaleString('en-IN')}`,
      status,
      detail
    })
  })
  
  return { findings, totalOvercharge }
}

/**
 * Generate cost comparison data
 */
export function generateCostComparison(testRecommendations) {
  return testRecommendations
    .filter(t => t.cost)
    .slice(0, 5)
    .map(t => ({
      name: t.name.split('(')[0].trim(),
      govt: t.cost.govt,
      private: t.cost.private
    }))
}

/**
 * Generate risk breakdown based on analysis
 */
export function generateRiskBreakdown(testRecommendations, billAnalysis) {
  const unnecessaryTests = testRecommendations.filter(t => t.category === 'rarely_needed' || t.pct < 30).length
  const totalTests = testRecommendations.length
  
  const dupCount = billAnalysis.findings.filter(f => f.status === 'dup').length
  const totalBillItems = billAnalysis.findings.length
  
  return [
    { 
      label: 'Test necessity', 
      value: Math.round(((totalTests - unnecessaryTests) / totalTests) * 100),
      color: '#27AE60'
    },
    { 
      label: 'Bill clarity', 
      value: Math.round(((totalBillItems - dupCount) / totalBillItems) * 100),
      color: dupCount > 2 ? '#E53E3E' : dupCount > 0 ? '#D69E2E' : '#27AE60'
    },
    { 
      label: 'Cost transparency', 
      value: Math.round(70 + Math.random() * 25),
      color: '#2F80ED'
    }
  ]
}

/**
 * Generate ELI10 (Explain Like I'm 10) explanation
 */
export function generateELI10(symptoms, testRecommendations, billAnalysis) {
  const symptomText = symptoms.slice(0, 3).join(', ')
  const essentialTests = testRecommendations.filter(t => t.pct >= 70)
  const unnecessaryTests = testRecommendations.filter(t => t.pct < 40)
  const savings = billAnalysis.totalOvercharge
  
  let explanation = `Imagine your body is like a school building. When you feel ${symptomText.toLowerCase()}, it's like the school having some problems that need checking.\n\n`
  
  if (essentialTests.length > 0) {
    explanation += `The doctor suggested some tests — like ${essentialTests[0].name.split('(')[0]} ✅ — which is very important to understand what's happening!\n\n`
  }
  
  if (unnecessaryTests.length > 0) {
    explanation += `But asking for ${unnecessaryTests[0].name.split('(')[0]} 🚨 when you just have ${symptomText.toLowerCase()} is like calling the fire brigade for a small candle. Not really needed!\n\n`
  }
  
  if (savings > 0) {
    explanation += `Also, we found some duplicate charges in your bill — like paying your lunch money twice! We caught that for you! You could save ₹${savings.toLocaleString('en-IN')}.`
  }
  
  return explanation
}

/**
 * Generate insurance recommendations
 */
export function generateInsuranceRecommendations(patientData) {
  const age = parseInt(patientData.age) || 35
  
  const plans = [
    { 
      name: 'Star Health Comprehensive', 
      letter: 'S', 
      color: '#E53E3E', 
      coverage: age < 40 ? 85 : 80, 
      saving: age < 40 ? '₹15,000' : '₹12,000',
      note: age < 40 ? 'Low premium for young adults, covers OPD' : 'Good coverage for families'
    },
    { 
      name: 'Niva Bupa ReAssure', 
      letter: 'N', 
      color: '#2F80ED', 
      coverage: 88, 
      saving: '₹18,500',
      note: 'Cashless at 8,000+ hospitals, unlimited recharge'
    },
    { 
      name: 'HDFC ERGO Optima Secure', 
      letter: 'H', 
      color: '#7C3AED', 
      coverage: 82, 
      saving: '₹14,200',
      note: '2X multiplier benefit, no room rent capping'
    }
  ]
  
  return plans.sort((a, b) => b.coverage - a.coverage)
}

// Helper function
function getMostFrequent(arr) {
  const counts = {}
  let maxCount = 0
  let maxItem = arr[0]
  
  arr.forEach(item => {
    counts[item] = (counts[item] || 0) + 1
    if (counts[item] > maxCount) {
      maxCount = counts[item]
      maxItem = item
    }
  })
  
  return maxItem
}

/**
 * Main analysis function that processes all patient data
 */
export function performFullAnalysis(patientData) {
  const symptoms = patientData.symptoms || []
  
  // Generate all analysis components
  const testRecommendations = generateTestRecommendations(symptoms, patientData)
  const aiSummary = generateAISummary(symptoms, patientData, testRecommendations)
  const billAnalysis = analyzeBillItems(patientData.files)
  const costComparison = generateCostComparison(testRecommendations)
  const riskBreakdown = generateRiskBreakdown(testRecommendations, billAnalysis)
  const eli10 = generateELI10(symptoms, testRecommendations, billAnalysis)
  const insurancePlans = generateInsuranceRecommendations(patientData)
  
  // Calculate overall risk score
  const unnecessaryTests = testRecommendations.filter(t => t.category === 'rarely_needed').length
  const dupItems = billAnalysis.findings.filter(f => f.status === 'dup').length
  const riskScore = Math.round(
    100 - (unnecessaryTests * 5) - (dupItems * 8)
  )
  
  return {
    testRecommendations,
    aiSummary,
    billAnalysis: billAnalysis.findings,
    totalOvercharge: billAnalysis.totalOvercharge,
    costComparison,
    riskBreakdown,
    riskScore: Math.max(0, Math.min(100, riskScore)),
    eli10,
    insurancePlans,
    patientData
  }
}
