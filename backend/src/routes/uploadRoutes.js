/**
 * Upload Routes
 * Defines routes for file upload and report management
 */

import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  uploadAndAnalyze,
  getAllReports,
  getReportById,
  deleteReport
} from '../controllers/uploadController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

/**
 * Configure Multer Storage
 * Handles file upload destination and naming
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Upload files to the uploads directory
    const uploadPath = path.join(__dirname, '../../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Create unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const safeFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${safeFilename}`);
  }
});

/**
 * File Filter
 * Accept PDF, images, and text files
 */
const fileFilter = (req, file, cb) => {
  // Allowed MIME types
  const allowedMimes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/bmp',
    'image/tiff',
    'image/gif',
    'image/webp',
    'text/plain',
    'text/csv',
    'application/octet-stream' // Some text files may have this
  ];

  // Allowed extensions
  const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif', '.gif', '.webp', '.txt', '.csv', '.md'];
  
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Check extension first (more reliable for text files)
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, image files (JPG, PNG, BMP, TIFF, GIF, WEBP), and text files (TXT, CSV) are allowed.'), false);
  }
};

/**
 * Multer Upload Configuration
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max file size
    files: 1 // Only 1 file per request
  }
});

/**
 * Handle Multer Errors
 */
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large',
        message: 'Maximum file size is 10MB'
      });
    }
    
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Too many files',
        message: 'Only one file can be uploaded at a time'
      });
    }
    
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected file field',
        message: 'File must be uploaded with field name "report"'
      });
    }
    
    return res.status(400).json({
      success: false,
      error: 'Upload error',
      message: err.message
    });
  }
  
  // Other errors (like file filter rejection)
  if (err) {
    return res.status(400).json({
      success: false,
      error: 'Upload failed',
      message: err.message
    });
  }
  
  next();
};

/**
 * @route   POST /api/upload
 * @desc    Upload and analyze medical report
 * @access  Public
 */
router.post(
  '/',
  upload.single('report'),
  handleMulterError,
  uploadAndAnalyze
);

/**
 * @route   GET /api/upload
 * @desc    Get all reports
 * @access  Public
 */
router.get('/', getAllReports);

/**
 * @route   GET /api/upload/:id
 * @desc    Get single report by ID
 * @access  Public
 */
router.get('/:id', getReportById);

/**
 * @route   DELETE /api/upload/:id
 * @desc    Delete a report
 * @access  Public
 */
router.delete('/:id', deleteReport);

export default router;
