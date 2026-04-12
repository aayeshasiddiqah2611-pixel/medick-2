/**
 * Text Extraction Utility
 * Handles extraction of text from PDF, image, and text files
 */

import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import Tesseract from 'tesseract.js';
import path from 'path';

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
 * Extract text from image using OCR
 * @param {string} filePath - Path to the image file
 * @returns {Promise<string>} - Extracted text content
 */
export const extractFromImage = async (filePath) => {
  try {
    console.log('🖼️ Starting OCR on image...');
    
    // Validate file exists
    await fs.access(filePath);
    
    // Perform OCR using Tesseract.js
    const result = await Tesseract.recognize(
      filePath,
      'eng', // English language
      {
        logger: (m) => {
          // Log progress for debugging
          if (m.status === 'recognizing text') {
            console.log(`📝 OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        }
      }
    );
    
    console.log(`✅ OCR completed. Confidence: ${result.data.confidence}%`);
    
    // Extract and clean text
    const extractedText = result.data.text
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .replace(/\n+/g, '\n') // Normalize newlines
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
