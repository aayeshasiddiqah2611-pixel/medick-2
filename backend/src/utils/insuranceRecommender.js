/**
 * Insurance Recommender
 * Recommends insurance plans based on health profile and analysis
 */

// Health insurance plans database
export const INSURANCE_PLANS = [
  {
    provider: 'Star Health',
    planName: 'Comprehensive Insurance',
    type: 'Individual',
    sumInsured: [300000, 500000, 1000000],
    premium: { min: 8000, max: 25000 },
    features: [
      'No room rent cap',
      'Pre-existing disease coverage after 3 years',
      'AYUSH treatment covered',
      'Day care procedures covered',
      'Domiciliary hospitalization'
    ],
    waitingPeriod: { preExisting: 36, specificIllness: 24 },
    networkHospitals: 14000,
    claimSettlementRatio: 94,
    bestFor: ['Comprehensive coverage', 'No room rent limits', 'AYUSH coverage']
  },
  {
    provider: 'HDFC Ergo',
    planName: 'Optima Secure',
    type: 'Individual/Family',
    sumInsured: [500000, 1000000, 2000000, 5000000],
    premium: { min: 12000, max: 45000 },
    features: [
      '2X Secure Benefit from Day 1',
      'No room rent restriction',
      'Pre-existing disease coverage after 3 years',
      'Mental illness coverage',
      'Bariatric surgery covered'
    ],
    waitingPeriod: { preExisting: 36, specificIllness: 24 },
    networkHospitals: 13000,
    claimSettlementRatio: 97,
    bestFor: ['High coverage', 'Mental health coverage', 'Bariatric surgery']
  },
  {
    provider: 'ICICI Lombard',
    planName: 'Complete Health Insurance',
    type: 'Individual/Family',
    sumInsured: [200000, 300000, 500000, 1000000],
    premium: { min: 7000, max: 30000 },
    features: [
      'Wellness benefits',
      'OPD cover available',
      'Pre-existing disease coverage after 2 years',
      'International coverage for emergency',
      'Health checkup annually'
    ],
    waitingPeriod: { preExisting: 24, specificIllness: 24 },
    networkHospitals: 11000,
    claimSettlementRatio: 96,
    bestFor: ['Wellness focus', 'OPD coverage', 'Faster pre-existing coverage']
  },
  {
    provider: 'Niva Bupa (formerly Max Bupa)',
    planName: 'ReAssure 2.0',
    type: 'Individual/Family',
    sumInsured: [500000, 1000000, 2000000, 5000000],
    premium: { min: 15000, max: 50000 },
    features: [
      'Unlimited recharge of sum insured',
      'No room rent restriction',
      'Pre-existing disease coverage after 3 years',
      'International coverage',
      'Second opinion for critical illness'
    ],
    waitingPeriod: { preExisting: 36, specificIllness: 24 },
    networkHospitals: 10000,
    claimSettlementRatio: 96,
    bestFor: ['Unlimited recharge', 'International coverage', 'Second opinion']
  },
  {
    provider: 'Care Health',
    planName: 'Care Supreme',
    type: 'Individual/Family',
    sumInsured: [500000, 700000, 1000000, 1500000],
    premium: { min: 9000, max: 35000 },
    features: [
      'Unlimited automatic recharge',
      'No claim bonus up to 500%',
      'Pre-existing disease coverage after 4 years',
      'Ambulance cover up to Rs. 5000',
      'Domiciliary treatment'
    ],
    waitingPeriod: { preExisting: 48, specificIllness: 24 },
    networkHospitals: 16500,
    claimSettlementRatio: 95,
    bestFor: ['High NCB', 'Large hospital network', 'Automatic recharge']
  },
  {
    provider: 'Aditya Birla',
    planName: 'Activ Health Platinum',
    type: 'Individual/Family',
    sumInsured: [200000, 400000, 600000, 1000000],
    premium: { min: 8000, max: 28000 },
    features: [
      'Chronic management program',
      'Health returns up to 30%',
      'Pre-existing disease coverage after 3 years',
      'Road ambulance cover',
      'Health assessment covered'
    ],
    waitingPeriod: { preExisting: 36, specificIllness: 24 },
    networkHospitals: 10000,
    claimSettlementRatio: 94,
    bestFor: ['Chronic disease management', 'Health returns', 'Wellness focus']
  },
  {
    provider: 'New India Assurance',
    planName: 'Mediclaim Policy',
    type: 'Individual/Family',
    sumInsured: [100000, 200000, 300000, 500000],
    premium: { min: 5000, max: 18000 },
    features: [
      'Government undertaking',
 'Pre-existing disease coverage after 4 years',
      'Day care procedures',
      'Ambulance charges covered',
      'Affordable premiums'
    ],
    waitingPeriod: { preExisting: 48, specificIllness: 24 },
    networkHospitals: 15000,
    claimSettlementRatio: 92,
    bestFor: ['Budget-friendly', 'Government backing', 'Basic coverage']
  },
  {
    provider: 'Oriental Insurance',
    planName: 'Happy Family Floater',
    type: 'Family Floater',
    sumInsured: [100000, 200000, 300000, 500000, 1000000],
    premium: { min: 6000, max: 22000 },
    features: [
      'Family floater option',
      'Pre-existing disease coverage after 4 years',
      'AYUSH treatment covered',
      'Day care procedures',
      'Health checkup benefit'
    ],
    waitingPeriod: { preExisting: 48, specificIllness: 24 },
    networkHospitals: 8000,
    claimSettlementRatio: 93,
    bestFor: ['Family coverage', 'AYUSH treatment', 'Budget option']
  }
];

// Critical illness plans
export const CRITICAL_ILLNESS_PLANS = [
  {
    provider: 'HDFC Life',
    planName: 'Cancer Care',
    coverage: 1000000,
    premium: { min: 1500, max: 5000 },
    illnesses: ['Cancer (all stages)', 'Carcinoma in situ'],
    features: ['Lump sum payout', 'Income benefit', 'Premium waiver']
  },
  {
    provider: 'ICICI Prudential',
    planName: 'Critical Illness Cover',
    coverage: 2000000,
    premium: { min: 3000, max: 8000 },
    illnesses: ['Cancer', 'Heart Attack', 'Stroke', 'Kidney Failure', 'Major Organ Transplant'],
    features: ['Covers 34 critical illnesses', 'Lump sum benefit', 'Tax benefits']
  },
  {
    provider: 'Bajaj Allianz',
    planName: 'Critical Illness Policy',
    coverage: 1500000,
    premium: { min: 2500, max: 7000 },
    illnesses: ['10 major critical illnesses'],
    features: ['Affordable premium', 'Quick claim settlement', 'Renewable for life']
  }
];

// Top-up/Super top-up plans
export const TOPUP_PLANS = [
  {
    provider: 'HDFC Ergo',
    planName: 'Health Suraksha Top-up',
    deductible: 500000,
    coverage: 1000000,
    premium: { min: 2000, max: 6000 },
    features: ['Covers hospitalization above deductible', 'Cashless facility', 'Tax benefits']
  },
  {
    provider: 'Star Health',
    planName: 'Super Surplus',
    deductible: 300000,
    coverage: 2000000,
    premium: { min: 3000, max: 8000 },
    features: ['Super top-up coverage', 'Aggregate deductible', 'Multiple claims in a year']
  }
];

// Senior citizen plans
export const SENIOR_CITIZEN_PLANS = [
  {
    provider: 'Star Health',
    planName: 'Senior Citizens Red Carpet',
    entryAge: '60-75 years',
    sumInsured: [100000, 200000, 300000, 500000],
    premium: { min: 12000, max: 35000 },
    features: [
      'No medical screening required',
      'Pre-existing diseases covered from Day 1 (with waiting period)',
      'Outpatient cover available',
      'Ambulance cover up to Rs. 2000'
    ],
    waitingPeriod: { preExisting: 12, specificIllness: 24 },
    bestFor: ['Senior citizens', 'No medical checkup', 'Pre-existing coverage']
  },
  {
    provider: 'New India Assurance',
    planName: 'Senior Citizen Mediclaim',
    entryAge: '60-80 years',
    sumInsured: [100000, 200000],
    premium: { min: 8000, max: 20000 },
    features: [
      'Government undertaking',
      'Pre-existing diseases covered after 1 year',
      'AYUSH treatment covered',
      'Tax benefits under Section 80D'
    ],
    waitingPeriod: { preExisting: 12, specificIllness: 24 },
    bestFor: ['Budget senior coverage', 'Government trust', 'AYUSH coverage']
  }
];

/**
 * Recommend insurance plans based on health profile
 * @param {Object} profile - User health profile
 * @returns {Object} - Recommended plans
 */
export const recommendInsurance = (profile) => {
  const { age, gender, conditions, riskLevel, budget } = profile;
  
  let recommendations = {
    primary: [],
    topUp: [],
    criticalIllness: [],
    seniorCitizen: []
  };
  
  // Base health insurance recommendation
  recommendations.primary = INSURANCE_PLANS.filter(plan => {
    // Age-based filtering
    if (age > 60) return false; // Senior citizens need special plans
    
    // Risk-based sum insured recommendation
    const recommendedSumInsured = getRecommendedSumInsured(age, riskLevel);
    const hasAppropriateCoverage = plan.sumInsured.some(si => si >= recommendedSumInsured);
    
    // Budget check
    const withinBudget = budget ? plan.premium.max <= budget : true;
    
    return hasAppropriateCoverage && withinBudget;
  }).slice(0, 3);
  
  // Top-up recommendation for high coverage
  if (age > 35 || riskLevel === 'high') {
    recommendations.topUp = TOPUP_PLANS.slice(0, 2);
  }
  
  // Critical illness recommendation
  if (age > 40 || riskLevel === 'high' || conditions?.length > 0) {
    recommendations.criticalIllness = CRITICAL_ILLNESS_PLANS.slice(0, 2);
  }
  
  // Senior citizen plans
  if (age >= 60) {
    recommendations.seniorCitizen = SENIOR_CITIZEN_PLANS;
    recommendations.primary = []; // Clear regular plans for seniors
  }
  
  return recommendations;
};

/**
 * Get recommended sum insured based on age and risk
 * @param {number} age - User age
 * @param {string} riskLevel - Risk level
 * @returns {number} - Recommended sum insured
 */
const getRecommendedSumInsured = (age, riskLevel) => {
  let baseAmount = 300000;
  
  // Age-based adjustment
  if (age > 30) baseAmount = 500000;
  if (age > 40) baseAmount = 1000000;
  if (age > 50) baseAmount = 2000000;
  
  // Risk-based adjustment
  if (riskLevel === 'high') baseAmount *= 1.5;
  if (riskLevel === 'critical') baseAmount *= 2;
  
  return Math.min(baseAmount, 5000000);
};

/**
 * Calculate estimated premium
 * @param {Object} plan - Insurance plan
 * @param {Object} profile - User profile
 * @returns {number} - Estimated premium
 */
export const calculatePremium = (plan, profile) => {
  const { age, gender, conditions } = profile;
  
  let basePremium = plan.premium.min;
  
  // Age factor
  if (age > 35) basePremium *= 1.2;
  if (age > 45) basePremium *= 1.5;
  if (age > 55) basePremium *= 2;
  
  // Gender factor (women may have different rates for certain plans)
  if (gender === 'female') basePremium *= 0.95;
  
  // Pre-existing conditions factor
  if (conditions && conditions.length > 0) {
    basePremium *= 1.1;
  }
  
  return Math.round(basePremium);
};

/**
 * Get coverage gaps analysis
 * @param {Object} currentCoverage - Current insurance coverage
 * @param {Object} recommendedCoverage - Recommended coverage
 * @returns {Array} - Coverage gaps
 */
export const analyzeCoverageGaps = (currentCoverage, recommendedCoverage) => {
  const gaps = [];
  
  if (!currentCoverage || !currentCoverage.sumInsured) {
    gaps.push({
      type: 'no_insurance',
      severity: 'high',
      message: 'No health insurance detected. Immediate coverage recommended.',
      recommendation: 'Get a comprehensive health insurance plan'
    });
    return gaps;
  }
  
  // Check sum insured adequacy
  if (currentCoverage.sumInsured < recommendedCoverage.sumInsured) {
    gaps.push({
      type: 'under_insured',
      severity: 'medium',
      message: `Current coverage of ₹${currentCoverage.sumInsured.toLocaleString()} may be insufficient`,
      recommendation: `Consider increasing to ₹${recommendedCoverage.sumInsured.toLocaleString()} or add a top-up plan`,
      shortfall: recommendedCoverage.sumInsured - currentCoverage.sumInsured
    });
  }
  
  // Check for critical illness coverage
  if (!currentCoverage.hasCriticalIllness) {
    gaps.push({
      type: 'no_critical_illness',
      severity: 'medium',
      message: 'No critical illness cover detected',
      recommendation: 'Add critical illness rider or standalone policy'
    });
  }
  
  // Check for pre-existing disease coverage
  if (currentCoverage.preExistingWaiting > 36) {
    gaps.push({
      type: 'long_waiting_period',
      severity: 'low',
      message: `Long waiting period of ${currentCoverage.preExistingWaiting} months for pre-existing diseases`,
      recommendation: 'Consider plans with shorter waiting periods'
    });
  }
  
  return gaps;
};

/**
 * Get insurance buying guide
 * @param {Object} profile - User profile
 * @returns {Object} - Buying guide
 */
export const getInsuranceBuyingGuide = (profile) => {
  const { age, conditions } = profile;
  
  return {
    keyFactors: [
      'Sum Insured: Should be at least 50% of your annual income',
      'Network Hospitals: Check for hospitals near your location',
      'Claim Settlement Ratio: Above 90% is good',
      'Room Rent Limit: No limit or high limit preferred',
      'Waiting Periods: Shorter is better for pre-existing diseases'
    ],
    documents: [
      'Identity Proof (Aadhaar/PAN/Passport)',
      'Age Proof',
      'Address Proof',
      'Recent Photographs',
      'Medical reports (if any pre-existing conditions)'
    ],
    tips: age > 45 ? [
      'Get medical checkup done before applying',
      'Disclose all pre-existing conditions honestly',
      'Compare multiple plans before deciding',
      'Consider super top-up for additional coverage',
      'Check for co-payment clauses'
    ] : [
      'Buy early to get lower premiums',
      'Opt for higher sum insured for better coverage',
      'Check for no-claim bonus benefits',
      'Consider family floater for cost savings',
      'Read policy wordings carefully'
    ],
    taxBenefits: {
      section: '80D',
      self: 25000,
      parents: 25000,
      seniorParents: 50000,
      totalMax: 75000
    }
  };
};

export default {
  INSURANCE_PLANS,
  CRITICAL_ILLNESS_PLANS,
  TOPUP_PLANS,
  SENIOR_CITIZEN_PLANS,
  recommendInsurance,
  calculatePremium,
  analyzeCoverageGaps,
  getInsuranceBuyingGuide
};
