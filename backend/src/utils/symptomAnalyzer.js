/**
 * Symptom Analyzer
 * Maps symptoms to potential conditions with accurate medical correlations
 */

// Symptom to condition mapping with weights
export const SYMPTOM_CONDITION_MAP = {
  // Respiratory symptoms
  'fever': [
    { condition: 'Viral Infection', weight: 0.7, urgency: 'low' },
    { condition: 'Bacterial Infection', weight: 0.5, urgency: 'medium' },
    { condition: 'Malaria', weight: 0.3, urgency: 'high' },
    { condition: 'Typhoid', weight: 0.3, urgency: 'medium' },
    { condition: 'Dengue', weight: 0.2, urgency: 'high' },
    { condition: 'COVID-19', weight: 0.4, urgency: 'medium' }
  ],
  'cough': [
    { condition: 'Common Cold', weight: 0.8, urgency: 'low' },
    { condition: 'Upper Respiratory Infection', weight: 0.7, urgency: 'low' },
    { condition: 'Bronchitis', weight: 0.5, urgency: 'medium' },
    { condition: 'Pneumonia', weight: 0.3, urgency: 'high' },
    { condition: 'Asthma', weight: 0.3, urgency: 'medium' },
    { condition: 'COVID-19', weight: 0.4, urgency: 'medium' },
    { condition: 'Tuberculosis', weight: 0.1, urgency: 'high' }
  ],
  'shortness of breath': [
    { condition: 'Asthma', weight: 0.7, urgency: 'high' },
    { condition: 'Pneumonia', weight: 0.6, urgency: 'high' },
    { condition: 'COPD', weight: 0.5, urgency: 'high' },
    { condition: 'Heart Failure', weight: 0.4, urgency: 'critical' },
    { condition: 'Anxiety', weight: 0.3, urgency: 'low' },
    { condition: 'Pulmonary Embolism', weight: 0.2, urgency: 'critical' }
  ],
  'chest pain': [
    { condition: 'Angina', weight: 0.5, urgency: 'critical' },
    { condition: 'Heart Attack', weight: 0.3, urgency: 'critical' },
    { condition: 'GERD', weight: 0.4, urgency: 'medium' },
    { condition: 'Costochondritis', weight: 0.3, urgency: 'low' },
    { condition: 'Anxiety', weight: 0.3, urgency: 'low' },
    { condition: 'Pulmonary Embolism', weight: 0.2, urgency: 'critical' }
  ],
  'sore throat': [
    { condition: 'Viral Pharyngitis', weight: 0.8, urgency: 'low' },
    { condition: 'Strep Throat', weight: 0.4, urgency: 'medium' },
    { condition: 'Tonsillitis', weight: 0.4, urgency: 'medium' },
    { condition: 'Mononucleosis', weight: 0.1, urgency: 'low' }
  ],
  'runny nose': [
    { condition: 'Common Cold', weight: 0.9, urgency: 'low' },
    { condition: 'Allergic Rhinitis', weight: 0.7, urgency: 'low' },
    { condition: 'Sinusitis', weight: 0.4, urgency: 'low' },
    { condition: 'COVID-19', weight: 0.2, urgency: 'medium' }
  ],

  // General symptoms
  'fatigue': [
    { condition: 'Anemia', weight: 0.6, urgency: 'medium' },
    { condition: 'Hypothyroidism', weight: 0.5, urgency: 'medium' },
    { condition: 'Diabetes', weight: 0.4, urgency: 'medium' },
    { condition: 'Depression', weight: 0.4, urgency: 'medium' },
    { condition: 'Vitamin D Deficiency', weight: 0.4, urgency: 'low' },
    { condition: 'Chronic Fatigue Syndrome', weight: 0.2, urgency: 'medium' },
    { condition: 'Sleep Apnea', weight: 0.3, urgency: 'medium' }
  ],
  'headache': [
    { condition: 'Tension Headache', weight: 0.7, urgency: 'low' },
    { condition: 'Migraine', weight: 0.5, urgency: 'medium' },
    { condition: 'Sinusitis', weight: 0.4, urgency: 'low' },
    { condition: 'Hypertension', weight: 0.3, urgency: 'high' },
    { condition: 'Meningitis', weight: 0.05, urgency: 'critical' }
  ],
  'dizziness': [
    { condition: 'Vertigo', weight: 0.5, urgency: 'medium' },
    { condition: 'Hypotension', weight: 0.4, urgency: 'medium' },
    { condition: 'Anemia', weight: 0.4, urgency: 'medium' },
    { condition: 'Hypoglycemia', weight: 0.3, urgency: 'high' },
    { condition: 'Dehydration', weight: 0.3, urgency: 'medium' }
  ],
  'chills': [
    { condition: 'Viral Infection', weight: 0.7, urgency: 'medium' },
    { condition: 'Bacterial Infection', weight: 0.6, urgency: 'high' },
    { condition: 'Malaria', weight: 0.4, urgency: 'high' },
    { condition: 'Sepsis', weight: 0.1, urgency: 'critical' }
  ],
  'sweating': [
    { condition: 'Hyperthyroidism', weight: 0.4, urgency: 'medium' },
    { condition: 'Hypoglycemia', weight: 0.4, urgency: 'high' },
    { condition: 'Anxiety', weight: 0.4, urgency: 'low' },
    { condition: 'Menopause', weight: 0.3, urgency: 'low' },
    { condition: 'Infection', weight: 0.3, urgency: 'medium' }
  ],

  // GI symptoms
  'nausea': [
    { condition: 'Gastritis', weight: 0.6, urgency: 'medium' },
    { condition: 'Food Poisoning', weight: 0.5, urgency: 'medium' },
    { condition: 'Gastroenteritis', weight: 0.5, urgency: 'medium' },
    { condition: 'Pregnancy', weight: 0.3, urgency: 'low' },
    { condition: 'Migraine', weight: 0.3, urgency: 'medium' },
    { condition: 'Appendicitis', weight: 0.1, urgency: 'critical' }
  ],
  'vomiting': [
    { condition: 'Gastroenteritis', weight: 0.7, urgency: 'medium' },
    { condition: 'Food Poisoning', weight: 0.6, urgency: 'medium' },
    { condition: 'Gastritis', weight: 0.5, urgency: 'medium' },
    { condition: 'Appendicitis', weight: 0.2, urgency: 'critical' },
    { condition: 'Intestinal Obstruction', weight: 0.1, urgency: 'critical' }
  ],
  'loss of appetite': [
    { condition: 'Gastritis', weight: 0.5, urgency: 'low' },
    { condition: 'Depression', weight: 0.4, urgency: 'medium' },
    { condition: 'Liver Disease', weight: 0.3, urgency: 'high' },
    { condition: 'Hypothyroidism', weight: 0.3, urgency: 'medium' },
    { condition: 'Cancer', weight: 0.1, urgency: 'high' }
  ],
  'abdominal pain': [
    { condition: 'Gastritis', weight: 0.5, urgency: 'medium' },
    { condition: 'Appendicitis', weight: 0.3, urgency: 'critical' },
    { condition: 'Gallstones', weight: 0.3, urgency: 'high' },
    { condition: 'Kidney Stones', weight: 0.3, urgency: 'high' },
    { condition: 'Irritable Bowel Syndrome', weight: 0.3, urgency: 'low' },
    { condition: 'Constipation', weight: 0.4, urgency: 'low' }
  ],
  'diarrhea': [
    { condition: 'Gastroenteritis', weight: 0.8, urgency: 'medium' },
    { condition: 'Food Poisoning', weight: 0.7, urgency: 'medium' },
    { condition: 'Irritable Bowel Syndrome', weight: 0.3, urgency: 'low' },
    { condition: 'Lactose Intolerance', weight: 0.3, urgency: 'low' },
    { condition: 'Celiac Disease', weight: 0.1, urgency: 'medium' }
  ],
  'constipation': [
    { condition: 'Irritable Bowel Syndrome', weight: 0.5, urgency: 'low' },
    { condition: 'Hypothyroidism', weight: 0.3, urgency: 'medium' },
    { condition: 'Dehydration', weight: 0.4, urgency: 'low' },
    { condition: 'Medication Side Effect', weight: 0.3, urgency: 'low' }
  ],

  // Musculoskeletal
  'body ache': [
    { condition: 'Viral Infection', weight: 0.7, urgency: 'low' },
    { condition: 'Fibromyalgia', weight: 0.3, urgency: 'medium' },
    { condition: 'Vitamin D Deficiency', weight: 0.4, urgency: 'low' },
    { condition: 'Chronic Fatigue Syndrome', weight: 0.2, urgency: 'medium' }
  ],
  'joint pain': [
    { condition: 'Osteoarthritis', weight: 0.6, urgency: 'medium' },
    { condition: 'Rheumatoid Arthritis', weight: 0.4, urgency: 'high' },
    { condition: 'Gout', weight: 0.3, urgency: 'medium' },
    { condition: 'Viral Infection', weight: 0.3, urgency: 'low' }
  ],
  'back pain': [
    { condition: 'Muscle Strain', weight: 0.7, urgency: 'low' },
    { condition: 'Herniated Disc', weight: 0.3, urgency: 'medium' },
    { condition: 'Sciatica', weight: 0.3, urgency: 'medium' },
    { condition: 'Kidney Infection', weight: 0.2, urgency: 'high' }
  ],

  // Neurological
  'loss of taste': [
    { condition: 'COVID-19', weight: 0.7, urgency: 'medium' },
    { condition: 'Common Cold', weight: 0.5, urgency: 'low' },
    { condition: 'Sinusitis', weight: 0.4, urgency: 'low' },
    { condition: 'Zinc Deficiency', weight: 0.2, urgency: 'low' }
  ],
  'loss of smell': [
    { condition: 'COVID-19', weight: 0.8, urgency: 'medium' },
    { condition: 'Sinusitis', weight: 0.6, urgency: 'low' },
    { condition: 'Common Cold', weight: 0.5, urgency: 'low' }
  ],
  'tingling': [
    { condition: 'Vitamin B12 Deficiency', weight: 0.5, urgency: 'medium' },
    { condition: 'Diabetes Neuropathy', weight: 0.4, urgency: 'high' },
    { condition: 'Carpal Tunnel Syndrome', weight: 0.4, urgency: 'low' },
    { condition: 'Anxiety', weight: 0.3, urgency: 'low' }
  ],
  'numbness': [
    { condition: 'Vitamin B12 Deficiency', weight: 0.5, urgency: 'medium' },
    { condition: 'Diabetes Neuropathy', weight: 0.4, urgency: 'high' },
    { condition: 'Stroke', weight: 0.1, urgency: 'critical' }
  ],

  // Cardiovascular
  'palpitations': [
    { condition: 'Anxiety', weight: 0.5, urgency: 'low' },
    { condition: 'Arrhythmia', weight: 0.4, urgency: 'high' },
    { condition: 'Hyperthyroidism', weight: 0.4, urgency: 'medium' },
    { condition: 'Anemia', weight: 0.3, urgency: 'medium' }
  ],
  'swelling': [
    { condition: 'Kidney Disease', weight: 0.4, urgency: 'high' },
    { condition: 'Heart Failure', weight: 0.4, urgency: 'critical' },
    { condition: 'Liver Disease', weight: 0.3, urgency: 'high' },
    { condition: 'Venous Insufficiency', weight: 0.3, urgency: 'low' }
  ],

  // Urinary
  'frequent urination': [
    { condition: 'Diabetes', weight: 0.6, urgency: 'high' },
    { condition: 'Urinary Tract Infection', weight: 0.5, urgency: 'medium' },
    { condition: 'Prostate Issues', weight: 0.4, urgency: 'medium' },
    { condition: 'Overactive Bladder', weight: 0.3, urgency: 'low' }
  ],
  'painful urination': [
    { condition: 'Urinary Tract Infection', weight: 0.8, urgency: 'medium' },
    { condition: 'Kidney Stones', weight: 0.4, urgency: 'high' },
    { condition: 'Prostatitis', weight: 0.3, urgency: 'medium' }
  ],
  'blood in urine': [
    { condition: 'Urinary Tract Infection', weight: 0.5, urgency: 'medium' },
    { condition: 'Kidney Stones', weight: 0.4, urgency: 'high' },
    { condition: 'Bladder Cancer', weight: 0.1, urgency: 'critical' },
    { condition: 'Kidney Disease', weight: 0.2, urgency: 'high' }
  ],

  // Skin
  'rash': [
    { condition: 'Allergic Reaction', weight: 0.6, urgency: 'medium' },
    { condition: 'Viral Infection', weight: 0.4, urgency: 'low' },
    { condition: 'Eczema', weight: 0.3, urgency: 'low' },
    { condition: 'Medication Reaction', weight: 0.3, urgency: 'medium' }
  ],
  'itching': [
    { condition: 'Allergic Reaction', weight: 0.5, urgency: 'medium' },
    { condition: 'Liver Disease', weight: 0.3, urgency: 'high' },
    { condition: 'Kidney Disease', weight: 0.2, urgency: 'high' },
    { condition: 'Dry Skin', weight: 0.4, urgency: 'low' }
  ],
  'yellow skin': [
    { condition: 'Jaundice', weight: 0.9, urgency: 'critical' },
    { condition: 'Liver Disease', weight: 0.8, urgency: 'critical' },
    { condition: 'Hemolytic Anemia', weight: 0.3, urgency: 'high' }
  ]
};

// Symptom combinations that indicate specific conditions
export const SYMPTOM_COMBINATIONS = [
  {
    symptoms: ['fever', 'cough', 'shortness of breath'],
    condition: 'COVID-19',
    weight: 0.8,
    urgency: 'high'
  },
  {
    symptoms: ['fever', 'chills', 'body ache'],
    condition: 'Malaria',
    weight: 0.6,
    urgency: 'high'
  },
  {
    symptoms: ['fever', 'headache', 'stiff neck'],
    condition: 'Meningitis',
    weight: 0.5,
    urgency: 'critical'
  },
  {
    symptoms: ['chest pain', 'shortness of breath', 'sweating'],
    condition: 'Heart Attack',
    weight: 0.7,
    urgency: 'critical'
  },
  {
    symptoms: ['abdominal pain', 'fever', 'vomiting'],
    condition: 'Appendicitis',
    weight: 0.5,
    urgency: 'critical'
  },
  {
    symptoms: ['frequent urination', 'excessive thirst', 'fatigue'],
    condition: 'Diabetes',
    weight: 0.8,
    urgency: 'high'
  },
  {
    symptoms: ['fatigue', 'weight gain', 'cold intolerance'],
    condition: 'Hypothyroidism',
    weight: 0.7,
    urgency: 'medium'
  },
  {
    symptoms: ['fatigue', 'weight loss', 'heat intolerance'],
    condition: 'Hyperthyroidism',
    weight: 0.6,
    urgency: 'medium'
  },
  {
    symptoms: ['joint pain', 'morning stiffness', 'swelling'],
    condition: 'Rheumatoid Arthritis',
    weight: 0.7,
    urgency: 'high'
  },
  {
    symptoms: ['headache', 'vision changes', 'high blood pressure'],
    condition: 'Hypertensive Crisis',
    weight: 0.6,
    urgency: 'critical'
  }
];

/**
 * Analyze symptoms and return potential conditions
 * @param {Array} symptoms - Array of symptom strings
 * @returns {Array} - Sorted array of potential conditions with confidence scores
 */
export const analyzeSymptoms = (symptoms) => {
  if (!symptoms || symptoms.length === 0) {
    return [];
  }

  const conditionScores = {};
  const symptomList = symptoms.map(s => s.toLowerCase());

  // Score individual symptoms
  symptomList.forEach(symptom => {
    const conditions = SYMPTOM_CONDITION_MAP[symptom];
    if (conditions) {
      conditions.forEach(({ condition, weight, urgency }) => {
        if (!conditionScores[condition]) {
          conditionScores[condition] = {
            score: 0,
            matchingSymptoms: [],
            urgency: urgency
          };
        }
        conditionScores[condition].score += weight;
        conditionScores[condition].matchingSymptoms.push(symptom);
      });
    }
  });

  // Check for symptom combinations
  SYMPTOM_COMBINATIONS.forEach(({ symptoms: comboSymptoms, condition, weight, urgency }) => {
    const normalizedCombo = comboSymptoms.map(s => s.toLowerCase());
    const matches = normalizedCombo.filter(s => symptomList.includes(s));
    
    if (matches.length >= 2) {
      if (!conditionScores[condition]) {
        conditionScores[condition] = {
          score: 0,
          matchingSymptoms: [],
          urgency: urgency
        };
      }
      // Boost score for matching combinations
      conditionScores[condition].score += weight * (matches.length / comboSymptoms.length);
      conditionScores[condition].matchingSymptoms = [...new Set([...conditionScores[condition].matchingSymptoms, ...matches])];
      conditionScores[condition].urgency = urgency;
    }
  });

  // Convert to array and calculate final confidence
  const results = Object.entries(conditionScores)
    .map(([condition, data]) => {
      // Normalize score based on number of symptoms
      const confidence = Math.min(0.95, data.score / Math.sqrt(symptomList.length));
      
      return {
        name: condition,
        confidence: Math.round(confidence * 100),
        likelihood: confidence > 0.7 ? 'High' : confidence > 0.4 ? 'Medium' : 'Low',
        urgency: data.urgency,
        matchingSymptoms: data.matchingSymptoms,
        reason: `Matches ${data.matchingSymptoms.length} symptom(s): ${data.matchingSymptoms.join(', ')}`
      };
    })
    .filter(c => c.confidence > 20) // Only include conditions with >20% confidence
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5); // Top 5 conditions

  return results;
};

/**
 * Get urgency level based on symptoms
 * @param {Array} symptoms - Array of symptoms
 * @param {Array} conditions - Analyzed conditions
 * @returns {string} - Urgency level (low, medium, high, critical)
 */
export const getUrgencyLevel = (symptoms, conditions) => {
  const criticalSymptoms = ['chest pain', 'shortness of breath', 'severe headache', 'blood in urine', 'yellow skin', 'numbness'];
  const highSymptoms = ['fever', 'chills', 'severe pain', 'vomiting', 'confusion'];
  
  const symptomList = symptoms.map(s => s.toLowerCase());
  
  // Check for critical symptoms
  if (symptomList.some(s => criticalSymptoms.includes(s))) {
    return 'critical';
  }
  
  // Check for critical conditions
  if (conditions.some(c => c.urgency === 'critical')) {
    return 'critical';
  }
  
  // Check for high urgency
  if (symptomList.some(s => highSymptoms.includes(s)) || conditions.some(c => c.urgency === 'high')) {
    return 'high';
  }
  
  // Check for medium urgency
  if (conditions.some(c => c.urgency === 'medium')) {
    return 'medium';
  }
  
  return 'low';
};

/**
 * Get recommended tests based on symptoms
 * @param {Array} symptoms - Array of symptoms
 * @param {Array} conditions - Analyzed conditions
 * @returns {Array} - Recommended tests
 */
export const getRecommendedTests = (symptoms, conditions) => {
  const tests = new Set();
  const symptomList = symptoms.map(s => s.toLowerCase());
  
  // Basic tests for almost everyone
  tests.add('CBC (Complete Blood Count)');
  
  // Symptom-based tests
  if (symptomList.some(s => ['fever', 'chills', 'infection'].includes(s))) {
    tests.add('CRP (C-Reactive Protein)');
    tests.add('ESR');
  }
  
  if (symptomList.some(s => ['cough', 'shortness of breath', 'chest pain'].includes(s))) {
    tests.add('Chest X-Ray');
    tests.add('D-Dimer');
  }
  
  if (symptomList.some(s => ['fatigue', 'weakness', 'pale skin'].includes(s))) {
    tests.add('Iron Studies');
    tests.add('Vitamin B12');
    tests.add('Folate');
  }
  
  if (symptomList.some(s => ['frequent urination', 'excessive thirst', 'fatigue'].includes(s))) {
    tests.add('Fasting Blood Glucose');
    tests.add('HbA1c');
  }
  
  if (symptomList.some(s => ['nausea', 'vomiting', 'abdominal pain', 'loss of appetite'].includes(s))) {
    tests.add('Liver Function Test (LFT)');
    tests.add('Amylase');
    tests.add('Lipase');
  }
  
  if (symptomList.some(s => ['swelling', 'frequent urination', 'blood in urine'].includes(s))) {
    tests.add('Kidney Function Test (KFT)');
    tests.add('Urinalysis');
  }
  
  if (symptomList.some(s => ['joint pain', 'morning stiffness'].includes(s))) {
    tests.add('RA Factor');
    tests.add('Uric Acid');
    tests.add('Anti-CCP');
  }
  
  if (symptomList.some(s => ['weight gain', 'cold intolerance', 'fatigue', 'hair loss'].includes(s))) {
    tests.add('Thyroid Function Test (TSH, T3, T4)');
  }
  
  if (symptomList.some(s => ['chest pain', 'palpitations'].includes(s))) {
    tests.add('ECG');
    tests.add('Troponin');
    tests.add('Lipid Profile');
  }
  
  if (symptomList.some(s => ['yellow skin', 'yellow eyes'].includes(s))) {
    tests.add('Liver Function Test (LFT)');
    tests.add('Bilirubin (Total & Direct)');
    tests.add('Hepatitis Panel');
  }
  
  if (symptomList.some(s => ['tingling', 'numbness'].includes(s))) {
    tests.add('Vitamin B12');
    tests.add('Fasting Blood Glucose');
    tests.add('Thyroid Function Test');
  }
  
  // Condition-based additional tests
  conditions.forEach(condition => {
    if (condition.name === 'Diabetes') {
      tests.add('Fasting Blood Glucose');
      tests.add('HbA1c');
      tests.add('Microalbumin');
    }
    if (condition.name === 'Hypothyroidism' || condition.name === 'Hyperthyroidism') {
      tests.add('Thyroid Function Test (TSH, T3, T4)');
    }
    if (condition.name === 'Anemia') {
      tests.add('Iron Studies');
      tests.add('Vitamin B12');
      tests.add('Folate');
    }
  });
  
  return Array.from(tests);
};

export default {
  SYMPTOM_CONDITION_MAP,
  SYMPTOM_COMBINATIONS,
  analyzeSymptoms,
  getUrgencyLevel,
  getRecommendedTests
};
