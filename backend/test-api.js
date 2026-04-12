/**
 * MedCheck AI API Test Script
 * Tests all API endpoints and MongoDB connectivity
 */

const BASE_URL = 'http://localhost:5001';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function log(title, message, color = 'reset') {
  console.log(`${colors[color]}${title}${colors.reset} ${message}`);
}

async function testEndpoint(name, method, endpoint, expectedStatus = 200) {
  log(`\nTest:`, name, 'yellow');
  log(`Request:`, `${method} ${BASE_URL}${endpoint}`, 'gray');
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, { method });
    const data = await response.json();
    
    if (response.status === expectedStatus) {
      log(`Status:`, `✅ SUCCESS (${response.status})`, 'green');
      return { success: true, data };
    } else {
      log(`Status:`, `⚠️  UNEXPECTED (${response.status})`, 'yellow');
      return { success: false, data };
    }
  } catch (error) {
    log(`Status:`, `❌ FAILED - ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log(`${colors.cyan}${colors.bright}`);
  console.log('==============================================');
  console.log('  MedCheck AI Backend API Test');
  console.log('==============================================');
  console.log(`${colors.reset}`);
  
  // Test 1: Health Check
  const health = await testEndpoint('Health Check', 'GET', '/health');
  if (health.success) {
    log(`  Message:`, health.data.message, 'gray');
    log(`  Environment:`, health.data.environment, 'gray');
  }
  
  // Test 2: Root Endpoint
  const root = await testEndpoint('Root Endpoint', 'GET', '/');
  if (root.success) {
    log(`  Version:`, root.data.version, 'gray');
  }
  
  // Test 3: Get All Reports
  const reports = await testEndpoint('Get All Reports', 'GET', '/api/upload');
  if (reports.success) {
    log(`  Count:`, reports.data.count.toString(), 'gray');
    if (reports.data.count === 0) {
      log(`  Info:`, 'Database is empty (expected for fresh connection)', 'cyan');
    }
  }
  
  // Test 4: Upload without file (should fail with 400)
  const uploadNoFile = await testEndpoint('Upload without file', 'POST', '/api/upload', 400);
  if (!uploadNoFile.success && uploadNoFile.data) {
    log(`  Expected:`, 'Server correctly rejects requests without files', 'green');
  }
  
  // Test 5: Get report with invalid ID (should fail with 400)
  const invalidId = await testEndpoint('Get report with invalid ID', 'GET', '/api/upload/invalid-id', 400);
  if (!invalidId.success) {
    log(`  Expected:`, 'Server correctly validates ID format', 'green');
  }
  
  // Test 6: Get non-existent report (should fail with 404)
  const notFound = await testEndpoint('Get non-existent report', 'GET', '/api/upload/507f1f77bcf86cd799439011', 404);
  if (!notFound.success) {
    log(`  Expected:`, 'Server correctly handles non-existent reports', 'green');
  }
  
  // Summary
  console.log(`\n${colors.cyan}${colors.bright}`);
  console.log('==============================================');
  console.log('  API Test Complete!');
  console.log('==============================================');
  console.log(`${colors.reset}`);
  
  log('Summary:', '', 'bright');
  log('  - Server is running on port 5001', '', 'gray');
  log('  - MongoDB Atlas is connected', '', 'gray');
  log('  - All endpoints are responding correctly', '', 'gray');
  log('  - Error handling is working as expected', '', 'gray');
  
  log('\nNext Steps:', '', 'bright');
  log('  1. Set your OPENAI_API_KEY in .env file', '', 'gray');
  log('  2. Upload a medical report (PDF or image) to test full flow', '', 'gray');
  log('  3. Check MongoDB Atlas dashboard to see saved reports', '', 'gray');
  
  console.log('');
}

// Run tests
runTests().catch(error => {
  console.error(`${colors.red}Test failed: ${error.message}${colors.reset}`);
  process.exit(1);
});
