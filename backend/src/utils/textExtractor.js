/**
 * Text Extraction Utility
 * Handles extraction of text from PDF, image, and text files
 */

import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import Tesseract from 'tesseract.js';
import path from 'path';
import { extractTextFromImageWithVision } from './llmExtractor.js';

/**
 * Extract text from plain text file
 * @param {string} filePath - Path to the text file
 * @returns {Promise<string>} - Extracted text content
 */
export const extractFromTextFile = async (filePath) => {
  try {
    console.log('📄 Reading text file...');
    const text = await fs.readFile(filePath, 'utf-8');
    
    if (!text || text.trim().length === 0) {
      throw new Error('Text file is empty');
    }
    
    console.log(`✅ Text file read successfully (${text.length} characters)`);
    return text.trim();
  } catch (error) {
    console.error('Text file extraction error:', error.message);
    throw new Error(`Failed to read text file: ${error.message}`);
  }
};

/**
 * Extract text from PDF file
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<string>} - Extracted text content
 */
export const extractFromPDF = async (filePath) => {
  try {
    console.log('📑 Extracting text from PDF...');
    
    // Validate file exists
    await fs.access(filePath);
    
    // Read PDF file
    const dataBuffer = await fs.readFile(filePath);
    console.log(`📊 PDF file size: ${(dataBuffer.length / 1024).toFixed(2)} KB`);
    
    // Parse PDF content
    const pdfData = await pdfParse(dataBuffer);
    console.log(`📄 PDF pages: ${pdfData.numpages}`);
    
    // Extract and clean text
    const extractedText = pdfData.text
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .replace(/\n+/g, '\n') // Normalize newlines
      .trim();
    
    console.log(`✅ PDF text extracted: ${extractedText.length} characters`);
    
    if (!extractedText || extractedText.length < 10) {
      throw new Error('PDF contains insufficient text or is image-based');
    }
    
    return extractedText;
    
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

/**
 * Clean OCR errors and normalize text
 * @param {string} text - Raw OCR text
 * @returns {string} - Cleaned text
 */
export const cleanOCRErrors = (text) => {
  if (!text) return '';
  
  let cleaned = text;
  
  // Common OCR substitutions - apply them sequentially
  const corrections = [
    // Number to letter errors
    [/\bS\b/g, '5'],  // S -> 5 (when standalone)
    [/\bO\b/g, '0'],  // O -> 0
    [/\bl\b/g, '1'],  // l -> 1
    [/\bZ\b/g, '2'],  // Z -> 2
    // Common medical term corrections
    [/hemog1obin/gi, 'hemoglobin'],
    [/haemog1obin/gi, 'haemoglobin'],
    [/g1ucose/gi, 'glucose'],
    [/cho1estero1/gi, 'cholesterol'],
    [/creatlnine/gi, 'creatinine'],
    [/trig1ycerides/gi, 'triglycerides'],
    [/bi1irubin/gi, 'bilirubin'],
    // Remove garbage characters
    /[|~`^{}\\\[\]]/g, ' ',
    // Fix spacing around numbers
    /(\d)\s*,\s*(\d)/g, '$1.$2',  // Comma as decimal
    // Normalize multiple spaces
    /\s{2,}/g, ' ',
    // Fix common unit errors
    [/mg\s*\/\s*dl/gi, 'mg/dL'],
    [/g\s*\/\s*dl/gi, 'g/dL'],
    [/u\s*\/\s*l/gi, 'U/L'],
    [/miu\s*\/\s*l/gi, 'mIU/L'],
  ];
  
  corrections.forEach(({0: pattern, 1: replacement}) => {
    cleaned = cleaned.replace(pattern, replacement);
  });
  
  return cleaned;
};

/**
 * Extract text from image using OCR
 * @param {string} filePath - Path to the image file
 * @returns {Promise<string>} - Extracted text content
 */
export const extractFromImage = async (filePath) => {
  try {
    console.log('🖼️ Starting image text extraction...');
    
    // Validate file exists
    await fs.access(filePath);

    // Try Gemini Vision API first if key exists
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      try {
        const visionText = await extractTextFromImageWithVision(filePath);
        if (visionText && visionText.length > 10) {
          console.log(`📄 Vision text extracted: ${visionText.length} characters`);
          return visionText;
        }
      } catch (visionError) {
        console.warn('⚠️ Vision API extraction failed, falling back to Tesseract:', visionError.message);
      }
    }
    
    // Perform OCR using Tesseract.js with better config
    const result = await Tesseract.recognize(
      filePath,
      'eng', // English language
      {
        logger: (m) => {
          // Log progress for debugging
          if (m.status === 'recognizing text') {
            console.log(`📝 OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
        errorHandler: (err) => {
          console.error('❌ Tesseract error:', err);
        }
      }
    );
    
    console.log(`✅ OCR completed. Confidence: ${result.data.confidence}%`);
    
    // Extract, clean and fix OCR text
    let extractedText = result.data.text;
    
    // Apply OCR error corrections
    extractedText = cleanOCRErrors(extractedText);
    
    // Normalize whitespace and newlines
    extractedText = extractedText
      .replace(/\n/g, ' \n ')  // Add spacing around newlines for table structure
      .replace(/\s+/g, ' ')    // Normalize whitespace
      .trim();
    
    console.log(`📄 OCR text extracted: ${extractedText.length} characters`);
    
    if (!extractedText || extractedText.length < 5) {
      throw new Error('OCR could not detect readable text in the image');
    }
    
    return extractedText;
    
  } catch (error) {
    console.error('OCR extraction error:', error.message);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
};

/**
 * Determine file type and extract text accordingly
 * @param {string} filePath - Path to the file
 * @returns {Promise<string>} - Extracted text content
 */
export const extractText = async (filePath) => {
  try {
    console.log(`🔍 Detecting file type for: ${path.basename(filePath)}`);
    
    // Get file extension
    const ext = path.extname(filePath).toLowerCase();
    console.log(`📎 File extension: ${ext}`);
    
    // Define supported formats
    const pdfFormats = ['.pdf'];
    const imageFormats = ['.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif', '.gif', '.webp'];
    const textFormats = ['.txt', '.text', '.md', '.csv'];
    
    // Route to appropriate extractor
    if (pdfFormats.includes(ext)) {
      return await extractFromPDF(filePath);
    } else if (imageFormats.includes(ext)) {
      return await extractFromImage(filePath);
    } else if (textFormats.includes(ext)) {
      return await extractFromTextFile(filePath);
    } else {
      throw new Error(`Unsupported file format: ${ext}. Supported formats: PDF, JPG, PNG, BMP, TIFF, GIF, WEBP, TXT`);
    }
    
  } catch (error) {
    console.error('❌ Text extraction error:', error.message);
    throw error;
  }
};

/**
 * Clean up temporary file
 * @param {string} filePath - Path to the file to delete
 */
export const cleanupFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    console.log(`🗑️ Cleaned up file: ${path.basename(filePath)}`);
  } catch (error) {
    console.warn(`⚠️ Failed to cleanup file ${filePath}:`, error.message);
    // Don't throw - cleanup failure shouldn't break the flow
  }
};

/**
 * Validate extracted text quality
 * @param {string} text - Extracted text
 * @returns {object} - Validation result
 */
export const validateExtractedText = (text) => {
  const issues = [];
  
  // Check if text exists
  if (!text || text.trim().length === 0) {
    issues.push('No text was extracted from the file');
    return { isValid: false, issues };
  }
  
  // Check minimum length
  if (text.length < 50) {
    issues.push('Extracted text is too short to be a valid medical report');
  }
  
  // Check for medical keywords (basic validation)
  const medicalKeywords = [
    'patient', 'doctor', 'hospital', 'clinic', 'medical', 'diagnosis',
    'test', 'result', 'blood', 'urine', 'x-ray', 'scan', 'report',
    'mg/dl', 'mmol/l', 'u/l', 'g/dl', 'cells', 'count', 'level',
    'normal', 'abnormal', 'positive', 'negative', 'reference', 'range'
  ];
  
  const hasMedicalTerms = medicalKeywords.some(keyword => 
    text.toLowerCase().includes(keyword)
  );
  
  if (!hasMedicalTerms) {
    issues.push('No medical terminology detected. File may not be a medical report.');
  }
  
  return {
    isValid: issues.length === 0,
    issues,
    textLength: text.length,
    hasMedicalTerms
  };
};
