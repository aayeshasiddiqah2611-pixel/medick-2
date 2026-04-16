/**
 * Upload Controller
 * Handles file upload, text extraction, AI analysis, and database storage
 */

import { extractText, cleanupFile, validateExtractedText } from '../utils/textExtractor.js';
import { analyzeMedicalReport, getFallbackAnalysis } from '../utils/aiService.js';
import { performComprehensiveAnalysis } from '../utils/advancedAnalysisEngine.js';
import { performFileAwareAnalysis } from '../utils/fileAwareAnalysisEngine.js';
import { parseMedicalText } from '../utils/medicalTextParser.js';
import Report from '../models/Report.js';

/**
 * Handle medical report upload and analysis
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
export const uploadAndAnalyze = async (req, res) => {
  let filePath = null;
  
  try {
    // Step 1: Validate file upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a medical report file (PDF or image)'
      });
    }

    filePath = req.file.path;
    const fileName = req.file.originalname;
    const fileSize = req.file.size;
    const mimeType = req.file.mimetype;

    console.log(`📁 File uploaded: ${fileName} (${(fileSize / 1024).toFixed(2)} KB)`);

    // Step 2: Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (fileSize > maxSize) {
      await cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error: 'File too large',
        message: 'Maximum file size is 10MB'
      });
    }

    // Step 3: Extract text from file
    console.log('🔍 Extracting text from file...');
    let extractedText;
    
    try {
      extractedText = await extractText(filePath);
    } catch (extractError) {
      await cleanupFile(filePath);
      
      // Specific error messages for different extraction failures
      if (extractError.message.includes('Unsupported file format')) {
        return res.status(400).json({
          success: false,
          error: 'Unsupported file format',
          message: 'Please upload a PDF or image file (JPG, PNG, BMP, TIFF)'
        });
      }
      
      if (extractError.message.includes('OCR')) {
        return res.status(422).json({
          success: false,
          error: 'Text extraction failed',
          message: 'Could not read text from the image. Please ensure the image is clear and text is readable.'
        });
      }
      
      if (extractError.message.includes('PDF')) {
        return res.status(422).json({
          success: false,
          error: 'PDF extraction failed',
          message: 'Could not extract text from PDF. The file may be scanned or image-based.'
        });
      }
      
      throw extractError;
    }

    // Step 4: Validate extracted text
    const validation = validateExtractedText(extractedText);
    
    if (!validation.isValid) {
      await cleanupFile(filePath);
      return res.status(422).json({
        success: false,
        error: 'Invalid report content',
        message: validation.issues.join('. '),
        details: {
          textLength: validation.textLength,
          hasMedicalTerms: validation.hasMedicalTerms
        }
      });
    }

    console.log(`✅ Text extracted successfully (${extractedText.length} characters)`);
    console.log(`🩺 Medical terms detected: ${validation.hasMedicalTerms ? 'Yes' : 'No'}`);

    // Parse patient data from request
    let patientData = {};
    if (req.body.patientData) {
      try {
        patientData = JSON.parse(req.body.patientData);
        console.log('👤 Patient data parsed:', JSON.stringify(patientData));
      } catch (e) {
        console.log('⚠️ Could not parse patient data, using defaults');
      }
    }

    // Step 5: Perform FILE-AWARE comprehensive analysis
    console.log('🤖 Performing FILE-AWARE medical analysis...');
    console.log('📝 File text length:', extractedText.length);
    console.log('🩺 User symptoms:', patientData.symptoms || []);
    
    let analysis;
    let isFallback = false;
    
    try {
      // Use the new file-aware analysis engine
      analysis = await performFileAwareAnalysis({
        fileText: extractedText,
        userSymptoms: patientData.symptoms || [],
        patientData: patientData,
        fileName: fileName,
        useAI: false // Use rule-based for reliability
      });
      
      console.log('✅ File-aware analysis completed');
      console.log('📊 Analysis results:', {
        conditions: analysis.symptomAnalysis?.potentialConditions?.length || 0,
        riskLevel: analysis.riskLevel,
        confidence: analysis.confidence,
        fileSymptoms: analysis.fileAnalysis?.detectedSymptoms?.length || 0
      });
      
      // Enhance with AI if available (optional)
      try {
        if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
          console.log('🤖 Attempting AI enhancement...');
          const aiAnalysis = await analyzeMedicalReport(extractedText, fileName);
          if (aiAnalysis && aiAnalysis.summary) {
            analysis.summary = aiAnalysis.summary;
            analysis.confidence = Math.max(analysis.confidence, aiAnalysis.confidence || 0);
            console.log('✅ AI enhancement applied');
          }
        }
      } catch (aiError) {
        console.log('⚠️ AI enhancement skipped:', aiError.message);
      }
    } catch (analysisError) {
      console.error('❌ File-aware analysis failed:', analysisError.message);
      console.error(analysisError.stack);
      
      // Fallback to basic analysis
      console.log('🔄 Falling back to basic analysis...');
      try {
        analysis = await performComprehensiveAnalysis({
          text: extractedText,
          patientData: patientData,
          fileName: fileName
        });
      } catch (fallbackError) {
        console.error('❌ Fallback analysis also failed:', fallbackError.message);
        analysis = getFallbackAnalysis(fileName);
        isFallback = true;
      }
    }

    // Step 6: Save to database (if connected)
    let savedReport = null;
    let reportId = null;
    
    try {
      if (process.env.MONGO_URI) {
        console.log('💾 Saving to database...');
        
        // Normalize risk level
        const normalizeRiskLevel = (level) => {
          if (!level) return 'Moderate';
          const levelStr = String(level).toLowerCase();
          if (levelStr.includes('critical') || levelStr.includes('high')) return 'High';
          if (levelStr.includes('medium') || levelStr.includes('moderate')) return 'Moderate';
          if (levelStr.includes('low')) return 'Low';
          return 'Moderate';
        };

        const reportData = {
          summary: analysis.summary || 'Analysis completed',
          simpleSummary: analysis.simpleSummary || analysis.summary || 'Report analyzed',
          keyFindings: analysis.keyFindings,
          allParameters: analysis.labAnalysis?.parameters || [],
          riskScore: Math.min(100, Math.max(0, analysis.riskScore || 50)),
          riskLevel: normalizeRiskLevel(analysis.riskLevel),
          conditions: analysis.symptomAnalysis?.potentialConditions || [],
          abnormalParameters: analysis.labAnalysis?.parameters?.filter(p => p.status && p.status !== 'Normal') || [],
          recommendations: analysis.recommendations,
          lifestyleSuggestions: analysis.recommendations?.lifestyle || ['Consult healthcare provider for personalized advice'],
          redFlags: analysis.redFlags,
          confidence: Math.min(100, Math.max(0, analysis.confidence || 50)),
          fileName: fileName,
          fileAnalysis: analysis.fileAnalysis,
          symptomAnalysis: analysis.symptomAnalysis,
          eli10: analysis.eli10,
          insurance: analysis.insurance,
          costComparison: analysis.costComparison,
          metadata: analysis.metadata
        };

        savedReport = await Report.create(reportData);
        reportId = savedReport._id;
        console.log(`✅ Report saved to database (ID: ${reportId})`);
      } else {
        console.log('⚠️  Database not connected. Skipping persistence.');
        reportId = 'temp-' + Date.now();
      }
    } catch (dbError) {
      console.error('⚠️  Database save failed:', dbError.message);
      console.error('Validation errors:', dbError.errors ? Object.keys(dbError.errors) : 'Unknown');
      reportId = 'temp-' + Date.now();
    }

    // Step 7: Cleanup uploaded file
    await cleanupFile(filePath);
    filePath = null; // Mark as cleaned up

    // Step 8: Return success response
    const responseData = savedReport || {
      summary: analysis.summary,
      simpleSummary: analysis.simpleSummary,
      keyFindings: analysis.keyFindings,
      allParameters: analysis.labAnalysis?.parameters || [],
      riskScore: analysis.riskScore,
      riskLevel: analysis.riskLevel,
      conditions: analysis.symptomAnalysis?.potentialConditions || [],
      abnormalParameters: analysis.labAnalysis?.parameters?.filter(p => p.status !== 'Normal') || [],
      recommendations: analysis.recommendations,
      lifestyleSuggestions: analysis.recommendations?.lifestyle || [],
      redFlags: analysis.redFlags,
      confidence: analysis.confidence,
      fileName: fileName,
      fileAnalysis: analysis.fileAnalysis,
      symptomAnalysis: analysis.symptomAnalysis,
      eli10: analysis.eli10,
      insurance: analysis.insurance,
      costComparison: analysis.costComparison,
      homeRemedies: analysis.homeRemedies,
      metadata: analysis.metadata,
      createdAt: new Date()
    };

    const response = {
      success: true,
      message: isFallback 
        ? 'Analysis completed with fallback mode due to AI service issue'
        : 'Medical report analyzed successfully',
      data: {
        reportId: reportId,
        fileName: responseData.fileName,
        summary: responseData.summary,
        simpleSummary: responseData.simpleSummary,
        keyFindings: responseData.keyFindings,
        allParameters: responseData.allParameters,
        riskScore: responseData.riskScore,
        riskLevel: responseData.riskLevel,
        conditions: responseData.conditions,
        abnormalParameters: responseData.abnormalParameters,
        recommendations: responseData.recommendations,
        lifestyleSuggestions: responseData.lifestyleSuggestions,
        redFlags: responseData.redFlags,
        confidence: responseData.confidence,
        fileAnalysis: responseData.fileAnalysis,
        symptomAnalysis: responseData.symptomAnalysis,
        eli10: responseData.eli10,
        insurance: responseData.insurance,
        costComparison: responseData.costComparison,
        homeRemedies: responseData.homeRemedies,
        metadata: responseData.metadata,
        createdAt: responseData.createdAt,
        isFallback: isFallback,
        persisted: !!savedReport
      }
    };

    // Add warning if red flags detected
    if (responseData.redFlags && responseData.redFlags.length > 0) {
      response.warning = 'Critical warning signs detected. Please consult a healthcare professional immediately.';
    }

    res.status(200).json(response);

  } catch (error) {
    console.error('❌ Upload and analysis error:', error);
    
    // Cleanup file if still exists
    if (filePath) {
      await cleanupFile(filePath).catch(() => {});
    }
    
    // Handle specific error types
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: Object.values(error.errors).map(e => e.message).join(', ')
      });
    }
    
    if (error.name === 'MongoServerError') {
      return res.status(500).json({
        success: false,
        error: 'Database Error',
        message: 'Failed to save report to database. Please try again.'
      });
    }
    
    // Generic error response
    res.status(500).json({
      success: false,
      error: 'Analysis Failed',
      message: error.message || 'An unexpected error occurred during analysis'
    });
  }
};

/**
 * Get all reports (for history/audit purposes)
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
export const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .select('-__v')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });

  } catch (error) {
    console.error('❌ Get reports error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve reports',
      message: error.message
    });
  }
};

/**
 * Get single report by ID
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id).select('-__v');

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
        message: `No report found with ID: ${id}`
      });
    }

    res.status(200).json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error('❌ Get report error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid report ID',
        message: 'The provided ID is not valid'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve report',
      message: error.message
    });
  }
};

/**
 * Delete a report
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
export const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findByIdAndDelete(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
        message: `No report found with ID: ${id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully',
      data: {
        deletedReportId: id
      }
    });

  } catch (error) {
    console.error('❌ Delete report error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid report ID',
        message: 'The provided ID is not valid'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to delete report',
      message: error.message
    });
  }
};
