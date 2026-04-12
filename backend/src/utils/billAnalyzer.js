/**
 * Bill Analyzer
 * Analyzes medical bills, compares costs, and provides savings recommendations
 */

// Average costs for common medical tests in India (INR)
export const TEST_COST_DATABASE = {
  'cbc': { name: 'CBC (Complete Blood Count)', min: 200, max: 500, avg: 300 },
  'esr': { name: 'ESR', min: 100, max: 250, avg: 150 },
  'blood sugar fasting': { name: 'Blood Sugar Fasting', min: 80, max: 200, avg: 120 },
  'blood sugar pp': { name: 'Blood Sugar PP', min: 80, max: 200, avg: 120 },
  'hba1c': { name: 'HbA1c', min: 300, max: 600, avg: 400 },
  'lipid profile': { name: 'Lipid Profile', min: 400, max: 900, avg: 600 },
  'liver function test': { name: 'Liver Function Test', min: 500, max: 1200, avg: 800 },
  'kidney function test': { name: 'Kidney Function Test', min: 500, max: 1200, avg: 800 },
  'thyroid profile': { name: 'Thyroid Profile (T3, T4, TSH)', min: 400, max: 800, avg: 600 },
  'tsh': { name: 'TSH', min: 200, max: 400, avg: 300 },
  'urine routine': { name: 'Urine Routine', min: 100, max: 250, avg: 150 },
  'urine culture': { name: 'Urine Culture', min: 400, max: 800, avg: 600 },
  'crp': { name: 'CRP (C-Reactive Protein)', min: 300, max: 600, avg: 400 },
  'vitamin d': { name: 'Vitamin D', min: 800, max: 1500, avg: 1000 },
  'vitamin b12': { name: 'Vitamin B12', min: 600, max: 1200, avg: 800 },
  'iron studies': { name: 'Iron Studies', min: 600, max: 1200, avg: 900 },
  'calcium': { name: 'Calcium', min: 150, max: 300, avg: 200 },
  'phosphorus': { name: 'Phosphorus', min: 150, max: 300, avg: 200 },
  'sodium': { name: 'Sodium', min: 150, max: 300, avg: 200 },
  'potassium': { name: 'Potassium', min: 150, max: 300, avg: 200 },
  'ecg': { name: 'ECG', min: 200, max: 500, avg: 300 },
  'chest x-ray': { name: 'Chest X-Ray', min: 300, max: 600, avg: 400 },
  'ultrasound': { name: 'Ultrasound', min: 800, max: 2000, avg: 1200 },
  'ct scan': { name: 'CT Scan', min: 3000, max: 8000, avg: 5000 },
  'mri': { name: 'MRI', min: 5000, max: 15000, avg: 8000 },
  'blood group': { name: 'Blood Group', min: 100, max: 200, avg: 150 },
  'rh factor': { name: 'Rh Factor', min: 100, max: 200, avg: 150 },
  'hiv': { name: 'HIV Test', min: 300, max: 600, avg: 400 },
  'hepatitis b': { name: 'Hepatitis B', min: 400, max: 800, avg: 600 },
  'hepatitis c': { name: 'Hepatitis C', min: 500, max: 1000, avg: 700 },
  'widal': { name: 'Widal Test', min: 200, max: 400, avg: 300 },
  'dengue': { name: 'Dengue Test', min: 600, max: 1200, avg: 800 },
  'malaria': { name: 'Malaria Test', min: 150, max: 300, avg: 200 },
  'typhoid': { name: 'Typhoid Test', min: 400, max: 800, avg: 600 },
  'uric acid': { name: 'Uric Acid', min: 150, max: 300, avg: 200 },
  'rheumatoid factor': { name: 'Rheumatoid Factor', min: 400, max: 800, avg: 600 },
  'troponin': { name: 'Troponin', min: 800, max: 1500, avg: 1000 },
  'd-dimer': { name: 'D-Dimer', min: 800, max: 1500, avg: 1100 },
  'procalcitonin': { name: 'Procalcitonin', min: 1500, max: 3000, avg: 2000 },
  'prolactin': { name: 'Prolactin', min: 500, max: 1000, avg: 700 },
  'testosterone': { name: 'Testosterone', min: 800, max: 1500, avg: 1100 },
  'progesterone': { name: 'Progesterone', min: 600, max: 1200, avg: 800 },
  'estrogen': { name: 'Estrogen', min: 600, max: 1200, avg: 800 },
  'psa': { name: 'PSA (Prostate)', min: 800, max: 1500, avg: 1100 },
  'cea': { name: 'CEA (Cancer Marker)', min: 1000, max: 2000, avg: 1500 },
  'ca-125': { name: 'CA-125', min: 1200, max: 2500, avg: 1800 },
  'afp': { name: 'AFP (Alpha Fetoprotein)', min: 800, max: 1500, avg: 1100 },
  'hba1c': { name: 'HbA1c', min: 350, max: 700, avg: 500 },
  'microalbumin': { name: 'Microalbumin', min: 400, max: 800, avg: 600 },
  'creatinine': { name: 'Creatinine', min: 150, max: 300, avg: 200 },
  'urea': { name: 'Urea', min: 150, max: 300, avg: 200 },
  'bilirubin': { name: 'Bilirubin', min: 200, max: 400, avg: 300 },
  'sgpt': { name: 'SGPT (ALT)', min: 150, max: 300, avg: 200 },
  'sgot': { name: 'SGOT (AST)', min: 150, max: 300, avg: 200 },
  'alkaline phosphatase': { name: 'Alkaline Phosphatase', min: 200, max: 400, avg: 300 },
  'ggt': { name: 'GGT', min: 250, max: 500, avg: 350 },
  'total protein': { name: 'Total Protein', min: 200, max: 400, avg: 300 },
  'albumin': { name: 'Albumin', min: 200, max: 400, avg: 300 },
  'globulin': { name: 'Globulin', min: 200, max: 400, avg: 300 }
};

// Common health packages and their costs
export const HEALTH_PACKAGES = [
  {
    name: 'Basic Health Checkup',
    tests: ['CBC', 'Blood Sugar Fasting', 'Lipid Profile', 'Liver Function Test', 'Kidney Function Test', 'Urine Routine'],
    cost: { min: 1200, max: 2500, avg: 1800 },
    suitable: ['General screening', 'Annual checkup', 'Pre-employment']
  },
  {
    name: 'Comprehensive Health Checkup',
    tests: ['CBC', 'ESR', 'Blood Sugar Fasting', 'Blood Sugar PP', 'HbA1c', 'Lipid Profile', 'Liver Function Test', 'Kidney Function Test', 'Thyroid Profile', 'Urine Routine', 'Vitamin D', 'Vitamin B12', 'Calcium'],
    cost: { min: 3000, max: 6000, avg: 4500 },
    suitable: ['Detailed health assessment', 'Above 40 years', 'Family history of diseases']
  },
  {
    name: 'Diabetes Screening',
    tests: ['Blood Sugar Fasting', 'Blood Sugar PP', 'HbA1c', 'Microalbumin', 'Kidney Function Test', 'Lipid Profile'],
    cost: { min: 1500, max: 3000, avg: 2200 },
    suitable: ['Diabetes monitoring', 'Prediabetes check', 'Family history of diabetes']
  },
  {
    name: 'Heart Health Package',
    tests: ['Lipid Profile', 'ECG', 'Troponin', 'CRP', 'CBC', 'Blood Sugar Fasting'],
    cost: { min: 1500, max: 3000, avg: 2200 },
    suitable: ['Heart disease risk', 'High BP patients', 'Family history of heart disease']
  },
  {
    name: 'Women\'s Health Package',
    tests: ['CBC', 'Thyroid Profile', 'Vitamin D', 'Vitamin B12', 'Iron Studies', 'Calcium', 'Blood Sugar Fasting', 'Lipid Profile'],
    cost: { min: 2500, max: 5000, avg: 3500 },
    suitable: ['Women above 30', 'Menopause screening', 'Anemia check']
  },
  {
    name: 'Senior Citizen Package',
    tests: ['CBC', 'ESR', 'Blood Sugar Fasting', 'Blood Sugar PP', 'HbA1c', 'Lipid Profile', 'Liver Function Test', 'Kidney Function Test', 'Thyroid Profile', 'Vitamin D', 'Vitamin B12', 'Calcium', 'ECG', 'Chest X-Ray'],
    cost: { min: 4000, max: 8000, avg: 6000 },
    suitable: ['Above 60 years', 'Comprehensive screening', 'Multiple health concerns']
  }
];

// Alternative lab options with cost savings
export const LAB_OPTIONS = [
  { name: 'Thyrocare', discount: 'Up to 50% off', quality: 'NABL Accredited', homeCollection: true },
  { name: 'Dr. Lal PathLabs', discount: 'Up to 30% off', quality: 'NABL Accredited', homeCollection: true },
  { name: 'SRL Diagnostics', discount: 'Up to 35% off', quality: 'NABL Accredited', homeCollection: true },
  { name: 'Metropolis', discount: 'Up to 25% off', quality: 'NABL Accredited', homeCollection: true },
  { name: 'Apollo Diagnostics', discount: 'Up to 20% off', quality: 'NABL Accredited', homeCollection: true }
];

/**
 * Extract test names from bill text
 * @param {string} billText - OCR extracted bill text
 * @returns {Array} - Extracted tests with costs
 */
export const extractTestsFromBill = (billText) => {
  const tests = [];
  const lines = billText.toLowerCase().split('\n');
  
  lines.forEach(line => {
    // Try to match test names
    Object.entries(TEST_COST_DATABASE).forEach(([key, data]) => {
      if (line.includes(key) || line.includes(data.name.toLowerCase())) {
        // Try to extract cost
        const costMatch = line.match(/(\d{3,5})/);
        const cost = costMatch ? parseInt(costMatch[1]) : null;
        
        tests.push({
          name: data.name,
          cost: cost,
          marketAvg: data.avg,
          isOverpriced: cost && cost > data.max * 1.2
        });
      }
    });
  });
  
  return tests;
};

/**
 * Analyze bill and provide cost comparison
 * @param {Array} tests - Array of tests from bill
 * @returns {Object} - Analysis results
 */
export const analyzeBill = (tests) => {
  if (!tests || tests.length === 0) {
    return {
      totalBilled: 0,
      marketAverage: 0,
      potentialSavings: 0,
      overpricedTests: [],
      recommendations: []
    };
  }
  
  const totalBilled = tests.reduce((sum, t) => sum + (t.cost || 0), 0);
  const marketAverage = tests.reduce((sum, t) => sum + (t.marketAvg || 0), 0);
  const overpricedTests = tests.filter(t => t.isOverpriced);
  
  // Calculate potential savings
  let potentialSavings = 0;
  if (totalBilled > marketAverage) {
    potentialSavings = totalBilled - marketAverage;
  }
  
  // Additional savings from package deals
  const packageSavings = calculatePackageSavings(tests);
  
  return {
    totalBilled,
    marketAverage,
    potentialSavings: potentialSavings + packageSavings,
    overpricedTests,
    savingsPercentage: totalBilled > 0 ? Math.round((potentialSavings / totalBilled) * 100) : 0,
    recommendations: generateSavingsRecommendations(tests, packageSavings)
  };
};

/**
 * Calculate savings from health packages
 * @param {Array} tests - Array of tests
 * @returns {number} - Potential savings
 */
const calculatePackageSavings = (tests) => {
  const testNames = tests.map(t => t.name.toLowerCase());
  let maxSavings = 0;
  
  HEALTH_PACKAGES.forEach(pkg => {
    const matchingTests = pkg.tests.filter(t => 
      testNames.some(name => name.includes(t.toLowerCase()) || t.toLowerCase().includes(name))
    );
    
    if (matchingTests.length >= 3) {
      const individualCost = matchingTests.reduce((sum, t) => {
        const testData = Object.values(TEST_COST_DATABASE).find(td => 
          td.name.toLowerCase().includes(t.toLowerCase())
        );
        return sum + (testData?.avg || 0);
      }, 0);
      
      const savings = individualCost - pkg.cost.avg;
      if (savings > maxSavings) {
        maxSavings = savings;
      }
    }
  });
  
  return maxSavings;
};

/**
 * Generate savings recommendations
 * @param {Array} tests - Array of tests
 * @param {number} packageSavings - Package savings amount
 * @returns {Array} - Recommendations
 */
const generateSavingsRecommendations = (tests, packageSavings) => {
  const recommendations = [];
  
  // Check for overpriced tests
  const overpriced = tests.filter(t => t.isOverpriced);
  if (overpriced.length > 0) {
    recommendations.push({
      type: 'price_alert',
      title: 'Overpriced Tests Detected',
      description: `${overpriced.length} test(s) are priced above market rates`,
      potentialSavings: overpriced.reduce((sum, t) => sum + (t.cost - t.marketAvg), 0),
      action: 'Compare prices at other NABL accredited labs'
    });
  }
  
  // Check for package opportunities
  if (packageSavings > 500) {
    recommendations.push({
      type: 'package_deal',
      title: 'Health Package Available',
      description: 'Your tests could be part of a health package for better value',
      potentialSavings: packageSavings,
      action: 'Ask for health package pricing'
    });
  }
  
  // Check for online booking discounts
  recommendations.push({
    type: 'online_discount',
    title: 'Online Booking Discount',
    description: 'Book through lab websites or apps for 10-30% discount',
    potentialSavings: Math.round(tests.reduce((sum, t) => sum + (t.cost || t.marketAvg), 0) * 0.2),
    action: 'Book online for instant discount'
  });
  
  // Check for home collection
  const homeCollectionEligible = tests.length >= 3;
  if (homeCollectionEligible) {
    recommendations.push({
      type: 'home_collection',
      title: 'Free Home Collection',
      description: 'Most labs offer free home collection for 3+ tests',
      potentialSavings: 0,
      action: 'Schedule home collection to save travel time'
    });
  }
  
  return recommendations;
};

/**
 * Get fair price estimate for tests
 * @param {Array} testNames - Array of test names
 * @returns {Object} - Price estimate
 */
export const getFairPriceEstimate = (testNames) => {
  const estimates = testNames.map(name => {
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const testData = Object.entries(TEST_COST_DATABASE).find(([k, v]) => 
      k.includes(key) || v.name.toLowerCase().includes(name.toLowerCase())
    );
    
    if (testData) {
      return {
        name: testData[1].name,
        fairPrice: { min: testData[1].min, max: testData[1].max, avg: testData[1].avg }
      };
    }
    
    return { name, fairPrice: null };
  });
  
  const totalAvg = estimates.reduce((sum, e) => sum + (e.fairPrice?.avg || 0), 0);
  const totalMin = estimates.reduce((sum, e) => sum + (e.fairPrice?.min || 0), 0);
  const totalMax = estimates.reduce((sum, e) => sum + (e.fairPrice?.max || 0), 0);
  
  return {
    tests: estimates,
    total: { min: totalMin, max: totalMax, avg: totalAvg }
  };
};

/**
 * Find best lab options for tests
 * @param {Array} testNames - Array of test names
 * @returns {Array} - Lab options with pricing
 */
export const findBestLabOptions = (testNames) => {
  const fairPrice = getFairPriceEstimate(testNames);
  
  return LAB_OPTIONS.map(lab => {
    const discountMatch = lab.discount.match(/(\d+)/);
    const discountPercent = discountMatch ? parseInt(discountMatch[1]) : 0;
    const discountedPrice = Math.round(fairPrice.total.avg * (1 - discountPercent / 100));
    
    return {
      name: lab.name,
      originalPrice: fairPrice.total.avg,
      discountedPrice,
      savings: fairPrice.total.avg - discountedPrice,
      discount: lab.discount,
      quality: lab.quality,
      homeCollection: lab.homeCollection,
      rating: getLabRating(lab.name)
    };
  }).sort((a, b) => a.discountedPrice - b.discountedPrice);
};

/**
 * Get lab rating (mock data)
 * @param {string} labName - Lab name
 * @returns {number} - Rating out of 5
 */
const getLabRating = (labName) => {
  const ratings = {
    'Thyrocare': 4.3,
    'Dr. Lal PathLabs': 4.5,
    'SRL Diagnostics': 4.2,
    'Metropolis': 4.4,
    'Apollo Diagnostics': 4.6
  };
  return ratings[labName] || 4.0;
};

export default {
  TEST_COST_DATABASE,
  HEALTH_PACKAGES,
  LAB_OPTIONS,
  extractTestsFromBill,
  analyzeBill,
  getFairPriceEstimate,
  findBestLabOptions
};
