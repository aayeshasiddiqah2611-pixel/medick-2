/**
 * File-Aware Analysis Engine
 * Merges user symptoms with file-extracted data for comprehensive analysis
 */

import { parseMedicalTextAsync, mergeSymptoms, formatForAI } from './medicalTextParser.js';
import { analyzeSymptomsWithAI, performHybridAnalysis } from './improvedAiService.js';
import { performImprovedAnalysis } from './improvedSymptomAnalyzer.js';
import { getReferenceRange, checkValueStatus } from './medicalKnowledgeBase.js';
import { explainTestValue, explainCondition } from './eli10Explainer.js';
import { recommendInsurance, getInsuranceBuyingGuide } from './insuranceRecommender.js';
import { TEST_COST_DATABASE } from './billAnalyzer.js';
import { generateHomeRemedies } from './homeRemediesEngine.js';

/**
 * Perform complete file-aware analysis
 * @param {Object} params - Analysis parameters
 * @param {string} params.fileText - Extracted text from uploaded file
 * @param {Array} params.userSymptoms - Symptoms provided by user
 * @param {Object} params.patientData - Patient information (age, gender, etc.)
 * @param {string} params.fileName - Original file name
 * @param {boolean} params.useAI - Whether to use AI analysis
 * @returns {Object} - Comprehensive analysis results
 */
export const performFileAwareAnalysis = async ({
  fileText,
  userSymptoms = [],
  patientData = {},
  fileName,
  useAI = true
}) => {
  console.log('\n##########################################');
  console.log('### FILE-AWARE ANALYSIS ENGINE START ###');
  console.log('##########################################');
  console.log('File:', fileName);
  console.log('User symptoms:', userSymptoms);
  console.log('Patient data:', JSON.stringify(patientData));
  console.log('Use AI:', useAI);
  
  // Step 1: Parse the medical file text
  console.log('\n--- STEP 1: Parsing Medical File ---');
  let fileAnalysis = null;
  if (fileText && fileText.trim().length > 0) {
    fileAnalysis = await parseMedicalTextAsync(fileText);
    console.log('File parsing success:', fileAnalysis.success);
    console.log('Symptoms from file:', fileAnalysis.detectedSymptoms?.length || 0);
    console.log('Lab values found:', Object.keys(fileAnalysis.detectedValues || {}).length);
    console.log('Rule-based findings:', fileAnalysis.ruleBasedFindings?.length || 0);
  } else {
    console.log('⚠️ No file text provided');
  }
  
  // Step 2: Merge user symptoms with file-extracted symptoms
  console.log('\n--- STEP 2: Merging Symptoms ---');
  const mergedSymptoms = mergeSymptoms(
    userSymptoms,
    fileAnalysis?.detectedSymptoms || []
  );
  console.log('User symptoms:', userSymptoms.length);
  console.log('File symptoms:', fileAnalysis?.detectedSymptoms?.length || 0);
  console.log('Merged symptoms:', mergedSymptoms.length);
  console.log('Merged list:', mergedSymptoms);
  
  // Step 3: Analyze lab values from file
  console.log('\n--- STEP 3: Analyzing Lab Values ---');
  const labAnalysis = analyzeLabValues(
    fileAnalysis?.detectedValues || {},
    patientData.gender
  );
  console.log('Lab parameters analyzed:', labAnalysis.length);
  
  // Step 4: Build comprehensive input for analysis
  console.log('\n--- STEP 4: Building Analysis Input ---');
  const analysisInput = buildAnalysisInput({
    userSymptoms,
    fileSymptoms: fileAnalysis?.detectedSymptoms || [],
    mergedSymptoms,
    labAnalysis,
    fileText: fileAnalysis?.extractedText || fileText,
    patientData,
    fileFindings: fileAnalysis?.ruleBasedFindings || []
  });
  console.log('Analysis input built');
  console.log('Input length:', analysisInput.length, 'characters');
  
  // Step 5: Perform symptom analysis (hybrid: rules + AI)
  console.log('\n--- STEP 5: Performing Symptom Analysis ---');
  let symptomAnalysis;
  try {
    if (useAI) {
      symptomAnalysis = await performHybridAnalysis(mergedSymptoms, patientData);
    } else {
      symptomAnalysis = performImprovedAnalysis(mergedSymptoms, { skipFollowUp: true });
    }
    console.log('Symptom analysis completed');
    console.log('Conditions found:', symptomAnalysis.conditions?.length || 0);
    console.log('Top condition:', symptomAnalysis.conditions?.[0]?.name || 'None');
  } catch (error) {
    console.error('❌ Symptom analysis failed:', error.message);
    symptomAnalysis = {
      status: 'error',
      conditions: [],
      urgency: 'unknown',
      confidence: { overall: 0 }
    };
  }
  
  // Step 6: Merge file-based findings with symptom analysis
  console.log('\n--- STEP 6: Merging File Findings ---');
  const mergedConditions = mergeFileAndSymptomFindings(
    fileAnalysis?.ruleBasedFindings || [],
    symptomAnalysis.conditions || []
  );
  console.log('Total conditions after merge:', mergedConditions.length);
  
  // Step 7: Generate comprehensive summary
  console.log('\n--- STEP 7: Generating Summary ---');
  const summary = generateComprehensiveSummary({
    fileAnalysis,
    symptomAnalysis,
    mergedConditions,
    labAnalysis,
    patientData
  });
  
  // Step 8: Build final response
  console.log('\n--- STEP 8: Building Final Response ---');
  const result = {
    status: 'success',
    summary: summary.text,
    simpleSummary: summary.simple,
    
    // File analysis details
    fileAnalysis: {
      fileName: fileName,
      extractedTextLength: fileText?.length || 0,
      detectedSymptoms: fileAnalysis?.detectedSymptoms || [],
      detectedValues: fileAnalysis?.detectedValues || {},
      ruleBasedFindings: fileAnalysis?.ruleBasedFindings || [],
      usedInAnalysis: true,
      parsingSuccess: fileAnalysis?.success || false
    },
    
    // Symptom analysis
    symptomAnalysis: {
      userSymptoms: userSymptoms,
      fileSymptoms: fileAnalysis?.detectedSymptoms || [],
      mergedSymptoms: mergedSymptoms,
      potentialConditions: mergedConditions,
      urgency: symptomAnalysis.urgency || 'low'
    },
    
    // Lab analysis
    labAnalysis: {
      parameters: labAnalysis,
      abnormalCount: labAnalysis.filter(p => p.status !== 'Normal').length
    },
    
    // Risk assessment
    riskScore: calculateRiskScore(mergedConditions, labAnalysis),
    riskLevel: determineRiskLevel(mergedConditions, labAnalysis, symptomAnalysis.urgency),
    confidence: symptomAnalysis.confidence?.overall || 50,
    
    // Recommendations
    recommendations: generateRecommendations(mergedConditions, labAnalysis, patientData),
    
    // Key findings
    keyFindings: generateKeyFindings(labAnalysis, mergedConditions),
    
    // Red flags
    redFlags: generateRedFlags(labAnalysis, mergedConditions, symptomAnalysis.urgency),

    // Home Remedies (Evidence-Based, using REAL lab values)
    homeRemedies: generateHomeRemedies(
      fileAnalysis?.detectedValues || {}, 
      mergedConditions, 
      patientData
    ),

    // Advanced Features
    eli10: generateELI10Content(labAnalysis, mergedConditions),
    
    insurance: {
      recommendations: recommendInsurance({
        age: parseInt(patientData.age) || 30,
        gender: patientData.gender || 'male',
        conditions: mergedConditions.map(c => c.name),
        riskLevel: determineRiskLevel(mergedConditions, labAnalysis, symptomAnalysis.urgency)
      }),
      buyingGuide: getInsuranceBuyingGuide({ age: parseInt(patientData.age) || 30 })
    },
    
    costComparison: labAnalysis
      .map(lab => {
        const testData = Object.values(TEST_COST_DATABASE || {}).find(v => 
          v.name.toLowerCase().includes(lab.name.toLowerCase()) || 
          lab.name.toLowerCase().includes(v.name.toLowerCase())
        );
        if (!testData) return null;
        const avg = testData.avg;
        return {
          name: lab.name,
          govt: Math.round(avg * 0.25),
          private: avg
        };
      })
      .filter(Boolean),
    
    // Metadata
    metadata: {
      analysisTimestamp: new Date().toISOString(),
      fileProcessed: !!fileText,
      userSymptomsCount: userSymptoms.length,
      fileSymptomsCount: fileAnalysis?.detectedSymptoms?.length || 0,
      totalSymptoms: mergedSymptoms.length,
      labValuesFound: Object.keys(fileAnalysis?.detectedValues || {}).length
    }
  };
  
  console.log('\n##########################################');
  console.log('### FILE-AWARE ANALYSIS COMPLETE ###');
  console.log('##########################################');
  console.log('Final conditions:', result.symptomAnalysis.potentialConditions.length);
  console.log('Risk level:', result.riskLevel);
  console.log('Confidence:', result.confidence + '%');
  console.log('');
  
  return result;
};

/**
 * Analyze lab values against reference ranges
 * @param {Object} labValues - Extracted lab values
 * @param {string} gender - Patient gender
 * @returns {Array} - Analyzed parameters
 */
const analyzeLabValues = (labValues, gender = 'male') => {
  const analysis = [];
  
  Object.entries(labValues).forEach(([key, data]) => {
    const status = checkValueStatus(key, data.value, gender);
    const refRange = getReferenceRange(key, gender);
    
    analysis.push({
      name: refRange?.name || key,
      key: key,
      value: data.value,
      unit: data.unit,
      status: status.status,
      severity: status.severity,
      referenceRange: refRange ? `${refRange.range?.min || '0'}-${refRange.range?.max || '∞'} ${refRange.unit}` : 'N/A',
      interpretation: status.message,
      action: status.action
    });
  });
  
  return analysis.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, moderate: 2, mild: 3, normal: 4 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
};

/**
 * Build comprehensive analysis input
 * @param {Object} params - Input parameters
 * @returns {string} - Formatted input text
 */
const buildAnalysisInput = ({
  userSymptoms,
  fileSymptoms,
  mergedSymptoms,
  labAnalysis,
  fileText,
  patientData,
  fileFindings
}) => {
  const lines = [];
  
  lines.push('=== COMPREHENSIVE MEDICAL ANALYSIS ===\n');
  
  // Patient info
  if (patientData.age || patientData.gender) {
    lines.push('PATIENT INFORMATION:');
    if (patientData.age) lines.push(`- Age: ${patientData.age}`);
    if (patientData.gender) lines.push(`- Gender: ${patientData.gender}`);
    lines.push('');
  }
  
  // Symptoms
  lines.push('SYMPTOMS:');
  lines.push(`- User reported: ${userSymptoms.join(', ') || 'None'}`);
  lines.push(`- From medical report: ${fileSymptoms.join(', ') || 'None'}`);
  lines.push(`- Combined for analysis: ${mergedSymptoms.join(', ')}`);
  lines.push('');
  
  // Lab findings
  if (labAnalysis.length > 0) {
    lines.push('LABORATORY FINDINGS:');
    labAnalysis.forEach(lab => {
      lines.push(`- ${lab.name}: ${lab.value} ${lab.unit} (${lab.status})`);
      if (lab.severity !== 'normal') {
        lines.push(`  ⚠️ ${lab.interpretation}`);
      }
    });
    lines.push('');
  }
  
  // File-based rule findings
  if (fileFindings.length > 0) {
    lines.push('AUTOMATED ANALYSIS FROM REPORT:');
    fileFindings.forEach(finding => {
      lines.push(`- ${finding.condition} (${finding.severity})`);
      lines.push(`  ${finding.reasoning}`);
    });
    lines.push('');
  }
  
  // Report text
  if (fileText) {
    lines.push('MEDICAL REPORT CONTENT:');
    lines.push(fileText.substring(0, 1500));
    if (fileText.length > 1500) {
      lines.push('...[truncated]');
    }
  }
  
  return lines.join('\n');
};

/**
 * Merge file-based findings with symptom-based conditions
 * @param {Array} fileFindings - Findings from file analysis
 * @param {Array} symptomConditions - Conditions from symptom analysis
 * @returns {Array} - Merged conditions
 */
const mergeFileAndSymptomFindings = (fileFindings, symptomConditions) => {
  const merged = new Map();
  
  // Add symptom-based conditions
  symptomConditions.forEach(condition => {
    const key = condition.name.toLowerCase();
    merged.set(key, {
      ...condition,
      sources: ['symptom_analysis']
    });
  });
  
  // Add/merge file-based findings
  fileFindings.forEach(finding => {
    const key = finding.condition.toLowerCase();
    if (merged.has(key)) {
      // Boost existing condition
      const existing = merged.get(key);
      existing.confidence = Math.min(95, existing.confidence + 15);
      existing.sources.push('lab_analysis');
      existing.labEvidence = finding;
    } else {
      // Add new condition from lab
      merged.set(key, {
        name: finding.condition,
        confidence: finding.severity === 'high' ? 80 : 65,
        likelihood: finding.severity === 'high' ? 'High' : 'Medium',
        urgency: finding.severity === 'high' ? 'high' : 'medium',
        reasoning: finding.reasoning,
        recommendation: finding.recommendation,
        sources: ['lab_analysis'],
        labEvidence: finding
      });
    }
  });
  
  return Array.from(merged.values())
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);
};

/**
 * Generate comprehensive summary
 * @param {Object} params - Summary parameters
 * @returns {Object} - Summary text and simple version
 */
const generateComprehensiveSummary = ({
  fileAnalysis,
  symptomAnalysis,
  mergedConditions,
  labAnalysis,
  patientData
}) => {
  const parts = [];
  
  // File analysis summary
  if (fileAnalysis?.success) {
    parts.push(`Medical report analyzed successfully.`);
    
    if (fileAnalysis.detectedSymptoms?.length > 0) {
      parts.push(`Detected ${fileAnalysis.detectedSymptoms.length} symptom(s) in report.`);
    }
    
    if (Object.keys(fileAnalysis.detectedValues || {}).length > 0) {
      parts.push(`Extracted ${Object.keys(fileAnalysis.detectedValues).length} lab value(s).`);
    }
  }
  
  // Condition summary
  if (mergedConditions.length > 0) {
    const topCondition = mergedConditions[0];
    parts.push(`Primary concern: ${topCondition.name} (${topCondition.likelihood} likelihood).`);
  }
  
  // Lab summary
  const abnormalLabs = labAnalysis.filter(l => l.status !== 'Normal');
  if (abnormalLabs.length > 0) {
    parts.push(`${abnormalLabs.length} abnormal lab value(s) detected.`);
  }
  
  const text = parts.join(' ') || 'Analysis completed.';
  
  // Simple version
  const simple = mergedConditions.length > 0
    ? `Based on your medical report, we've identified ${mergedConditions.length} possible condition(s). The most significant is ${mergedConditions[0].name}. Please consult your doctor for a proper diagnosis.`
    : 'Your medical report has been analyzed. No significant issues were detected, but please consult your doctor for confirmation.';
  
  return { text, simple };
};

/**
 * Calculate overall risk score
 * @param {Array} conditions - Detected conditions
 * @param {Array} labAnalysis - Lab analysis results
 * @returns {number} - Risk score (0-100)
 */
const calculateRiskScore = (conditions, labAnalysis) => {
  let score = 0;
  
  // Score from conditions
  conditions.forEach(c => {
    if (c.urgency === 'critical') score += 30;
    else if (c.urgency === 'high') score += 20;
    else if (c.urgency === 'medium') score += 10;
    else score += 5;
  });
  
  // Score from abnormal labs
  labAnalysis.forEach(lab => {
    if (lab.severity === 'critical') score += 25;
    else if (lab.severity === 'high') score += 15;
    else if (lab.severity === 'moderate') score += 8;
  });
  
  return Math.min(100, score);
};

/**
 * Determine overall risk level
 * @param {Array} conditions - Detected conditions
 * @param {Array} labAnalysis - Lab analysis results
 * @param {string} urgency - Symptom-based urgency
 * @returns {string} - Risk level
 */
const determineRiskLevel = (conditions, labAnalysis, urgency) => {
  // Check for critical conditions
  const hasCritical = conditions.some(c => c.urgency === 'critical') ||
                     labAnalysis.some(l => l.severity === 'critical');
  if (hasCritical) return 'Critical';
  
  // Check for high urgency
  const hasHigh = conditions.some(c => c.urgency === 'high') ||
                  labAnalysis.some(l => l.severity === 'high') ||
                  urgency === 'high' ||
                  urgency === 'critical';
  if (hasHigh) return 'High';
  
  // Check for medium
  const hasMedium = conditions.some(c => c.urgency === 'medium') ||
                    labAnalysis.some(l => l.severity === 'moderate');
  if (hasMedium) return 'Medium';
  
  return 'Low';
};

/**
 * Generate recommendations
 * @param {Array} conditions - Detected conditions
 * @param {Array} labAnalysis - Lab analysis results
 * @param {Object} patientData - Patient information
 * @returns {Object} - Recommendations
 */
const generateRecommendations = (conditions, labAnalysis, patientData) => {
  const immediate = [];
  const followUp = [];
  const lifestyle = [];
  
  // Immediate recommendations based on critical findings
  const criticalLabs = labAnalysis.filter(l => l.severity === 'critical');
  if (criticalLabs.length > 0) {
    immediate.push({
      priority: 'urgent',
      text: 'Consult a doctor immediately due to critical lab values',
      reason: `${criticalLabs.map(l => l.name).join(', ')} require immediate attention`
    });
  }
  
  const criticalConditions = conditions.filter(c => c.urgency === 'critical');
  if (criticalConditions.length > 0) {
    immediate.push({
      priority: 'urgent',
      text: 'Seek emergency care',
      reason: `Possible ${criticalConditions.map(c => c.name).join(', ')} detected`
    });
  }
  
  // Follow-up recommendations
  if (conditions.length > 0) {
    followUp.push(`Schedule appointment with physician to discuss: ${conditions.slice(0, 2).map(c => c.name).join(', ')}`);
  }
  
  if (labAnalysis.filter(l => l.status !== 'Normal').length > 0) {
    followUp.push('Repeat abnormal lab tests in 2-4 weeks to monitor trends');
  }
  
  if (patientData.age > 40) {
    followUp.push('Annual comprehensive health checkup recommended');
  }
  
  // Lifestyle recommendations
  const hasDiabetes = conditions.some(c => c.name.toLowerCase().includes('diabetes'));
  const hasHighCholesterol = conditions.some(c => c.name.toLowerCase().includes('cholesterol'));
  
  if (hasDiabetes || hasHighCholesterol) {
    lifestyle.push('Adopt a balanced diet low in sugar and saturated fats');
    lifestyle.push('Engage in regular physical activity (30 min/day)');
  }
  
  if (labAnalysis.some(l => l.key === 'hemoglobin' && l.status === 'Low')) {
    lifestyle.push('Increase iron-rich foods: spinach, lentils, red meat');
    lifestyle.push('Take vitamin C with iron-rich meals for better absorption');
  }
  
  return { immediate, followUp, lifestyle };
};

/**
 * Generate key findings
 * @param {Array} labAnalysis - Lab analysis results
 * @param {Array} conditions - Detected conditions
 * @returns {Array} - Key findings
 */
const generateKeyFindings = (labAnalysis, conditions) => {
  const findings = [];
  
  // Add abnormal lab findings
  labAnalysis.filter(lab => lab.status !== 'Normal').forEach(lab => {
    findings.push({
      parameter: lab.name,
      value: `${lab.value} ${lab.unit}`,
      status: lab.status,
      severity: lab.severity,
      referenceRange: lab.referenceRange,
      interpretation: lab.interpretation,
      action: lab.action
    });
  });
  
  // Add top conditions if no lab findings
  if (findings.length === 0 && conditions.length > 0) {
    conditions.slice(0, 2).forEach(condition => {
      findings.push({
        parameter: 'Potential Condition',
        value: condition.name,
        status: condition.likelihood,
        severity: condition.urgency === 'critical' ? 'critical' : 
                  condition.urgency === 'high' ? 'high' : 'moderate',
        interpretation: condition.reasoning,
        action: 'Consult healthcare provider'
      });
    });
  }
  
  return findings;
};

/**
 * Generate red flags
 * @param {Array} labAnalysis - Lab analysis results
 * @param {Array} conditions - Detected conditions
 * @param {string} urgency - Overall urgency
 * @returns {Array} - Red flags
 */
const generateRedFlags = (labAnalysis, conditions, urgency) => {
  const redFlags = [];
  
  // Critical lab values
  labAnalysis.filter(lab => lab.severity === 'critical').forEach(lab => {
    redFlags.push({
      severity: 'critical',
      message: `${lab.name} is critically ${lab.status.toLowerCase()}: ${lab.value} ${lab.unit}`,
      action: 'Seek immediate medical attention'
    });
  });
  
  // Critical conditions
  conditions.filter(c => c.urgency === 'critical').forEach(condition => {
    redFlags.push({
      severity: 'critical',
      message: `Possible ${condition.name} detected`,
      action: 'Call emergency services immediately'
    });
  });
  
  // High urgency
  if (urgency === 'critical' || urgency === 'high') {
    redFlags.push({
      severity: 'high',
      message: 'Overall assessment indicates high urgency',
      action: 'Schedule medical appointment within 24 hours'
    });
  }
  
  return redFlags;
};

/**
 * Generate ELI10 content
 * @param {Array} labAnalysis - Lab analysis results
 * @param {Array} conditions - Potential conditions
 * @returns {Object} - ELI10 explanations
 */
const generateELI10Content = (labAnalysis, conditions) => {
  const explanations = {
    abnormalParameters: [],
    conditions: [],
    summary: ''
  };
  
  // Explain abnormal parameters
  labAnalysis.filter(l => l.status !== 'Normal').slice(0, 3).forEach(p => {
    explanations.abnormalParameters.push({
      name: p.name,
      explanation: explainTestValue(p.name, p.value, p.status.includes('High') ? 'high' : 'low')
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

export default {
  performFileAwareAnalysis,
  analyzeLabValues
};
