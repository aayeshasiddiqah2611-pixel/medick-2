/**
 * Advanced Medical Analysis Engine
 * Comprehensive analysis using medical knowledge base, symptom analysis, and AI
 */

import { 
  ALL_TEST_RANGES, 
  checkValueStatus,
  getReferenceRange 
} from './medicalKnowledgeBase.js';

import { 
  analyzeSymptoms, 
  getUrgencyLevel,
  getRecommendedTests 
} from './symptomAnalyzer.js';

import { 
  analyzeBill,
  getFairPriceEstimate,
  findBestLabOptions 
} from './billAnalyzer.js';

import { 
  recommendInsurance,
  calculatePremium,
  analyzeCoverageGaps,
  getInsuranceBuyingGuide
} from './insuranceRecommender.js';

import { 
  explainTestValue,
  explainCondition,
  generateSimpleSummary 
} from './eli10Explainer.js';

/**
 * Extract test parameters from report text
 * @param {string} text - Extracted text from report
 * @returns {Array} - Extracted parameters
 */
const extractParameters = (text) => {
  const parameters = [];
  const lines = text.split('\n');
  
  // Pattern to match test name, value, and unit
  const patterns = [
    // Pattern: Test Name ... Value Unit
    /([A-Za-z\s\/\(\)-]+?)\s+[:\.]?\s*(\d+\.?\d*)\s*([a-zA-Z\/\%μµ]+)/i,
    // Pattern: Test Name Value (without unit)
    /([A-Za-z\s\/\(\)-]+?)\s+[:\.]?\s*(\d+\.?\d*)\s*(?![a-zA-Z])/,
    // Pattern for ranges like "13.5 - 17.5"
    /([A-Za-z\s\/\(\)-]+?)\s+[:\.]?\s*(\d+\.?\d*)\s*[-–]\s*(\d+\.?\d*)/
  ];
  
  lines.forEach(line => {
    // Clean the line
    const cleanLine = line.trim();
    if (cleanLine.length < 3) return;
    
    // Try to match known test parameters
    Object.keys(ALL_TEST_RANGES).forEach(key => {
      const test = ALL_TEST_RANGES[key];
      const testNameLower = test.name.toLowerCase();
      const lineLower = cleanLine.toLowerCase();
      
      // Check if line contains this test name
      if (lineLower.includes(testNameLower) || 
          lineLower.includes(key.replace(/_/g, ' '))) {
        
        // Extract numeric value
        const valueMatch = cleanLine.match(/(\d+\.?\d*)/);
        if (valueMatch) {
          const value = parseFloat(valueMatch[1]);
          
          // Try to extract unit
          const unitMatch = cleanLine.match(/(mg\/dL|g\/dL|U\/L|%|μg\/dL|ng\/mL|mIU\/L|mEq\/L|million\/μL|\/μL|mm\/hr|pg|fL|ratio)/i);
          const unit = unitMatch ? unitMatch[1] : (test.unit || '');
          
          parameters.push({
            key: key,
            name: test.name,
            value: value,
            unit: unit,
            line: cleanLine
          });
        }
      }
    });
  });
  
  return parameters;
};

/**
 * Perform comprehensive medical analysis
 * @param {Object} data - Analysis data
 * @returns {Object} - Complete analysis results
 */
export const performComprehensiveAnalysis = async (data) => {
  const { text, patientData, fileName } = data;
  
  // Extract patient info
  const { name, age, gender, symptoms = [] } = patientData || {};
  
  // Step 1: Extract parameters from report
  const extractedParams = extractParameters(text);
  
  // Step 2: Analyze each parameter against reference ranges
  const parameterAnalysis = analyzeParameters(extractedParams, gender);
  
  // Step 3: Analyze symptoms
  const symptomAnalysis = analyzeSymptoms(symptoms);
  
  // Step 4: Determine overall risk level
  const riskLevel = determineRiskLevel(parameterAnalysis, symptomAnalysis);
  
  // Step 5: Generate conditions based on findings
  const conditions = generateConditions(parameterAnalysis, symptomAnalysis);
  
  // Step 6: Generate recommendations
  const recommendations = generateRecommendations(parameterAnalysis, conditions, age, gender);
  
  // Step 7: Generate ELI10 explanations
  const eli10Explanations = generateELI10Content(parameterAnalysis, conditions);
  
  // Step 8: Generate insurance recommendations
  const insuranceRecommendations = recommendInsurance({
    age: parseInt(age) || 30,
    gender: gender || 'male',
    conditions: conditions.map(c => c.name),
    riskLevel: riskLevel.level
  });
  
  // Step 9: Calculate confidence score
  const confidence = calculateConfidence(extractedParams, text);
  
  return {
    summary: generateSummary(parameterAnalysis, conditions, riskLevel),
    simpleSummary: generateSimpleSummary({ riskLevel: riskLevel.level, abnormalCount: parameterAnalysis.abnormal.length, conditions }),
    riskScore: riskLevel.score,
    riskLevel: riskLevel.level,
    confidence: confidence,
    fileName: fileName,
    
    // Detailed findings
    keyFindings: parameterAnalysis.abnormal.map(p => ({
      parameter: p.name,
      value: `${p.value} ${p.unit}`,
      status: p.status.status,
      severity: p.status.severity,
      referenceRange: p.referenceRange,
      interpretation: p.status.message,
      action: p.status.action
    })),
    
    // All parameters
    allParameters: parameterAnalysis.all.map(p => ({
      parameter: p.name,
      value: `${p.value} ${p.unit}`,
      status: p.status.status,
      referenceRange: p.referenceRange
    })),
    
    // Conditions
    conditions: conditions,
    
    // Symptom analysis
    symptomAnalysis: {
      providedSymptoms: symptoms,
      potentialConditions: symptomAnalysis,
      urgency: getUrgencyLevel(symptoms, symptomAnalysis)
    },
    
    // Recommendations
    recommendations: {
      immediate: recommendations.immediate,
      lifestyle: recommendations.lifestyle,
      followUp: recommendations.followUp,
      tests: getRecommendedTests(symptoms, symptomAnalysis)
    },
    
    // ELI10 Explanations
    eli10: eli10Explanations,
    
    // Insurance
    insurance: {
      recommendations: insuranceRecommendations,
      buyingGuide: getInsuranceBuyingGuide({ age: parseInt(age) || 30 })
    },
    
    // Red flags
    redFlags: generateRedFlags(parameterAnalysis, conditions, symptoms),
    
    // Lifestyle suggestions
    lifestyleSuggestions: generateLifestyleSuggestions(parameterAnalysis, conditions, age)
  };
};

/**
 * Analyze parameters against reference ranges
 * @param {Array} parameters - Extracted parameters
 * @param {string} gender - Patient gender
 * @returns {Object} - Analysis results
 */
const analyzeParameters = (parameters, gender) => {
  const all = [];
  const abnormal = [];
  const critical = [];
  
  parameters.forEach(param => {
    const status = checkValueStatus(param.key, param.value, gender);
    const refRange = getReferenceRange(param.key, gender);
    
    const analysis = {
      ...param,
      status: status,
      referenceRange: refRange ? 
        `${refRange.range.min || '0'}-${refRange.range.max || '∞'} ${refRange.unit}` : 
        'Reference range not available'
    };
    
    all.push(analysis);
    
    if (status.severity !== 'normal') {
      abnormal.push(analysis);
      
      if (status.severity === 'critical') {
        critical.push(analysis);
      }
    }
  });
  
  return { all, abnormal, critical };
};

/**
 * Determine overall risk level
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} symptomAnalysis - Symptom analysis
 * @returns {Object} - Risk level and score
 */
const determineRiskLevel = (parameterAnalysis, symptomAnalysis) => {
  let score = 0;
  
  // Score from abnormal parameters
  parameterAnalysis.abnormal.forEach(p => {
    if (p.status.severity === 'critical') score += 30;
    else if (p.status.severity === 'moderate') score += 15;
    else if (p.status.severity === 'mild') score += 5;
  });
  
  // Score from symptoms
  symptomAnalysis.forEach(s => {
    if (s.urgency === 'critical') score += 25;
    else if (s.urgency === 'high') score += 15;
    else if (s.urgency === 'medium') score += 8;
    else score += 3;
  });
  
  // Determine level
  let level = 'low';
  if (score >= 70) level = 'critical';
  else if (score >= 50) level = 'high';
  else if (score >= 25) level = 'medium';
  
  return { score: Math.min(score, 100), level };
};

/**
 * Generate conditions based on findings
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} symptomAnalysis - Symptom analysis
 * @returns {Array} - Potential conditions
 */
const generateConditions = (parameterAnalysis, symptomAnalysis) => {
  const conditions = [];
  
  // Add conditions from symptom analysis
  symptomAnalysis.forEach(s => {
    conditions.push({
      name: s.name,
      likelihood: s.likelihood,
      confidence: s.confidence,
      source: 'symptom_analysis',
      matchingSymptoms: s.matchingSymptoms
    });
  });
  
  // Add conditions based on abnormal parameters
  parameterAnalysis.abnormal.forEach(p => {
    const conditionFromParam = getConditionFromParameter(p);
    if (conditionFromParam) {
      const existing = conditions.find(c => c.name === conditionFromParam.name);
      if (!existing) {
        conditions.push(conditionFromParam);
      } else {
        // Boost confidence if both symptoms and parameters suggest same condition
        existing.confidence = Math.min(95, existing.confidence + 10);
        existing.likelihood = 'High';
      }
    }
  });
  
  return conditions.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
};

/**
 * Get condition from parameter abnormality
 * @param {Object} param - Parameter analysis
 * @returns {Object|null} - Condition or null
 */
const getConditionFromParameter = (param) => {
  const conditionMap = {
    'hemoglobin': { name: 'Anemia', low: true },
    'fasting_glucose': { name: 'Diabetes', high: true },
    'hba1c': { name: 'Diabetes', high: true },
    'total_cholesterol': { name: 'High Cholesterol', high: true },
    'ldl': { name: 'High Cholesterol', high: true },
    'triglycerides': { name: 'High Triglycerides', high: true },
    'tsh': { name: 'Thyroid Disorder', both: true },
    'creatinine': { name: 'Kidney Dysfunction', high: true },
    'sgpt_alt': { name: 'Liver Dysfunction', high: true },
    'bilirubin_total': { name: 'Jaundice', high: true },
    'vitamin_d': { name: 'Vitamin D Deficiency', low: true },
    'vitamin_b12': { name: 'Vitamin B12 Deficiency', low: true },
    'ferritin': { name: 'Iron Deficiency', low: true }
  };
  
  const mapping = conditionMap[param.key];
  if (!mapping) return null;
  
  const isMatch = (mapping.low && param.status.status.includes('Low')) ||
                  (mapping.high && param.status.status.includes('High')) ||
                  (mapping.both);
  
  if (isMatch) {
    return {
      name: mapping.name,
      likelihood: param.status.severity === 'critical' ? 'High' : 'Medium',
      confidence: param.status.severity === 'critical' ? 85 : 65,
      source: 'lab_analysis',
      matchingParameter: param.name
    };
  }
  
  return null;
};

/**
 * Generate recommendations
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} conditions - Potential conditions
 * @param {number} age - Patient age
 * @param {string} gender - Patient gender
 * @returns {Object} - Recommendations
 */
const generateRecommendations = (parameterAnalysis, conditions, age, gender) => {
  const immediate = [];
  const lifestyle = [];
  const followUp = [];
  
  // Immediate recommendations
  if (parameterAnalysis.critical.length > 0) {
    immediate.push({
      priority: 'urgent',
      text: 'Consult a doctor immediately due to critical values',
      reason: 'Critical parameters detected'
    });
  }
  
  if (conditions.some(c => c.name === 'Diabetes' || c.name === 'High Cholesterol')) {
    immediate.push({
      priority: 'high',
      text: 'Schedule appointment with physician for lifestyle disease management',
      reason: 'Risk of metabolic conditions'
    });
  }
  
  // Lifestyle recommendations
  if (parameterAnalysis.abnormal.some(p => p.key.includes('cholesterol') || p.key.includes('triglycerides'))) {
    lifestyle.push('Reduce intake of fried and fatty foods');
    lifestyle.push('Increase physical activity to 30 minutes daily');
    lifestyle.push('Eat more fiber-rich foods like oats and vegetables');
  }
  
  if (parameterAnalysis.abnormal.some(p => p.key.includes('glucose') || p.key.includes('hba1c'))) {
    lifestyle.push('Reduce sugar and refined carbohydrate intake');
    lifestyle.push('Exercise regularly to improve insulin sensitivity');
    lifestyle.push('Monitor blood sugar levels as recommended');
  }
  
  if (parameterAnalysis.abnormal.some(p => p.key === 'hemoglobin' || p.key === 'ferritin')) {
    lifestyle.push('Eat iron-rich foods like spinach, lentils, and jaggery');
    lifestyle.push('Take vitamin C with iron-rich meals for better absorption');
    lifestyle.push('Avoid tea or coffee immediately after meals');
  }
  
  // Follow-up recommendations
  followUp.push('Repeat tests in 3 months to monitor progress');
  
  if (age > 40) {
    followUp.push('Annual comprehensive health checkup recommended');
  }
  
  if (conditions.length > 0) {
    followUp.push(`Consult specialist for: ${conditions.slice(0, 2).map(c => c.name).join(', ')}`);
  }
  
  return { immediate, lifestyle, followUp };
};

/**
 * Generate ELI10 content
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} conditions - Potential conditions
 * @returns {Object} - ELI10 explanations
 */
const generateELI10Content = (parameterAnalysis, conditions) => {
  const explanations = {
    abnormalParameters: [],
    conditions: [],
    summary: ''
  };
  
  // Explain abnormal parameters
  parameterAnalysis.abnormal.slice(0, 3).forEach(p => {
    explanations.abnormalParameters.push({
      name: p.name,
      explanation: explainTestValue(p.name, p.value, p.status.status.includes('High') ? 'high' : 'low')
    });
  });
  
  // Explain conditions
  conditions.slice(0, 2).forEach(c => {
    explanations.conditions.push({
      name: c.name,
      explanation: explainCondition(c.name)
    });
  });
  
  return explanations;
};

/**
 * Generate red flags
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} conditions - Conditions
 * @param {Array} symptoms - Symptoms
 * @returns {Array} - Red flags
 */
const generateRedFlags = (parameterAnalysis, conditions, symptoms) => {
  const redFlags = [];
  
  // Critical parameters
  parameterAnalysis.critical.forEach(p => {
    redFlags.push({
      severity: 'critical',
      message: `${p.name} is critically ${p.status.status.toLowerCase()}: ${p.value} ${p.unit}`,
      action: 'Seek immediate medical attention'
    });
  });
  
  // Dangerous combinations
  if (conditions.some(c => c.name === 'Diabetes') && 
      conditions.some(c => c.name === 'High Cholesterol')) {
    redFlags.push({
      severity: 'high',
      message: 'Combination of diabetes and high cholesterol significantly increases heart disease risk',
      action: 'Urgent lifestyle modification and medical consultation required'
    });
  }
  
  // Symptom-based red flags
  const criticalSymptoms = ['chest pain', 'shortness of breath', 'severe headache', 'blood in urine'];
  const matchedCritical = symptoms.filter(s => 
    criticalSymptoms.some(cs => s.toLowerCase().includes(cs))
  );
  
  if (matchedCritical.length > 0) {
    redFlags.push({
      severity: 'high',
      message: `Critical symptoms reported: ${matchedCritical.join(', ')}`,
      action: 'Seek immediate medical evaluation'
    });
  }
  
  return redFlags;
};

/**
 * Generate lifestyle suggestions
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} conditions - Conditions
 * @param {number} age - Patient age
 * @returns {Array} - Lifestyle suggestions
 */
const generateLifestyleSuggestions = (parameterAnalysis, conditions, age) => {
  const suggestions = [];
  
  // Diet suggestions
  if (parameterAnalysis.abnormal.length > 0) {
    suggestions.push({
      category: 'Diet',
      suggestions: [
        'Eat a balanced diet with plenty of vegetables and fruits',
        'Reduce processed and packaged foods',
        'Stay hydrated with 8-10 glasses of water daily',
        'Limit salt intake to control blood pressure'
      ]
    });
  }
  
  // Exercise suggestions
  suggestions.push({
    category: 'Exercise',
    suggestions: [
      'Aim for 30 minutes of moderate exercise 5 days a week',
      'Include both cardio and strength training',
      'Take stairs instead of elevator when possible',
      'Consider yoga for stress management'
    ]
  });
  
  // Sleep and stress
  suggestions.push({
    category: 'Sleep & Stress',
    suggestions: [
      'Get 7-8 hours of quality sleep daily',
      'Practice meditation or deep breathing',
      'Take regular breaks from work',
      'Maintain work-life balance'
    ]
  });
  
  // Age-specific
  if (age > 40) {
    suggestions.push({
      category: 'Age-Specific',
      suggestions: [
        'Regular health screenings every 6-12 months',
        'Monitor blood pressure and blood sugar regularly',
        'Consider bone density test if over 50',
        'Stay socially active and mentally engaged'
      ]
    });
  }
  
  return suggestions;
};

/**
 * Generate summary
 * @param {Object} parameterAnalysis - Parameter analysis
 * @param {Array} conditions - Conditions
 * @param {Object} riskLevel - Risk level
 * @returns {string} - Summary text
 */
const generateSummary = (parameterAnalysis, conditions, riskLevel) => {
  const parts = [];
  
  // Parameter summary
  if (parameterAnalysis.abnormal.length === 0) {
    parts.push('All tested parameters are within normal ranges.');
  } else {
    parts.push(`${parameterAnalysis.abnormal.length} parameter(s) showed abnormal values.`);
    
    if (parameterAnalysis.critical.length > 0) {
      parts.push(`${parameterAnalysis.critical.length} critical value(s) require immediate attention.`);
    }
  }
  
  // Condition summary
  if (conditions.length > 0) {
    parts.push(`Based on analysis, ${conditions.length} potential condition(s) identified: ${conditions.slice(0, 3).map(c => c.name).join(', ')}.`);
  }
  
  // Risk summary
  parts.push(`Overall health risk level: ${riskLevel.level.toUpperCase()} (${riskLevel.score}/100).`);
  
  return parts.join(' ');
};

/**
 * Calculate confidence score
 * @param {Array} extractedParams - Extracted parameters
 * @param {string} text - Original text
 * @returns {number} - Confidence score (0-100)
  */
const calculateConfidence = (extractedParams, text) => {
  let score = 50; // Base score
  
  // More parameters = higher confidence
  score += Math.min(30, extractedParams.length * 5);
  
  // Longer text with more medical terms = higher confidence
  const medicalTerms = ['hemoglobin', 'glucose', 'cholesterol', 'creatinine', 'liver', 'kidney'];
  const foundTerms = medicalTerms.filter(term => text.toLowerCase().includes(term));
  score += foundTerms.length * 3;
  
  return Math.min(95, score);
};

export default {
  performComprehensiveAnalysis,
  extractParameters,
  analyzeParameters
};
