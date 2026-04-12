/**
 * Medical Text Parser
 * Extracts symptoms, medical terms, and lab values from medical reports
 */

// Medical symptom keywords to detect in reports
const SYMPTOM_KEYWORDS = [
  'fever', 'cough', 'pain', 'headache', 'fatigue', 'weakness', 'nausea', 'vomiting',
  'diarrhea', 'constipation', 'dizziness', 'shortness of breath', 'breathlessness',
  'chest pain', 'abdominal pain', 'back pain', 'joint pain', 'muscle pain',
  'sore throat', 'runny nose', 'congestion', 'sneezing', 'chills', 'sweating',
  'loss of appetite', 'weight loss', 'weight gain', 'insomnia', 'sleepiness',
  'palpitations', 'swelling', 'edema', 'rash', 'itching', 'bruising', 'bleeding',
  'numbness', 'tingling', 'blurred vision', 'double vision', 'hearing loss',
  'difficulty swallowing', 'heartburn', 'indigestion', 'bloating', 'cramping'
];

// Lab test patterns with units
const LAB_PATTERNS = [
  // Glucose
  { name: 'glucose', pattern: /glucose[\s:]*(\d+\.?\d*)\s*(mg\/dl|mmol\/l)?/i, unit: 'mg/dL' },
  { name: 'fasting_glucose', pattern: /fasting[\s\w]*glucose[\s:]*(\d+\.?\d*)\s*(mg\/dl|mmol\/l)?/i, unit: 'mg/dL' },
  { name: 'random_glucose', pattern: /random[\s\w]*glucose[\s:]*(\d+\.?\d*)\s*(mg\/dl|mmol\/l)?/i, unit: 'mg/dL' },
  
  // Hemoglobin
  { name: 'hemoglobin', pattern: /hemoglobin[\s:]*(\d+\.?\d*)\s*(g\/dl|gm%)?/i, unit: 'g/dL' },
  { name: 'hb', pattern: /\bhb[\s:]*(\d+\.?\d*)\s*(g\/dl)?/i, unit: 'g/dL' },
  
  // Blood counts
  { name: 'rbc', pattern: /rbc[\s:]*(\d+\.?\d*)\s*(million)?/i, unit: 'million/μL' },
  { name: 'wbc', pattern: /wbc[\s:]*(\d+\.?\d*)\s*(\/μl|cells)?/i, unit: '/μL' },
  { name: 'platelets', pattern: /platelet[\s:]*(\d+\.?\d*)\s*(\/μl)?/i, unit: '/μL' },
  
  // Cholesterol
  { name: 'total_cholesterol', pattern: /total[\s\w]*cholesterol[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'hdl', pattern: /hdl[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'ldl', pattern: /ldl[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'triglycerides', pattern: /triglyceride[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  
  // Kidney function
  { name: 'creatinine', pattern: /creatinine[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'bun', pattern: /\bbun[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'urea', pattern: /urea[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  
  // Liver function
  { name: 'sgpt', pattern: /sgpt|alt[\s:]*(\d+\.?\d*)\s*(u\/l)?/i, unit: 'U/L' },
  { name: 'sgot', pattern: /sgot|ast[\s:]*(\d+\.?\d*)\s*(u\/l)?/i, unit: 'U/L' },
  { name: 'bilirubin', pattern: /bilirubin[\s:]*(\d+\.?\d*)\s*(mg\/dl)?/i, unit: 'mg/dL' },
  { name: 'alkaline_phosphatase', pattern: /alkaline[\s\w]*phosphatase[\s:]*(\d+\.?\d*)\s*(u\/l)?/i, unit: 'U/L' },
  
  // Thyroid
  { name: 'tsh', pattern: /tsh[\s:]*(\d+\.?\d*)\s*(miu\/l|μiu\/ml)?/i, unit: 'mIU/L' },
  { name: 't3', pattern: /\bt3[\s:]*(\d+\.?\d*)\s*(ng\/dl|pg\/ml)?/i, unit: 'ng/dL' },
  { name: 't4', pattern: /\bt4[\s:]*(\d+\.?\d*)\s*(μg\/dl)?/i, unit: 'μg/dL' },
  
  // Vitamins
  { name: 'vitamin_d', pattern: /vitamin\s*d[\s:]*(\d+\.?\d*)\s*(ng\/ml)?/i, unit: 'ng/mL' },
  { name: 'vitamin_b12', pattern: /vitamin\s*b12[\s:]*(\d+\.?\d*)\s*(pg\/ml)?/i, unit: 'pg/mL' },
  
  // Blood pressure
  { name: 'systolic_bp', pattern: /bp[\s:]*(\d+)\s*\/\s*\d+/i, unit: 'mmHg' },
  { name: 'diastolic_bp', pattern: /bp[\s:]*\d+\s*\/\s*(\d+)/i, unit: 'mmHg' }
];

// Medical condition keywords
const CONDITION_KEYWORDS = [
  'diabetes', 'hypertension', 'anemia', 'hypothyroidism', 'hyperthyroidism',
  'infection', 'inflammation', 'abnormal', 'elevated', 'decreased', 'low', 'high'
];

/**
 * Clean and normalize extracted text
 * @param {string} text - Raw extracted text
 * @returns {string} - Cleaned text
 */
const cleanText = (text) => {
  if (!text) return '';
  
  return text
    .replace(/\s+/g, ' ')           // Normalize whitespace
    .replace(/[^\w\s.,;:()\-\/%]/g, '') // Remove special chars except medical separators
    .toLowerCase()
    .trim();
};

/**
 * Extract symptoms from text
 * @param {string} text - Medical report text
 * @returns {Array} - Detected symptoms
 */
const extractSymptomsFromText = (text) => {
  const detectedSymptoms = [];
  const cleanedText = cleanText(text);
  
  SYMPTOM_KEYWORDS.forEach(symptom => {
    // Check for exact match or word boundary match
    const pattern = new RegExp(`\\b${symptom}\\b`, 'i');
    if (pattern.test(cleanedText)) {
      detectedSymptoms.push(symptom);
    }
  });
  
  return [...new Set(detectedSymptoms)]; // Remove duplicates
};

/**
 * Extract lab values from text
 * @param {string} text - Medical report text
 * @returns {Object} - Extracted lab values
 */
const extractLabValues = (text) => {
  const labValues = {};
  
  LAB_PATTERNS.forEach(({ name, pattern, unit }) => {
    const matches = text.match(pattern);
    if (matches && matches[1]) {
      const value = parseFloat(matches[1]);
      if (!isNaN(value)) {
        labValues[name] = {
          value: value,
          unit: unit,
          raw: matches[0]
        };
      }
    }
  });
  
  return labValues;
};

/**
 * Extract medical conditions mentioned
 * @param {string} text - Medical report text
 * @returns {Array} - Detected conditions
 */
const extractConditions = (text) => {
  const detectedConditions = [];
  const cleanedText = cleanText(text);
  
  CONDITION_KEYWORDS.forEach(condition => {
    const pattern = new RegExp(`\\b${condition}\\b`, 'i');
    if (pattern.test(cleanedText)) {
      detectedConditions.push(condition);
    }
  });
  
  return [...new Set(detectedConditions)];
};

/**
 * Apply rule-based analysis on extracted lab values
 * @param {Object} labValues - Extracted lab values
 * @returns {Array} - Rule-based findings
 */
const applyLabRules = (labValues) => {
  const findings = [];
  
  // Glucose rules
  if (labValues.glucose || labValues.fasting_glucose) {
    const glucose = labValues.glucose?.value || labValues.fasting_glucose?.value;
    if (glucose > 180) {
      findings.push({
        condition: 'High Blood Sugar',
        severity: 'high',
        value: glucose,
        reasoning: `Glucose level ${glucose} mg/dL is significantly elevated`,
        recommendation: 'Diabetes screening recommended'
      });
    } else if (glucose > 125) {
      findings.push({
        condition: 'Elevated Blood Sugar',
        severity: 'medium',
        value: glucose,
        reasoning: `Glucose level ${glucose} mg/dL is above normal`,
        recommendation: 'Monitor blood sugar levels'
      });
    }
  }
  
  // Hemoglobin rules
  if (labValues.hemoglobin || labValues.hb) {
    const hb = labValues.hemoglobin?.value || labValues.hb?.value;
    if (hb < 10) {
      findings.push({
        condition: 'Severe Anemia',
        severity: 'high',
        value: hb,
        reasoning: `Hemoglobin ${hb} g/dL is critically low`,
        recommendation: 'Immediate medical attention and iron supplementation'
      });
    } else if (hb < 12) {
      findings.push({
        condition: 'Anemia',
        severity: 'medium',
        value: hb,
        reasoning: `Hemoglobin ${hb} g/dL is below normal`,
        recommendation: 'Iron studies and dietary modifications'
      });
    }
  }
  
  // Cholesterol rules
  if (labValues.total_cholesterol) {
    const chol = labValues.total_cholesterol.value;
    if (chol > 240) {
      findings.push({
        condition: 'High Cholesterol',
        severity: 'high',
        value: chol,
        reasoning: `Total cholesterol ${chol} mg/dL is high`,
        recommendation: 'Lifestyle changes and lipid management'
      });
    }
  }
  
  // WBC rules
  if (labValues.wbc) {
    const wbc = labValues.wbc.value;
    if (wbc > 11000) {
      findings.push({
        condition: 'Possible Infection',
        severity: 'medium',
        value: wbc,
        reasoning: `WBC ${wbc} suggests possible infection or inflammation`,
        recommendation: 'Further infection workup if symptomatic'
      });
    }
  }
  
  // TSH rules
  if (labValues.tsh) {
    const tsh = labValues.tsh.value;
    if (tsh > 4.5) {
      findings.push({
        condition: 'Hypothyroidism (Possible)',
        severity: 'medium',
        value: tsh,
        reasoning: `TSH ${tsh} mIU/L is elevated`,
        recommendation: 'Thyroid function evaluation'
      });
    } else if (tsh < 0.4) {
      findings.push({
        condition: 'Hyperthyroidism (Possible)',
        severity: 'medium',
        value: tsh,
        reasoning: `TSH ${tsh} mIU/L is low`,
        recommendation: 'Thyroid function evaluation'
      });
    }
  }
  
  return findings;
};

/**
 * Main parser function - analyzes medical report text comprehensively
 * @param {string} text - Raw extracted text from file
 * @returns {Object} - Structured analysis of the text
 */
export const parseMedicalText = (text) => {
  console.log('\n========== MEDICAL TEXT PARSER ==========');
  console.log('Input text length:', text?.length || 0);
  
  if (!text || text.trim().length === 0) {
    console.log('❌ No text provided to parser');
    return {
      success: false,
      error: 'No text provided',
      extractedText: '',
      detectedSymptoms: [],
      detectedValues: {},
      detectedConditions: [],
      ruleBasedFindings: []
    };
  }
  
  // Step 1: Clean the text
  const cleanedText = cleanText(text);
  console.log('Cleaned text length:', cleanedText.length);
  
  // Step 2: Extract symptoms
  const detectedSymptoms = extractSymptomsFromText(text);
  console.log('Detected symptoms:', detectedSymptoms);
  
  // Step 3: Extract lab values
  const detectedValues = extractLabValues(text);
  console.log('Detected lab values:', Object.keys(detectedValues));
  
  // Step 4: Extract conditions
  const detectedConditions = extractConditions(text);
  console.log('Detected conditions:', detectedConditions);
  
  // Step 5: Apply rule-based analysis
  const ruleBasedFindings = applyLabRules(detectedValues);
  console.log('Rule-based findings:', ruleBasedFindings.length);
  
  // Step 6: Create summary
  const summary = generateSummary(detectedSymptoms, detectedValues, ruleBasedFindings);
  
  console.log('========================================\n');
  
  return {
    success: true,
    extractedText: cleanedText.substring(0, 2000), // First 2000 chars for AI
    fullText: cleanedText,
    detectedSymptoms,
    detectedValues,
    detectedConditions,
    ruleBasedFindings,
    summary,
    metadata: {
      originalLength: text.length,
      cleanedLength: cleanedText.length,
      symptomsFound: detectedSymptoms.length,
      valuesFound: Object.keys(detectedValues).length,
      findingsCount: ruleBasedFindings.length
    }
  };
};

/**
 * Generate a summary of the parsed data
 * @param {Array} symptoms - Detected symptoms
 * @param {Object} values - Lab values
 * @param {Array} findings - Rule-based findings
 * @returns {string} - Summary text
 */
const generateSummary = (symptoms, values, findings) => {
  const parts = [];
  
  if (symptoms.length > 0) {
    parts.push(`Symptoms mentioned: ${symptoms.slice(0, 5).join(', ')}`);
  }
  
  if (Object.keys(values).length > 0) {
    parts.push(`Lab values extracted: ${Object.keys(values).length} parameters`);
  }
  
  if (findings.length > 0) {
    const highSeverity = findings.filter(f => f.severity === 'high');
    if (highSeverity.length > 0) {
      parts.push(`⚠️ ${highSeverity.length} high severity finding(s) detected`);
    }
  }
  
  return parts.join('. ') || 'Medical report parsed successfully';
};

/**
 * Merge user symptoms with file-extracted symptoms
 * @param {Array} userSymptoms - Symptoms from user input
 * @param {Array} fileSymptoms - Symptoms extracted from file
 * @returns {Array} - Merged unique symptoms
 */
export const mergeSymptoms = (userSymptoms, fileSymptoms) => {
  const merged = new Set();
  
  // Add user symptoms
  (userSymptoms || []).forEach(s => merged.add(s.toLowerCase().trim()));
  
  // Add file symptoms
  (fileSymptoms || []).forEach(s => merged.add(s.toLowerCase().trim()));
  
  return Array.from(merged);
};

/**
 * Format extracted data for AI input
 * @param {Object} parsedData - Data from parseMedicalText
 * @param {Object} patientData - User-provided patient info
 * @returns {string} - Formatted text for AI
 */
export const formatForAI = (parsedData, patientData = {}) => {
  const lines = [];
  
  lines.push('=== MEDICAL REPORT ANALYSIS ===\n');
  
  // Patient info
  if (patientData.age || patientData.gender) {
    lines.push('Patient Information:');
    if (patientData.age) lines.push(`- Age: ${patientData.age}`);
    if (patientData.gender) lines.push(`- Gender: ${patientData.gender}`);
    lines.push('');
  }
  
  // Symptoms
  if (parsedData.detectedSymptoms?.length > 0) {
    lines.push('Symptoms Detected in Report:');
    parsedData.detectedSymptoms.forEach(s => lines.push(`- ${s}`));
    lines.push('');
  }
  
  // Lab values
  if (Object.keys(parsedData.detectedValues || {}).length > 0) {
    lines.push('Lab Values Extracted:');
    Object.entries(parsedData.detectedValues).forEach(([key, data]) => {
      lines.push(`- ${key}: ${data.value} ${data.unit}`);
    });
    lines.push('');
  }
  
  // Rule-based findings
  if (parsedData.ruleBasedFindings?.length > 0) {
    lines.push('Automated Analysis Findings:');
    parsedData.ruleBasedFindings.forEach(f => {
      lines.push(`- ${f.condition} (${f.severity}): ${f.reasoning}`);
    });
    lines.push('');
  }
  
  // Raw text excerpt
  lines.push('Report Text Excerpt:');
  lines.push(parsedData.extractedText?.substring(0, 1000) || 'No text available');
  
  return lines.join('\n');
};

export default {
  parseMedicalText,
  mergeSymptoms,
  formatForAI,
  cleanText
};
