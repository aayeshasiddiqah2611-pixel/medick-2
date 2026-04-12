/**
 * AI Service
 * Handles communication with OpenAI API for medical report analysis
 */

import OpenAI from 'openai';

// Lazy initialization of OpenAI client
// This ensures environment variables are loaded before client creation
let openai = null;

const getOpenAIClient = () => {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key is not configured. Please set OPENAI_API_KEY in your .env file');
    }
    openai = new OpenAI({ apiKey });
  }
  return openai;
};

/**
 * Medical Analysis Prompt
 * Strict prompt to ensure accurate, reliable medical analysis
 */
const MEDICAL_ANALYSIS_PROMPT = `You are a highly reliable clinical AI assistant trained to analyze medical reports with maximum accuracy and caution.

CRITICAL RULES:
1. Return ONLY valid JSON - no markdown, no explanations outside JSON
2. Do NOT hallucinate or make up data not present in the report
3. If data is unclear, missing, or ambiguous, use "Unknown" or "Not specified"
4. Do NOT provide definitive diagnoses - only assess risk and suggest possibilities
5. Use standard clinical reference ranges for all parameters
6. Flag any values that appear critical or life-threatening
7. Be conservative in risk assessment - prioritize patient safety

ANALYSIS GUIDELINES:
- Carefully review all numeric values and compare to normal ranges
- Identify patterns that suggest specific conditions
- Note any contradictory or unusual findings
- Consider patient demographics if available (age, gender)
- Highlight any urgent or emergency indicators

Output must be in this exact JSON format:
{
  "summary": "A concise 2-3 sentence overview of the report findings",
  "keyFindings": ["List of 3-7 key observations from the report"],
  "riskScore": number between 0-100 (higher = more concerning),
  "riskLevel": "Low | Moderate | High",
  "conditions": [
    {
      "name": "Name of potential condition",
      "likelihood": "Low | Medium | High",
      "reason": "Brief explanation based on report findings"
    }
  ],
  "abnormalParameters": [
    {
      "parameter": "Name of test/measurement",
      "value": "The actual value from report",
      "normalRange": "Standard reference range",
      "status": "High | Low | Normal"
    }
  ],
  "recommendations": ["List of 3-5 medical recommendations"],
  "lifestyleSuggestions": ["List of 2-4 lifestyle/diet suggestions"],
  "redFlags": ["List any critical warning signs requiring immediate attention, or empty array if none"],
  "confidence": number between 0-100 indicating AI confidence in this analysis
}

IMPORTANT: Ensure all JSON is properly formatted with no trailing commas.`;

/**
 * Analyze medical report text using OpenAI
 * @param {string} text - Extracted text from medical report
 * @param {string} fileName - Original filename for context
 * @returns {Promise<object>} - Structured analysis result
 */
export const analyzeMedicalReport = async (text, fileName) => {
  try {
    // Validate OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key is not configured');
    }

    // Validate input text
    if (!text || text.trim().length < 50) {
      throw new Error('Insufficient text provided for analysis');
    }

    // Truncate text if too long (OpenAI has token limits)
    const maxLength = 8000; // Conservative limit
    const truncatedText = text.length > maxLength 
      ? text.substring(0, maxLength) + '\n\n[Report truncated due to length...]'
      : text;

    console.log(`🤖 Sending report to OpenAI for analysis: ${fileName}`);
    console.log(`📝 Text length: ${text.length} characters`);

    // Get OpenAI client (lazy initialization)
    const client = getOpenAIClient();

    // Call OpenAI API
    const response = await client.chat.completions.create({
      model: 'gpt-4o', // Use latest GPT-4o model for best accuracy
      messages: [
        {
          role: 'system',
          content: MEDICAL_ANALYSIS_PROMPT
        },
        {
          role: 'user',
          content: `Please analyze this medical report:\n\nFile: ${fileName}\n\n${truncatedText}`
        }
      ],
      temperature: 0.1, // Very low temperature for consistent, factual output
      max_tokens: 2000,
      response_format: { type: 'json_object' } // Enforce JSON output
    });

    // Extract and parse response
    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('OpenAI returned empty response');
    }

    // Parse JSON response
    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch (parseError) {
      console.error('JSON parse error:', parseError.message);
      console.error('Raw content:', content.substring(0, 500));
      throw new Error('Failed to parse AI response as JSON');
    }

    // Validate required fields
    validateAnalysisStructure(analysis);

    console.log('✅ AI analysis completed successfully');
    console.log(`📊 Risk Level: ${analysis.riskLevel}, Score: ${analysis.riskScore}, Confidence: ${analysis.confidence}%`);

    return analysis;

  } catch (error) {
    console.error('AI Analysis error:', error.message);
    
    // Handle specific OpenAI errors
    if (error.status === 401) {
      throw new Error('Invalid OpenAI API key');
    } else if (error.status === 429) {
      throw new Error('OpenAI rate limit exceeded. Please try again later.');
    } else if (error.status === 500) {
      throw new Error('OpenAI service error. Please try again later.');
    }
    
    throw new Error(`AI analysis failed: ${error.message}`);
  }
};

/**
 * Validate the structure of AI analysis response
 * @param {object} analysis - Parsed analysis object
 * @throws {Error} - If required fields are missing
 */
const validateAnalysisStructure = (analysis) => {
  const requiredFields = [
    'summary',
    'keyFindings',
    'riskScore',
    'riskLevel',
    'conditions',
    'abnormalParameters',
    'recommendations',
    'lifestyleSuggestions',
    'redFlags',
    'confidence'
  ];

  const missingFields = requiredFields.filter(field => !(field in analysis));
  
  if (missingFields.length > 0) {
    throw new Error(`AI response missing required fields: ${missingFields.join(', ')}`);
  }

  // Validate data types and ranges
  if (typeof analysis.riskScore !== 'number' || analysis.riskScore < 0 || analysis.riskScore > 100) {
    throw new Error('Invalid riskScore value');
  }

  if (typeof analysis.confidence !== 'number' || analysis.confidence < 0 || analysis.confidence > 100) {
    throw new Error('Invalid confidence value');
  }

  if (!['Low', 'Moderate', 'High'].includes(analysis.riskLevel)) {
    throw new Error('Invalid riskLevel value');
  }

  // Ensure arrays are actually arrays
  const arrayFields = ['keyFindings', 'conditions', 'abnormalParameters', 'recommendations', 'lifestyleSuggestions', 'redFlags'];
  arrayFields.forEach(field => {
    if (!Array.isArray(analysis[field])) {
      analysis[field] = []; // Default to empty array if not an array
    }
  });
};

/**
 * Fallback analysis for when AI service fails
 * @param {string} fileName - Original filename
 * @returns {object} - Basic fallback analysis
 */
export const getFallbackAnalysis = (fileName) => {
  return {
    summary: `We encountered an issue analyzing ${fileName}. Please try again or consult a healthcare professional directly.`,
    keyFindings: ['Analysis temporarily unavailable'],
    riskScore: 50,
    riskLevel: 'Moderate',
    conditions: [],
    abnormalParameters: [],
    recommendations: ['Please consult a healthcare professional for proper interpretation of this report'],
    lifestyleSuggestions: ['Maintain a healthy diet', 'Regular exercise', 'Adequate sleep'],
    redFlags: [],
    confidence: 0,
    isFallback: true
  };
};
