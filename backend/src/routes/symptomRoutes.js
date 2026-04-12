/**
 * Symptom Analysis Routes
 * New endpoint for improved symptom analysis
 */

import express from 'express';
import { performHybridAnalysis } from '../utils/improvedAiService.js';
import { performImprovedAnalysis, quickSymptomCheck } from '../utils/improvedSymptomAnalyzer.js';

const router = express.Router();

/**
 * POST /api/analyze-symptoms
 * Main symptom analysis endpoint with hybrid AI + rule-based analysis
 * 
 * Request Body:
 * {
 *   symptoms: ["fever", "cough"],
 *   patientData: { age: 30, gender: "male", duration: "2 days" },
 *   useAI: true  // optional, defaults to true
 * }
 * 
 * Response:
 * {
 *   status: "success|emergency|need_more_info",
 *   conditions: [...],
 *   urgency: "Low|Medium|High|Critical",
 *   confidence: { overall: 75, ... },
 *   disclaimer: "..."
 * }
 */
router.post('/analyze-symptoms', async (req, res) => {
  console.log('\n📥 POST /api/analyze-symptoms');
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { symptoms, patientData = {}, useAI = true } = req.body;
    
    // Validate input
    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      console.log('❌ Validation failed: No symptoms provided');
      return res.status(400).json({
        success: false,
        error: 'Missing symptoms',
        message: 'Please provide at least one symptom',
        example: { symptoms: ['fever', 'cough'] }
      });
    }
    
    // Check for too many symptoms (prevent abuse)
    if (symptoms.length > 20) {
      console.log('❌ Validation failed: Too many symptoms');
      return res.status(400).json({
        success: false,
        error: 'Too many symptoms',
        message: 'Please provide no more than 20 symptoms for accurate analysis'
      });
    }
    
    let result;
    
    if (useAI) {
      // Use hybrid analysis (AI + rules)
      console.log('🤖 Using hybrid analysis (AI + Rule-based)');
      result = await performHybridAnalysis(symptoms, patientData);
    } else {
      // Use rule-based only (faster, no API cost)
      console.log('📋 Using rule-based analysis only');
      result = performImprovedAnalysis(symptoms, patientData);
    }
    
    // Add API metadata
    result.apiVersion = '2.0';
    result.timestamp = new Date().toISOString();
    
    console.log('✅ Analysis complete, returning response');
    
    // Return appropriate status code
    const statusCode = result.status === 'emergency' ? 200 : 
                       result.status === 'need_more_info' ? 200 : 200;
    
    res.status(statusCode).json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('❌ Symptom analysis error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Analysis failed',
      message: error.message,
      disclaimer: 'Please consult a healthcare professional for medical advice.'
    });
  }
});

/**
 * POST /api/quick-check
 * Quick single symptom check
 * 
 * Request Body:
 * { symptom: "chest pain" }
 */
router.post('/quick-check', (req, res) => {
  try {
    const { symptom } = req.body;
    
    if (!symptom) {
      return res.status(400).json({
        success: false,
        error: 'Missing symptom'
      });
    }
    
    const result = quickSymptomCheck(symptom);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/symptom-list
 * Get list of supported symptoms and synonyms
 */
router.get('/symptom-list', (req, res) => {
  const { SYMPTOM_SYNONYMS } = require('../utils/improvedSymptomAnalyzer.js');
  
  res.json({
    success: true,
    data: {
      symptoms: Object.keys(SYMPTOM_SYNONYMS),
      total: Object.keys(SYMPTOM_SYNONYMS).length,
      note: 'These are the canonical symptom names. Various synonyms are also supported.'
    }
  });
});

/**
 * POST /api/test-cases
 * Run predefined test cases for validation
 */
router.post('/test-cases', async (req, res) => {
  console.log('\n🧪 Running test cases...');
  
  const testCases = [
    {
      name: 'Fever + Cough',
      symptoms: ['fever', 'cough'],
      expectedConditions: ['Common Cold', 'Influenza', 'COVID-19']
    },
    {
      name: 'Chest Pain + Breathing Difficulty',
      symptoms: ['chest pain', 'shortness of breath'],
      expectedUrgency: 'Critical'
    },
    {
      name: 'Headache only',
      symptoms: ['headache'],
      expectedStatus: 'need_more_info'
    },
    {
      name: 'Diabetes symptoms',
      symptoms: ['frequent urination', 'excessive thirst', 'fatigue'],
      expectedConditions: ['Diabetes']
    }
  ];
  
  const results = [];
  
  for (const testCase of testCases) {
    console.log(`\nTesting: ${testCase.name}`);
    
    try {
      const startTime = Date.now();
      const result = await performHybridAnalysis(testCase.symptoms, {});
      const duration = Date.now() - startTime;
      
      const passed = 
        (!testCase.expectedConditions || testCase.expectedConditions.some(ec => 
          result.conditions?.some(c => c.name.toLowerCase().includes(ec.toLowerCase()))
        )) &&
        (!testCase.expectedUrgency || result.urgency === testCase.expectedUrgency) &&
        (!testCase.expectedStatus || result.status === testCase.expectedStatus);
      
      results.push({
        name: testCase.name,
        symptoms: testCase.symptoms,
        passed,
        duration: `${duration}ms`,
        actualResult: {
          status: result.status,
          topCondition: result.conditions?.[0]?.name,
          urgency: result.urgency
        }
      });
      
      console.log(`Result: ${passed ? '✅ PASS' : '❌ FAIL'}`);
      
    } catch (error) {
      results.push({
        name: testCase.name,
        symptoms: testCase.symptoms,
        passed: false,
        error: error.message
      });
      console.log(`Result: ❌ ERROR - ${error.message}`);
    }
  }
  
  const passedCount = results.filter(r => r.passed).length;
  
  res.json({
    success: true,
    summary: {
      total: testCases.length,
      passed: passedCount,
      failed: testCases.length - passedCount
    },
    results
  });
});

export default router;
