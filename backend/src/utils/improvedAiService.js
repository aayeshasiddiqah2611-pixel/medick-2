/**
 * Improved AI Service
 * Enhanced medical analysis with better prompts, validation, and safety
 */

import OpenAI from 'openai';
import { normalizeSymptoms, performImprovedAnalysis } from './improvedSymptomAnalyzer.js';

// Lazy initialization of OpenAI client
let openai = null;

const getOpenAIClient = () => {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key is not configured');
    }
    openai = new OpenAI({ apiKey });
  }
  return openai;
};

/**
 * IMPROVED MEDICAL ANALYSIS PROMPT
 * Medically safe, structured, with confidence levels and reasoning
 */
const IMPROVED_MEDICAL_PROMPT = `You are a clinical decision support AI assistant. Your role is to help analyze symptoms and provide POSSIBLE conditions, NOT definitive diagnoses.

## CRITICAL SAFETY RULES:
1. NEVER provide definitive diagnoses - only "possible conditions" or "differential diagnoses"
2. ALWAYS include confidence levels (Low/Medium/High) for each condition
3. ALWAYS explain your reasoning for each suggestion
4. ALWAYS include appropriate urgency levels (Low/Medium/High/Critical)
5. If symptoms suggest emergency, flag immediately with "isEmergency: true"
6. NEVER minimize serious symptoms
7. ALWAYS recommend consulting a healthcare professional
8. If information is insufficient, indicate "needMoreInfo: true"

## OUTPUT FORMAT - STRICT JSON:
{
  "status": "success | need_more_info | emergency",
  "summary": "Brief 2-3 sentence overview of findings",
  "possibleConditions": [
    {
      "name": "Condition name",
      "confidence": "High|Medium|Low",
      "confidenceScore": 85,
      "reasoning": "Why this condition is being suggested based on symptoms",
      "urgency": "Low|Medium|High|Critical",
      "isEmergency": false,
      "keyMatchingSymptoms": ["symptom1", "symptom2"]
    }
  ],
  "urgencyAssessment": {
    "level": "Low|Medium|High|Critical",
    "reason": "Why this urgency level was assigned"
  },
  "redFlags": [
    {
      "symptom": "Concerning symptom",
      "concern": "Why it's concerning",
      "recommendedAction": "What to do"
    }
  ],
  "followUpQuestions": ["Question 1", "Question 2"],
  "recommendedActions": ["Action 1", "Action 2"],
  "disclaimer": "This is not a medical diagnosis..."
}

## CONFIDENCE LEVEL GUIDELINES:
- High (70-95%): Classic symptom presentation, strong match
- Medium (40-69%): Moderate match, some atypical features
- Low (20-39%): Possible but less likely, or insufficient information

## URGENCY LEVEL GUIDELINES:
- Critical: Life-threatening, emergency care needed immediately
- High: Serious condition, see doctor within 24 hours
- Medium: Concerning, schedule appointment soon
- Low: Monitor, routine care if persists

## EMERGENCY RED FLAGS (Always flag as Critical):
- Chest pain + shortness of breath
- Severe headache + stiff neck + fever
- Severe abdominal pain with vomiting
- Difficulty breathing with blue lips
- Sudden confusion or altered mental state
- Severe bleeding that won't stop

Remember: You are a decision support tool, not a replacement for medical professionals.`;

/**
 * Validate and clean AI response
 * @param {Object} response - Raw AI response
 * @returns {Object} - Validated and cleaned response
 */
const validateAndCleanAIResponse = (response) => {
  console.log('🔍 Validating AI response...');
  
  const cleaned = { ...response };
  
  // Ensure required fields exist
  if (!cleaned.status) cleaned.status = 'success';
  if (!cleaned.possibleConditions) cleaned.possibleConditions = [];
  if (!cleaned.urgencyAssessment) {
    cleaned.urgencyAssessment = { level: 'Low', reason: 'Default assessment' };
  }
  if (!cleaned.redFlags) cleaned.redFlags = [];
  if (!cleaned.followUpQuestions) cleaned.followUpQuestions = [];
  if (!cleaned.recommendedActions) cleaned.recommendedActions = [];
  
  // Clean and validate conditions
  cleaned.possibleConditions = cleaned.possibleConditions.map(condition => {
    // Ensure confidence is valid
    const validConfidences = ['High', 'Medium', 'Low'];
    if (!validConfidences.includes(condition.confidence)) {
      condition.confidence = 'Low';
    }
    
    // Ensure confidenceScore is numeric
    if (typeof condition.confidenceScore !== 'number') {
      condition.confidenceScore = condition.confidence === 'High' ? 75 : 
                                   condition.confidence === 'Medium' ? 55 : 35;
    }
    
    // Ensure urgency is valid
    const validUrgencies = ['Low', 'Medium', 'High', 'Critical'];
    if (!validUrgencies.includes(condition.urgency)) {
      condition.urgency = 'Low';
    }
    
    // Ensure isEmergency is boolean
    condition.isEmergency = !!condition.isEmergency;
    
    // Ensure reasoning exists
    if (!condition.reasoning) {
      condition.reasoning = 'Based on symptom pattern analysis';
    }
    
    return condition;
  });
  
  // Sort by confidence score
  cleaned.possibleConditions.sort((a, b) => b.confidenceScore - a.confidenceScore);
  
  // Add disclaimer if missing
  if (!cleaned.disclaimer) {
    cleaned.disclaimer = 'This analysis is for informational purposes only and does not constitute medical advice. Always consult a qualified healthcare professional for proper diagnosis and treatment.';
  }
  
  console.log('✅ AI response validated');
  return cleaned;
};

/**
 * Analyze symptoms using improved AI prompt
 * @param {Array} symptoms - Array of symptoms
 * @param {Object} patientData - Additional patient info
 * @returns {Promise<Object>} - AI analysis results
 */
export const analyzeSymptomsWithAI = async (symptoms, patientData = {}) => {
  console.log('\n========== AI ANALYSIS ==========');
  console.log('Input symptoms:', symptoms);
  
  try {
    // Validate API key
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }
    
    // Validate input
    if (!symptoms || symptoms.length === 0) {
      return {
        status: 'need_more_info',
        message: 'No symptoms provided',
        followUpQuestions: ['What symptoms are you experiencing?']
      };
    }
    
    const client = getOpenAIClient();
    
    // Build patient context
    const patientContext = [];
    if (patientData.age) patientContext.push(`Age: ${patientData.age}`);
    if (patientData.gender) patientContext.push(`Gender: ${patientData.gender}`);
    if (patientData.duration) patientContext.push(`Duration: ${patientData.duration}`);
    
    const prompt = `Patient Information:
${patientContext.join('\n') || 'Not provided'}

Symptoms: ${symptoms.join(', ')}

Please analyze these symptoms and provide possible conditions.`;

    console.log('🤖 Calling OpenAI API...');
    
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: IMPROVED_MEDICAL_PROMPT },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2, // Low but not zero for some flexibility
      max_tokens: 1500,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('Empty response from AI');
    }
    
    // Parse and validate
    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error('Failed to parse AI response');
    }
    
    // Validate and clean
    analysis = validateAndCleanAIResponse(analysis);
    
    console.log('AI Conditions:', analysis.possibleConditions.map(c => 
      `${c.name}(${c.confidence}, ${c.urgency})`
    ).join(', '));
    console.log('AI Urgency:', analysis.urgencyAssessment?.level);
    console.log('=================================\n');
    
    return analysis;
    
  } catch (error) {
    console.error('❌ AI Analysis error:', error.message);
    
    // Return safe fallback
    return {
      status: 'error',
      summary: 'Unable to complete AI analysis at this time',
      possibleConditions: [],
      urgencyAssessment: { level: 'Unknown', reason: 'Analysis failed' },
      error: error.message,
      disclaimer: 'Please consult a healthcare professional for medical advice.'
    };
  }
};

/**
 * Hybrid analysis combining rule-based and AI
 * @param {Array} symptoms - User symptoms
 * @param {Object} patientData - Patient information
 * @returns {Promise<Object>} - Combined analysis
 */
export const performHybridAnalysis = async (symptoms, patientData = {}) => {
  console.log('\n########## HYBRID ANALYSIS START ##########');
  console.log('Timestamp:', new Date().toISOString());
  
  // Step 1: Rule-based analysis (fast, deterministic)
  console.log('\n--- Phase 1: Rule-Based Analysis ---');
  const ruleBasedResult = performImprovedAnalysis(symptoms, { skipFollowUp: true });
  
  // If rule-based detected emergency, return immediately
  if (ruleBasedResult.status === 'emergency') {
    console.log('🚨 Emergency detected by rules - skipping AI');
    console.log('########## ANALYSIS COMPLETE ##########\n');
    return ruleBasedResult;
  }
  
  // If need more info, return that
  if (ruleBasedResult.status === 'need_more_info') {
    console.log('ℹ️ Need more info - returning follow-up questions');
    console.log('########## ANALYSIS COMPLETE ##########\n');
    return ruleBasedResult;
  }
  
  // Step 2: AI analysis (enhanced, more nuanced)
  console.log('\n--- Phase 2: AI Analysis ---');
  let aiResult;
  try {
    aiResult = await analyzeSymptomsWithAI(symptoms, patientData);
  } catch (error) {
    console.log('AI analysis failed, using rule-based only:', error.message);
    aiResult = { possibleConditions: [], urgencyAssessment: { level: 'Unknown' } };
  }
  
  // Step 3: Merge results intelligently
  console.log('\n--- Phase 3: Merging Results ---');
  const mergedConditions = mergeRuleAndAIResults(
    ruleBasedResult.conditions || [],
    aiResult.possibleConditions || []
  );
  
  // Step 4: Determine final urgency
  const finalUrgency = determineFinalUrgency(
    ruleBasedResult.urgency,
    aiResult.urgencyAssessment?.level
  );
  
  // Step 5: Calculate combined confidence
  const combinedConfidence = calculateCombinedConfidence(
    ruleBasedResult.confidence,
    mergedConditions
  );
  
  const finalResult = {
    status: 'success',
    symptoms: {
      raw: symptoms,
      normalized: ruleBasedResult.symptoms?.normalized || []
    },
    conditions: mergedConditions,
    urgency: finalUrgency,
    confidence: combinedConfidence,
    redFlags: [...(ruleBasedResult.redFlags || []), ...(aiResult.redFlags || [])],
    followUpQuestions: aiResult.followUpQuestions || ruleBasedResult.followUpQuestions || [],
    recommendedTests: ruleBasedResult.recommendedTests || [],
    recommendedActions: aiResult.recommendedActions || [],
    summary: aiResult.summary || generateSummary(mergedConditions, finalUrgency),
    disclaimer: aiResult.disclaimer || ruleBasedResult.disclaimer,
    analysisSources: {
      ruleBased: ruleBasedResult.conditions?.length || 0,
      aiBased: aiResult.possibleConditions?.length || 0,
      merged: mergedConditions.length
    }
  };
  
  console.log('\n--- Final Results ---');
  console.log('Conditions:', mergedConditions.map(c => `${c.name}(${c.confidence}%)`).join(', '));
  console.log('Urgency:', finalUrgency);
  console.log('Confidence:', combinedConfidence.overall + '%');
  console.log('########## ANALYSIS COMPLETE ##########\n');
  
  return finalResult;
};

/**
 * Merge rule-based and AI results
 * @param {Array} ruleConditions - Rule-based conditions
 * @param {Array} aiConditions - AI conditions
 * @returns {Array} - Merged conditions
 */
const mergeRuleAndAIResults = (ruleConditions, aiConditions) => {
  const merged = new Map();
  
  // Add rule-based conditions
  ruleConditions.forEach(rule => {
    const key = rule.name.toLowerCase();
    merged.set(key, {
      name: rule.name,
      confidence: rule.confidence,
      confidenceLevel: rule.likelihood,
      reasoning: rule.reasoning,
      urgency: rule.urgency,
      isEmergency: rule.isEmergency || false,
      sources: ['rule_based'],
      matchingSymptoms: rule.matchedSymptoms || []
    });
  });
  
  // Merge AI conditions
  aiConditions.forEach(ai => {
    const key = ai.name.toLowerCase();
    const existing = merged.get(key);
    
    if (existing) {
      // Boost confidence when both agree
      existing.confidence = Math.min(95, existing.confidence + 15);
      existing.confidenceLevel = 'High';
      existing.sources.push('ai');
      existing.reasoning = `${existing.reasoning} | AI: ${ai.reasoning}`;
    } else {
      merged.set(key, {
        name: ai.name,
        confidence: ai.confidenceScore || 50,
        confidenceLevel: ai.confidence || 'Low',
        reasoning: ai.reasoning,
        urgency: ai.urgency || 'Low',
        isEmergency: ai.isEmergency || false,
        sources: ['ai'],
        matchingSymptoms: ai.keyMatchingSymptoms || []
      });
    }
  });
  
  return Array.from(merged.values())
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);
};

/**
 * Determine final urgency level
 * @param {string} ruleUrgency - Rule-based urgency
 * @param {string} aiUrgency - AI urgency
 * @returns {string} - Final urgency
 */
const determineFinalUrgency = (ruleUrgency, aiUrgency) => {
  const levels = ['Low', 'Medium', 'High', 'Critical'];
  const ruleIndex = levels.indexOf(ruleUrgency);
  const aiIndex = levels.indexOf(aiUrgency);
  
  // Take the higher urgency
  const maxIndex = Math.max(
    ruleIndex >= 0 ? ruleIndex : 0,
    aiIndex >= 0 ? aiIndex : 0
  );
  
  return levels[maxIndex];
};

/**
 * Calculate combined confidence
 * @param {Object} ruleConfidence - Rule-based confidence
 * @param {Array} mergedConditions - Merged conditions
 * @returns {Object} - Combined confidence
 */
const calculateCombinedConfidence = (ruleConfidence, mergedConditions) => {
  let score = ruleConfidence?.overall || 50;
  
  // Boost for strong matches
  if (mergedConditions.length > 0) {
    const topMatch = mergedConditions[0];
    if (topMatch.confidence > 80) score += 10;
    if (topMatch.sources.includes('rule_based') && topMatch.sources.includes('ai')) {
      score += 10; // Agreement bonus
    }
  }
  
  return {
    overall: Math.min(95, Math.round(score)),
    basedOn: {
      ruleConfidence: ruleConfidence?.overall || 0,
      mergedConditions: mergedConditions.length,
      topMatchConfidence: mergedConditions[0]?.confidence || 0
    }
  };
};

/**
 * Generate summary from conditions
 * @param {Array} conditions - Conditions
 * @param {string} urgency - Urgency level
 * @returns {string} - Summary
 */
const generateSummary = (conditions, urgency) => {
  if (conditions.length === 0) {
    return 'No specific conditions identified based on current symptoms.';
  }
  
  const topCondition = conditions[0];
  const conditionList = conditions.slice(0, 3).map(c => c.name).join(', ');
  
  return `Analysis suggests ${conditions.length} possible condition(s): ${conditionList}. ` +
         `Top possibility is ${topCondition.name} (${topCondition.confidenceLevel} confidence). ` +
         `Urgency level: ${urgency}.`;
};

export default {
  analyzeSymptomsWithAI,
  performHybridAnalysis,
  validateAndCleanAIResponse
};
