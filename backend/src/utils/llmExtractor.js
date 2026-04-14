import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';

let aiClient = null;

const getGeminiClient = () => {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

const LAB_EXTRACTION_PROMPT = `You are a highly capable clinical data extractor. Your task is to analyze the following messy OCR extracted text from a medical report and extract all possible lab values and symptoms.

1. Find all numerical lab test results (e.g., Hemoglobin, Glucose, Cholesterol, SGPT, Thyroid, etc.).
2. You MUST strictly map these to the following exact reference keys if applicable:
   fasting_glucose, random_glucose, hba1c, hemoglobin, rbc, wbc, platelets, hematocrit,
   total_cholesterol, hdl, ldl, triglycerides, creatinine, bun, urea, uric_acid,
   sgpt_alt, sgot_ast, bilirubin_total, bilirubin_direct, alkaline_phosphatase, ggt,
   tsh, t3, t4, free_t3, free_t4, vitamin_d, vitamin_b12, ferritin, iron, calcium,
   systolic_bp, diastolic_bp
3. If a test doesn't match a canonical mapped key, use a clean snake_case equivalent name as the key.
4. Extract symptoms mentioned if any.

OUTPUT JSON FORMAT:
{
  "detectedSymptoms": ["Fever", "Fatigue"],
  "labValues": {
    "hba1c": { "value": 6.5, "unit": "%", "rawName": "HbA1c", "method": "llm_extraction" },
    "fasting_glucose": { "value": 110, "unit": "mg/dL", "rawName": "Fasting Blood Sugar", "method": "llm_extraction" },
    "hemoglobin": { "value": 14.2, "unit": "g/dL", "rawName": "Haemoglobin", "method": "llm_extraction" }
  }
}

CRITICAL RULES:
- If no lab values are found, return {"detectedSymptoms": [], "labValues": {}}.
- Output ONLY valid JSON.
- For units, standard abbreviations like "mg/dL", "g/dL", "%", "U/L", "/μL". Clean up messy OCR unit characters.
`;

export const extractStructuredDataWithLLM = async (text) => {
  try {
    const ai = getGeminiClient();
    
    console.log('🤖 Sending text to Gemini for structured lab data extraction...');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: LAB_EXTRACTION_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    });

    const content = response.text;
    if (!content) throw new Error('Gemini returned empty response');

    return JSON.parse(content);
  } catch (error) {
    console.error('❌ Gemini Extraction error:', error.message);
    throw error;
  }
};

export const extractTextFromImageWithVision = async (filePath) => {
  try {
    const ai = getGeminiClient();
    const imageBase64 = await fs.readFile(filePath, { encoding: 'base64' });

    console.log('👁️ Sending image to Gemini for text extraction...');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } },
        { text: 'Please transcribe the text from this clinical document accurately. Preserve table column layout using spaces if possible, but prioritize identifying the exact names of lab tests and their numerical values with units. Output ONLY the raw extracted text.' }
      ],
      config: {
        temperature: 0.1
      }
    });

    return response.text || '';
  } catch (error) {
    console.error('❌ Vision API error:', error.message);
    throw error;
  }
};
