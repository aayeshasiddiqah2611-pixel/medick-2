/**
 * MedCheck AI API Service
 * Handles all communication between frontend and backend
 */

const API_BASE_URL = 'http://localhost:5001/api';

/**
 * Upload medical report for analysis
 * @param {File} file - The medical report file (PDF or image)
 * @param {Object} patientData - Patient information
 * @returns {Promise<Object>} - Analysis results
 */
export const uploadReport = async (file, patientData = {}) => {
  const formData = new FormData();
  formData.append('report', file);
  
  // Add patient data as JSON string
  if (patientData) {
    formData.append('patientData', JSON.stringify(patientData));
  }

  try {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Upload failed');
    }

    return data;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

/**
 * Get all reports from database
 * @returns {Promise<Array>} - List of reports
 */
export const getAllReports = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/upload`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reports');
    }

    return data.data || [];
  } catch (error) {
    console.error('Get reports error:', error);
    throw error;
  }
};

/**
 * Get single report by ID
 * @param {string} reportId - Report ID
 * @returns {Promise<Object>} - Report data
 */
export const getReportById = async (reportId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/upload/${reportId}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch report');
    }

    return data.data;
  } catch (error) {
    console.error('Get report error:', error);
    throw error;
  }
};

/**
 * Delete a report
 * @param {string} reportId - Report ID to delete
 * @returns {Promise<Object>} - Deletion confirmation
 */
export const deleteReport = async (reportId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/upload/${reportId}`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete report');
    }

    return data;
  } catch (error) {
    console.error('Delete report error:', error);
    throw error;
  }
};

/**
 * Check backend health status
 * @returns {Promise<boolean>} - True if backend is healthy
 */
export const checkBackendHealth = async () => {
  try {
    const response = await fetch('http://localhost:5001/health');
    return response.ok;
  } catch (error) {
    return false;
  }
};
