/**
 * Improved Symptom Analyzer
 * Enhanced rule-based engine with better accuracy, safety, and debugging
 */

import { analyzeSymptoms as originalAnalyzeSymptoms, getUrgencyLevel, getRecommendedTests } from './symptomAnalyzer.js';

// Enhanced symptom normalization map
const SYMPTOM_SYNONYMS = {
  // Respiratory
  'fever': ['fever', 'high temperature', 'pyrexia', 'feeling hot', 'burning up', 'febrile'],
  'cough': ['cough', 'coughing', 'hacking', 'dry cough', 'wet cough', 'productive cough'],
  'shortness of breath': ['shortness of breath', 'breathlessness', 'dyspnea', 'difficulty breathing', 'can\'t breathe', 'hard to breathe', 'breathing difficulty', 'sob'],
  'chest pain': ['chest pain', 'chest tightness', 'chest discomfort', 'pain in chest', 'thoracic pain'],
  'sore throat': ['sore throat', 'throat pain', 'painful throat', 'pharyngitis', 'scratchy throat'],
  'runny nose': ['runny nose', 'rhinorrhea', 'nasal discharge', 'dripping nose'],
  
  // General
  'fatigue': ['fatigue', 'tired', 'tiredness', 'exhaustion', 'low energy', 'lethargy', 'weakness', 'no energy'],
  'headache': ['headache', 'head pain', 'migraine', 'cephalalgia', 'head ache'],
  'dizziness': ['dizziness', 'vertigo', 'lightheaded', 'feeling faint', 'spinning', 'giddy'],
  'chills': ['chills', 'rigors', 'shivering', 'feeling cold', 'cold sweats'],
  'sweating': ['sweating', 'perspiration', 'diaphoresis', 'night sweats', 'excessive sweating'],
  
  // GI
  'nausea': ['nausea', 'feeling sick', 'queasy', 'sick to stomach'],
  'vomiting': ['vomiting', 'throwing up', 'emesis', 'puking'],
  'loss of appetite': ['loss of appetite', 'not hungry', 'anorexia', 'decreased appetite', 'no appetite'],
  'abdominal pain': ['abdominal pain', 'stomach pain', 'belly pain', 'tummy ache', 'gastric pain', 'abdomen pain'],
  'diarrhea': ['diarrhea', 'loose stools', 'watery stools', 'frequent stools'],
  'constipation': ['constipation', 'hard stools', 'difficulty passing stool', 'infrequent bowel movements'],
  
  // Musculoskeletal
  'body ache': ['body ache', 'body pain', 'muscle pain', 'myalgia', 'generalized pain', 'aching all over'],
  'joint pain': ['joint pain', 'arthralgia', 'joint ache', 'pain in joints'],
  'back pain': ['back pain', 'backache', 'spinal pain', 'lower back pain', 'lumbago'],
  
  // Neurological
  'loss of taste': ['loss of taste', 'ageusia', 'can\'t taste', 'no taste'],
  'loss of smell': ['loss of smell', 'anosmia', 'can\'t smell', 'no smell'],
  'tingling': ['tingling', 'pins and needles', 'paresthesia', 'prickling'],
  'numbness': ['numbness', 'loss of sensation', 'numb', 'no feeling'],
  
  // Cardiovascular
  'palpitations': ['palpitations', 'racing heart', 'heart racing', 'irregular heartbeat', 'skipped beat'],
  'swelling': ['swelling', 'edema', 'puffy', 'fluid retention', 'swollen'],
  
  // Urinary
  'frequent urination': ['frequent urination', 'polyuria', 'peeing often', 'urinating frequently'],
  'painful urination': ['painful urination', 'dysuria', 'burning urination', 'pain when peeing'],
  'blood in urine': ['blood in urine', 'hematuria', 'red urine', 'blood in pee'],
  
  // Skin
  'rash': ['rash', 'skin eruption', 'dermatitis', 'skin rash'],
  'itching': ['itching', 'pruritus', 'itchy', 'scratching'],
  'yellow skin': ['yellow skin', 'jaundice', 'yellow eyes', 'yellowing', 'icterus']
};

// Emergency symptom combinations - IMMEDIATE OVERRIDE
const EMERGENCY_COMBINATIONS = [
  {
    symptoms: ['chest pain', 'shortness of breath'],
    condition: 'Possible Cardiac Emergency',
    message: 'Chest pain with breathing difficulty requires IMMEDIATE emergency care',
    action: 'Call emergency services (102/108) or go to nearest ER immediately',
    isEmergency: true
  },
  {
    symptoms: ['chest pain', 'sweating', 'nausea'],
    condition: 'Possible Heart Attack',
    message: 'These symptoms strongly suggest a cardiac emergency',
    action: 'Call emergency services IMMEDIATELY - do not drive yourself',
    isEmergency: true
  },
  {
    symptoms: ['severe headache', 'stiff neck', 'fever'],
    condition: 'Possible Meningitis',
    message: 'Severe headache with stiff neck and fever is a medical emergency',
    action: 'Seek emergency medical care immediately',
    isEmergency: true
  },
  {
    symptoms: ['shortness of breath', 'blue lips', 'chest pain'],
    condition: 'Severe Respiratory Distress',
    message: 'Signs of inadequate oxygenation - emergency situation',
    action: 'Call emergency services immediately',
    isEmergency: true
  },
  {
    symptoms: ['abdominal pain', 'vomiting', 'no bowel movement'],
    condition: 'Possible Intestinal Obstruction',
    message: 'Severe abdominal pain with vomiting requires urgent evaluation',
    action: 'Go to emergency department immediately',
    isEmergency: true
  }
];

// Enhanced rule-based conditions with better medical accuracy
const ENHANCED_RULES = [
  // Respiratory
  {
    name: 'Common Cold',
    required: [['runny nose', 'sore throat']],
    optional: ['cough', 'mild fever', 'sneezing'],
    exclude: ['high fever', 'severe headache', 'chest pain'],
    confidence: 75,
    urgency: 'low',
    reasoning: 'Upper respiratory symptoms without red flags typically indicate viral cold'
  },
  {
    name: 'Influenza (Flu)',
    required: [['fever', 'chills'], ['body ache', 'fatigue']],
    optional: ['cough', 'headache', 'sore throat'],
    exclude: ['chest pain', 'shortness of breath'],
    confidence: 80,
    urgency: 'medium',
    reasoning: 'Sudden onset fever with body aches and fatigue is characteristic of influenza'
  },
  {
    name: 'COVID-19',
    required: [['fever', 'cough'], ['loss of taste', 'loss of smell']],
    optional: ['fatigue', 'shortness of breath', 'sore throat', 'body ache'],
    confidence: 85,
    urgency: 'medium',
    reasoning: 'Combination of respiratory symptoms with loss of taste/smell strongly suggests COVID-19'
  },
  {
    name: 'Pneumonia',
    required: [['fever', 'cough', 'shortness of breath']],
    optional: ['chest pain', 'fatigue', 'sweating'],
    confidence: 70,
    urgency: 'high',
    reasoning: 'Fever with productive cough and breathing difficulty suggests lung infection'
  },
  
  // Cardiac
  {
    name: 'Possible Heart Attack',
    required: [['chest pain']],
    optional: ['shortness of breath', 'sweating', 'nausea', 'pain radiating to arm'],
    confidence: 60,
    urgency: 'critical',
    reasoning: 'Chest pain with associated symptoms requires immediate cardiac evaluation',
    isEmergency: true
  },
  
  // GI
  {
    name: 'Gastroenteritis',
    required: [['diarrhea', 'vomiting', 'nausea']],
    optional: ['fever', 'abdominal pain', 'cramps'],
    exclude: ['blood in stool', 'severe dehydration'],
    confidence: 80,
    urgency: 'medium',
    reasoning: 'Acute onset vomiting and diarrhea typically indicates viral gastroenteritis'
  },
  {
    name: 'Appendicitis',
    required: [['abdominal pain']],
    optional: ['fever', 'nausea', 'vomiting', 'loss of appetite'],
    patterns: ['pain migrating to lower right abdomen'],
    confidence: 65,
    urgency: 'high',
    reasoning: 'Right lower quadrant pain with fever and GI symptoms suggests appendicitis'
  },
  
  // Metabolic
  {
    name: 'Diabetes (Possible)',
    required: [['frequent urination', 'excessive thirst', 'fatigue']],
    optional: ['weight loss', 'blurred vision', 'slow healing'],
    confidence: 70,
    urgency: 'medium',
    reasoning: 'Classic triad of diabetes symptoms - requires blood glucose testing'
  },
  {
    name: 'Hypothyroidism (Possible)',
    required: [['fatigue', 'weight gain']],
    optional: ['cold intolerance', 'dry skin', 'hair loss', 'constipation'],
    confidence: 60,
    urgency: 'low',
    reasoning: 'Multiple symptoms suggesting thyroid dysfunction - requires TSH testing'
  },
  
  // Other
  {
    name: 'Anemia (Possible)',
    required: [['fatigue', 'weakness']],
    optional: ['pale skin', 'shortness of breath', 'dizziness', 'cold hands'],
    confidence: 55,
    urgency: 'low',
    reasoning: 'Fatigue with weakness may indicate low hemoglobin - requires CBC'
  },
  {
    name: 'Migraine',
    required: [['headache']],
    optional: ['nausea', 'sensitivity to light', 'sensitivity to sound', 'visual aura'],
    exclude: ['fever', 'stiff neck'],
    confidence: 70,
    urgency: 'low',
    reasoning: 'Severe headache with associated symptoms typical of migraine'
  },
  {
    name: 'Urinary Tract Infection',
    required: [['painful urination', 'frequent urination']],
    optional: ['blood in urine', 'lower abdominal pain', 'fever'],
    confidence: 80,
    urgency: 'medium',
    reasoning: 'Dysuria with frequency strongly suggests UTI'
  }
];

// Follow-up questions for insufficient information
const FOLLOW_UP_QUESTIONS = {
  'headache': [
    'Is this the worst headache of your life?',
    'Did it start suddenly (like a thunderclap)?',
    'Do you have fever with the headache?',
    'Any neck stiffness?'
  ],
  'chest pain': [
    'Does the pain radiate to your arm, jaw, or back?',
    'Is it triggered by exertion?',
    'Are you sweating or feeling nauseous?',
    'How would you rate the pain (1-10)?'
  ],
  'abdominal pain': [
    'Where exactly is the pain located?',
    'Is it constant or comes and goes?',
    'Any fever or vomiting?',
    'When was your last bowel movement?'
  ],
  'fever': [
    'How high is the temperature?',
    'How long have you had the fever?',
    'Any other symptoms like cough or rash?',
    'Have you traveled recently?'
  ],
  'fatigue': [
    'How long have you been feeling tired?',
    'Is it affecting your daily activities?',
    'Any other symptoms like weight change?',
    'How is your sleep?'
  ]
};

/**
 * Normalize symptom input
 * @param {string} symptom - Raw symptom input
 * @returns {string} - Normalized symptom
 */
const normalizeSymptom = (symptom) => {
  const lowerSymptom = symptom.toLowerCase().trim();
  
  // Check synonyms
  for (const [canonical, synonyms] of Object.entries(SYMPTOM_SYNONYMS)) {
    if (synonyms.some(s => lowerSymptom.includes(s))) {
      return canonical;
    }
  }
  
  return lowerSymptom;
};

/**
 * Normalize and deduplicate symptom list
 * @param {Array} symptoms - Raw symptom array
 * @returns {Array} - Normalized unique symptoms
 */
export const normalizeSymptoms = (symptoms) => {
  if (!Array.isArray(symptoms)) return [];
  
  const normalized = symptoms
    .map(s => normalizeSymptom(s))
    .filter(s => s.length > 0);
  
  // Remove duplicates
  return [...new Set(normalized)];
};

/**
 * Check for emergency conditions
 * @param {Array} symptoms - Normalized symptoms
 * @returns {Object|null} - Emergency info or null
 */
const checkEmergency = (symptoms) => {
  for (const emergency of EMERGENCY_COMBINATIONS) {
    const matches = emergency.symptoms.filter(s => 
      symptoms.some(userSymptom => userSymptom.includes(s) || s.includes(userSymptom))
    );
    
    if (matches.length >= 2) {
      return {
        isEmergency: true,
        condition: emergency.condition,
        message: emergency.message,
        action: emergency.action,
        matchedSymptoms: matches,
        urgency: 'critical'
      };
    }
  }
  return null;
};

/**
 * Apply enhanced rule-based analysis
 * @param {Array} symptoms - Normalized symptoms
 * @returns {Array} - Matched conditions
 */
const applyEnhancedRules = (symptoms) => {
  const matches = [];
  
  for (const rule of ENHANCED_RULES) {
    let matchScore = 0;
    let matchedSymptoms = [];
    
    // Check required symptoms (can be OR groups)
    let requiredMet = true;
    for (const requiredGroup of rule.required) {
      const groupMatched = requiredGroup.some(req => 
        symptoms.some(s => s.includes(req) || req.includes(s))
      );
      if (!groupMatched) {
        requiredMet = false;
        break;
      }
      matchScore += 30;
    }
    
    if (!requiredMet) continue;
    
    // Check optional symptoms
    if (rule.optional) {
      for (const opt of rule.optional) {
        if (symptoms.some(s => s.includes(opt) || opt.includes(s))) {
          matchScore += 15;
          matchedSymptoms.push(opt);
        }
      }
    }
    
    // Check exclusions
    if (rule.exclude) {
      const hasExclusion = rule.exclude.some(exc => 
        symptoms.some(s => s.includes(exc) || exc.includes(s))
      );
      if (hasExclusion) {
        matchScore -= 40; // Penalize but don't eliminate
      }
    }
    
    // Calculate final confidence
    const finalConfidence = Math.min(95, rule.confidence + (matchScore / 10));
    
    if (finalConfidence > 40) {
      matches.push({
        name: rule.name,
        confidence: Math.round(finalConfidence),
        likelihood: finalConfidence > 70 ? 'High' : finalConfidence > 50 ? 'Medium' : 'Low',
        urgency: rule.urgency,
        reasoning: rule.reasoning,
        matchedSymptoms: matchedSymptoms,
        source: 'rule_based',
        isEmergency: rule.isEmergency || false
      });
    }
  }
  
  return matches.sort((a, b) => b.confidence - a.confidence);
};

/**
 * Determine if more information is needed
 * @param {Array} symptoms - Current symptoms
 * @returns {Object|null} - Follow-up questions or null
 */
const checkNeedMoreInfo = (symptoms) => {
  // Too few symptoms
  if (symptoms.length < 2) {
    const primarySymptom = symptoms[0];
    const questions = FOLLOW_UP_QUESTIONS[primarySymptom] || [
      'How long have you had this symptom?',
      'Is it getting better or worse?',
      'Any other symptoms?'
    ];
    
    return {
      status: 'need_more_info',
      message: 'More information needed for accurate assessment',
      questions: questions.slice(0, 3)
    };
  }
  
  // Vague symptoms that need clarification
  const vagueSymptoms = ['pain', 'discomfort', 'not feeling well', 'unwell'];
  const hasVagueOnly = symptoms.every(s => 
    vagueSymptoms.some(v => s.includes(v))
  );
  
  if (hasVagueOnly) {
    return {
      status: 'need_more_info',
      message: 'Please provide more specific symptoms',
      questions: [
        'Where exactly is the pain/discomfort?',
        'How would you describe it (sharp, dull, burning)?',
        'When did it start?'
      ]
    };
  }
  
  return null;
};

/**
 * Calculate overall confidence score
 * @param {Array} symptoms - User symptoms
 * @param {Array} ruleMatches - Rule-based matches
 * @param {Array} aiMatches - AI-based matches (if available)
 * @returns {Object} - Confidence details
 */
const calculateConfidence = (symptoms, ruleMatches, aiMatches = []) => {
  let score = 30; // Base score
  
  // More symptoms = higher confidence (up to a point)
  score += Math.min(25, symptoms.length * 8);
  
  // Strong rule matches boost confidence
  if (ruleMatches.length > 0) {
    const topMatch = ruleMatches[0];
    score += topMatch.confidence * 0.3;
    
    // Agreement between multiple rules
    if (ruleMatches.length >= 2 && ruleMatches[0].name === ruleMatches[1].name) {
      score += 10;
    }
  }
  
  // AI agreement with rules
  if (aiMatches.length > 0 && ruleMatches.length > 0) {
    const aiTop = aiMatches[0].name.toLowerCase();
    const ruleTop = ruleMatches[0].name.toLowerCase();
    if (aiTop.includes(ruleTop) || ruleTop.includes(aiTop)) {
      score += 15; // Boost for agreement
    }
  }
  
  return {
    overall: Math.min(95, Math.round(score)),
    basedOn: {
      symptomCount: symptoms.length,
      ruleMatches: ruleMatches.length,
      aiMatches: aiMatches.length
    }
  };
};

/**
 * Merge rule-based and AI results intelligently
 * @param {Array} ruleResults - Rule-based conditions
 * @param {Array} aiResults - AI-generated conditions
 * @returns {Array} - Merged and ranked conditions
 */
const mergeResults = (ruleResults, aiResults) => {
  const merged = new Map();
  
  // Add rule-based results
  ruleResults.forEach(r => {
    merged.set(r.name.toLowerCase(), { ...r, sources: ['rule'] });
  });
  
  // Add/merge AI results
  aiResults.forEach(a => {
    const key = a.name.toLowerCase();
    if (merged.has(key)) {
      const existing = merged.get(key);
      // Boost confidence when both agree
      existing.confidence = Math.min(95, existing.confidence + 10);
      existing.likelihood = 'High';
      existing.sources.push('ai');
    } else {
      merged.set(key, { 
        ...a, 
        sources: ['ai'],
        reasoning: a.reason || a.reasoning || 'AI analysis'
      });
    }
  });
  
  return Array.from(merged.values())
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);
};

/**
 * Main improved analysis function
 * @param {Array} rawSymptoms - Raw user symptoms
 * @param {Object} options - Analysis options
 * @returns {Object} - Comprehensive analysis
 */
export const performImprovedAnalysis = (rawSymptoms, options = {}) => {
  console.log('\n========== SYMPTOM ANALYSIS DEBUG ==========');
  console.log('Raw input:', rawSymptoms);
  
  // Step 1: Normalize input
  const normalizedSymptoms = normalizeSymptoms(rawSymptoms);
  console.log('Normalized:', normalizedSymptoms);
  
  // Step 2: Check for insufficient information
  const needsMoreInfo = checkNeedMoreInfo(normalizedSymptoms);
  if (needsMoreInfo && !options.skipFollowUp) {
    console.log('Status: NEED_MORE_INFO');
    console.log('==========================================\n');
    return needsMoreInfo;
  }
  
  // Step 3: Check for emergencies FIRST
  const emergency = checkEmergency(normalizedSymptoms);
  if (emergency) {
    console.log('🚨 EMERGENCY DETECTED:', emergency.condition);
    console.log('==========================================\n');
    return {
      status: 'emergency',
      ...emergency,
      disclaimer: 'This is not a medical diagnosis. Seek immediate professional care.',
      conditions: [{
        name: emergency.condition,
        confidence: 95,
        likelihood: 'Critical',
        urgency: 'critical',
        reasoning: emergency.message,
        isEmergency: true
      }]
    };
  }
  
  // Step 4: Apply rule-based analysis
  console.log('Applying rule-based analysis...');
  const ruleResults = applyEnhancedRules(normalizedSymptoms);
  console.log('Rule matches:', ruleResults.map(r => `${r.name}(${r.confidence}%)`).join(', '));
  
  // Step 5: Get original symptom analyzer results for comparison
  const originalResults = originalAnalyzeSymptoms(normalizedSymptoms);
  console.log('Original analyzer matches:', originalResults.map(r => `${r.name}(${r.confidence}%)`).join(', '));
  
  // Step 6: Merge results
  const mergedConditions = mergeResults(ruleResults, originalResults);
  console.log('Merged conditions:', mergedConditions.map(c => `${c.name}(${c.confidence}%)`).join(', '));
  
  // Step 7: Calculate confidence
  const confidence = calculateConfidence(normalizedSymptoms, ruleResults, originalResults);
  console.log('Overall confidence:', confidence.overall + '%');
  
  // Step 8: Determine urgency
  const urgency = getUrgencyLevel(normalizedSymptoms, mergedConditions);
  console.log('Urgency level:', urgency);
  
  // Step 9: Get recommendations
  const recommendedTests = getRecommendedTests(normalizedSymptoms, mergedConditions);
  
  console.log('==========================================\n');
  
  return {
    status: 'success',
    symptoms: {
      raw: rawSymptoms,
      normalized: normalizedSymptoms
    },
    conditions: mergedConditions,
    confidence: confidence,
    urgency: urgency,
    recommendedTests: recommendedTests,
    disclaimer: 'This analysis is for informational purposes only and does not constitute medical advice. Please consult a qualified healthcare professional for proper diagnosis and treatment.',
    analysisMetadata: {
      ruleMatches: ruleResults.length,
      aiMatches: originalResults.length,
      mergedCount: mergedConditions.length,
      timestamp: new Date().toISOString()
    }
  };
};

/**
 * Quick symptom check for simple cases
 * @param {string} symptom - Single symptom
 * @returns {Object} - Quick assessment
 */
export const quickSymptomCheck = (symptom) => {
  const normalized = normalizeSymptom(symptom);
  
  const emergencySymptoms = ['chest pain', 'shortness of breath', 'severe bleeding', 'unconsciousness'];
  if (emergencySymptoms.includes(normalized)) {
    return {
      severity: 'emergency',
      message: 'This symptom requires immediate medical attention',
      action: 'Call emergency services or go to nearest ER'
    };
  }
  
  const seriousSymptoms = ['severe headache', 'high fever', 'chest tightness'];
  if (seriousSymptoms.includes(normalized)) {
    return {
      severity: 'urgent',
      message: 'This symptom should be evaluated by a doctor soon',
      action: 'Schedule a medical appointment within 24 hours'
    };
  }
  
  return {
    severity: 'monitor',
    message: 'Monitor this symptom',
    action: 'If it persists or worsens, consult a healthcare provider'
  };
};

export default {
  performImprovedAnalysis,
  normalizeSymptoms,
  quickSymptomCheck,
  SYMPTOM_SYNONYMS,
  EMERGENCY_COMBINATIONS
};
