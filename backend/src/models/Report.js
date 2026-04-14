/**
 * Report Model
 * Mongoose schema for storing medical report analysis results
 */

import mongoose from 'mongoose';

/**
 * Condition Sub-Schema
 * Represents a potential medical condition identified in the report
 */
const conditionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  likelihood: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true
  },
  reason: {
    type: String,
    required: true
  }
}, { _id: false });

/**
 * Abnormal Parameter Sub-Schema
 * Represents a medical parameter that falls outside normal ranges
 */
const abnormalParameterSchema = new mongoose.Schema({
  parameter: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  normalRange: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['High', 'Low', 'Normal'],
    required: true
  }
}, { _id: false });

/**
 * Main Report Schema
 * Stores comprehensive medical report analysis results
 */
const reportSchema = new mongoose.Schema({
  // AI-generated summary of the medical report
  summary: {
    type: String,
    required: [true, 'Summary is required'],
    trim: true
  },

  // Key findings extracted from the report
  keyFindings: [{
    type: String,
    trim: true
  }],

  // Risk assessment score (0-100)
  riskScore: {
    type: Number,
    required: [true, 'Risk score is required'],
    min: [0, 'Risk score cannot be less than 0'],
    max: [100, 'Risk score cannot exceed 100']
  },

  // Risk level category
  riskLevel: {
    type: String,
    required: [true, 'Risk level is required'],
    enum: {
      values: ['Low', 'Moderate', 'High'],
      message: 'Risk level must be Low, Moderate, or High'
    }
  },

  // Potential conditions identified
  conditions: [conditionSchema],

  // Abnormal parameters detected
  abnormalParameters: [abnormalParameterSchema],

  // Medical recommendations (immediate, lifestyle, followUp)
  recommendations: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  // Lifestyle improvement suggestions
  lifestyleSuggestions: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },

  // Critical warning signs requiring immediate attention
  redFlags: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },

  // AI confidence level in the analysis (0-100)
  confidence: {
    type: Number,
    required: [true, 'Confidence score is required'],
    min: [0, 'Confidence cannot be less than 0'],
    max: [100, 'Confidence cannot exceed 100']
  },

  // Original filename of the uploaded report
  fileName: {
    type: String,
    required: [true, 'File name is required'],
    trim: true
  },

  // All parsed parameters
  allParameters: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },

  symptomAnalysis: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  fileAnalysis: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },

  eli10: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },

  insurance: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  
  costComparison: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },

  // Timestamp of when the report was analyzed
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}, {
  // Enable timestamps for tracking
  timestamps: true,
  strict: false,
  
  // Transform output to remove sensitive fields
  toJSON: {
    transform: (doc, ret) => {
      delete ret.__v;
      return ret;
    }
  }
});

// Index for efficient querying
reportSchema.index({ createdAt: -1 });
reportSchema.index({ riskLevel: 1 });

// Create and export the Report model
const Report = mongoose.model('Report', reportSchema);

export default Report;
