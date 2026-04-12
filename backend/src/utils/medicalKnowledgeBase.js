/**
 * Medical Knowledge Base
 * Comprehensive database of medical tests, reference ranges, symptoms, and conditions
 * Based on WHO, ICMR, and standard clinical guidelines
 */

// Complete Blood Count (CBC) Reference Ranges
export const CBC_RANGES = {
  hemoglobin: {
    name: 'Hemoglobin (Hb)',
    male: { min: 13.5, max: 17.5, unit: 'g/dL' },
    female: { min: 12.0, max: 15.5, unit: 'g/dL' },
    critical: { low: 7, high: 20 },
    description: 'Carries oxygen in blood'
  },
  rbc: {
    name: 'Red Blood Cell Count',
    male: { min: 4.5, max: 5.5, unit: 'million/μL' },
    female: { min: 4.0, max: 5.0, unit: 'million/μL' },
    description: 'Number of red blood cells'
  },
  wbc: {
    name: 'White Blood Cell Count',
    normal: { min: 4000, max: 11000, unit: '/μL' },
    critical: { low: 1500, high: 50000 },
    description: 'Immune system cells'
  },
  platelets: {
    name: 'Platelet Count',
    normal: { min: 150000, max: 450000, unit: '/μL' },
    critical: { low: 50000, high: 1000000 },
    description: 'Blood clotting cells'
  },
  hematocrit: {
    name: 'Hematocrit (Hct)',
    male: { min: 41, max: 50, unit: '%' },
    female: { min: 36, max: 44, unit: '%' },
    description: 'Percentage of blood volume occupied by RBCs'
  },
  mcv: {
    name: 'Mean Corpuscular Volume (MCV)',
    normal: { min: 80, max: 100, unit: 'fL' },
    description: 'Average size of red blood cells'
  },
  mch: {
    name: 'Mean Corpuscular Hemoglobin (MCH)',
    normal: { min: 27, max: 33, unit: 'pg' },
    description: 'Average amount of hemoglobin per RBC'
  },
  mchc: {
    name: 'Mean Corpuscular Hemoglobin Concentration',
    normal: { min: 32, max: 36, unit: 'g/dL' },
    description: 'Concentration of hemoglobin in RBCs'
  },
  rdw: {
    name: 'Red Cell Distribution Width (RDW)',
    normal: { min: 11.5, max: 14.5, unit: '%' },
    description: 'Variation in RBC size'
  },
  neutrophils: {
    name: 'Neutrophils',
    normal: { min: 40, max: 70, unit: '%' },
    description: 'Type of white blood cell'
  },
  lymphocytes: {
    name: 'Lymphocytes',
    normal: { min: 20, max: 40, unit: '%' },
    description: 'Type of white blood cell'
  },
  monocytes: {
    name: 'Monocytes',
    normal: { min: 2, max: 8, unit: '%' },
    description: 'Type of white blood cell'
  },
  eosinophils: {
    name: 'Eosinophils',
    normal: { min: 1, max: 4, unit: '%' },
    description: 'Type of white blood cell'
  },
  basophils: {
    name: 'Basophils',
    normal: { min: 0.5, max: 1, unit: '%' },
    description: 'Type of white blood cell'
  }
};

// Liver Function Tests (LFT)
export const LFT_RANGES = {
  bilirubin_total: {
    name: 'Total Bilirubin',
    normal: { min: 0.1, max: 1.2, unit: 'mg/dL' },
    critical: { high: 15 },
    description: 'Waste product from red blood cell breakdown'
  },
  bilirubin_direct: {
    name: 'Direct Bilirubin',
    normal: { min: 0, max: 0.3, unit: 'mg/dL' },
    description: 'Conjugated bilirubin'
  },
  bilirubin_indirect: {
    name: 'Indirect Bilirubin',
    normal: { min: 0.1, max: 0.9, unit: 'mg/dL' },
    description: 'Unconjugated bilirubin'
  },
  sgpt_alt: {
    name: 'SGPT (ALT)',
    normal: { min: 7, max: 56, unit: 'U/L' },
    critical: { high: 500 },
    description: 'Liver enzyme - indicates liver damage'
  },
  sgot_ast: {
    name: 'SGOT (AST)',
    normal: { min: 10, max: 40, unit: 'U/L' },
    critical: { high: 500 },
    description: 'Liver enzyme - indicates liver/heart damage'
  },
  alkaline_phosphatase: {
    name: 'Alkaline Phosphatase (ALP)',
    normal: { min: 44, max: 147, unit: 'U/L' },
    description: 'Enzyme related to bile ducts and bone'
  },
  ggt: {
    name: 'Gamma-GT (GGT)',
    normal: { min: 9, max: 48, unit: 'U/L' },
    description: 'Enzyme indicating liver/bile duct issues'
  },
  total_protein: {
    name: 'Total Protein',
    normal: { min: 6.0, max: 8.3, unit: 'g/dL' },
    description: 'Total protein in blood'
  },
  albumin: {
    name: 'Albumin',
    normal: { min: 3.5, max: 5.0, unit: 'g/dL' },
    description: 'Main protein made by liver'
  },
  globulin: {
    name: 'Globulin',
    normal: { min: 2.3, max: 3.5, unit: 'g/dL' },
    description: 'Protein group including antibodies'
  },
  ag_ratio: {
    name: 'A/G Ratio',
    normal: { min: 1.0, max: 2.2, unit: 'ratio' },
    description: 'Albumin to Globulin ratio'
  }
};

// Kidney Function Tests (KFT/RFT)
export const KFT_RANGES = {
  creatinine: {
    name: 'Creatinine',
    male: { min: 0.7, max: 1.3, unit: 'mg/dL' },
    female: { min: 0.6, max: 1.1, unit: 'mg/dL' },
    critical: { high: 10 },
    description: 'Waste product from muscle metabolism'
  },
  blood_urea: {
    name: 'Blood Urea',
    normal: { min: 7, max: 20, unit: 'mg/dL' },
    description: 'Nitrogen waste in blood'
  },
  bun: {
    name: 'Blood Urea Nitrogen (BUN)',
    normal: { min: 7, max: 20, unit: 'mg/dL' },
    description: 'Nitrogen component of urea'
  },
  uric_acid: {
    name: 'Uric Acid',
    male: { min: 3.5, max: 7.2, unit: 'mg/dL' },
    female: { min: 2.6, max: 6.0, unit: 'mg/dL' },
    description: 'Waste product from purine breakdown'
  },
  sodium: {
    name: 'Sodium (Na+)',
    normal: { min: 135, max: 145, unit: 'mEq/L' },
    critical: { low: 120, high: 160 },
    description: 'Electrolyte for fluid balance'
  },
  potassium: {
    name: 'Potassium (K+)',
    normal: { min: 3.5, max: 5.0, unit: 'mEq/L' },
    critical: { low: 2.5, high: 6.5 },
    description: 'Electrolyte for heart and muscle function'
  },
  chloride: {
    name: 'Chloride (Cl-)',
    normal: { min: 98, max: 106, unit: 'mEq/L' },
    description: 'Electrolyte for fluid balance'
  },
  bicarbonate: {
    name: 'Bicarbonate (HCO3-)',
    normal: { min: 22, max: 29, unit: 'mEq/L' },
    description: 'Buffer for blood pH'
  },
  calcium: {
    name: 'Calcium',
    normal: { min: 8.5, max: 10.5, unit: 'mg/dL' },
    critical: { low: 7, high: 13 },
    description: 'Mineral for bones and muscles'
  },
  phosphorus: {
    name: 'Phosphorus',
    normal: { min: 2.5, max: 4.5, unit: 'mg/dL' },
    description: 'Mineral for bones and energy'
  }
};

// Lipid Profile
export const LIPID_RANGES = {
  total_cholesterol: {
    name: 'Total Cholesterol',
    desirable: { max: 200, unit: 'mg/dL' },
    borderline: { min: 200, max: 239, unit: 'mg/dL' },
    high: { min: 240, unit: 'mg/dL' },
    description: 'Total cholesterol in blood'
  },
  hdl: {
    name: 'HDL Cholesterol',
    male: { min: 40, unit: 'mg/dL' },
    female: { min: 50, unit: 'mg/dL' },
    description: 'Good cholesterol'
  },
  ldl: {
    name: 'LDL Cholesterol',
    optimal: { max: 100, unit: 'mg/dL' },
    near_optimal: { min: 100, max: 129, unit: 'mg/dL' },
    borderline: { min: 130, max: 159, unit: 'mg/dL' },
    high: { min: 160, max: 189, unit: 'mg/dL' },
    very_high: { min: 190, unit: 'mg/dL' },
    description: 'Bad cholesterol'
  },
  triglycerides: {
    name: 'Triglycerides',
    normal: { max: 150, unit: 'mg/dL' },
    borderline: { min: 150, max: 199, unit: 'mg/dL' },
    high: { min: 200, max: 499, unit: 'mg/dL' },
    very_high: { min: 500, unit: 'mg/dL' },
    description: 'Type of fat in blood'
  },
  vldl: {
    name: 'VLDL Cholesterol',
    normal: { min: 5, max: 40, unit: 'mg/dL' },
    description: 'Very low density lipoprotein'
  },
  total_hdl_ratio: {
    name: 'Total/HDL Ratio',
    normal: { max: 3.5, unit: 'ratio' },
    description: 'Ratio of total to HDL cholesterol'
  }
};

// Blood Sugar Tests
export const GLUCOSE_RANGES = {
  fasting_glucose: {
    name: 'Fasting Blood Glucose',
    normal: { max: 100, unit: 'mg/dL' },
    prediabetes: { min: 100, max: 125, unit: 'mg/dL' },
    diabetes: { min: 126, unit: 'mg/dL' },
    critical: { low: 50, high: 400 },
    description: 'Blood sugar after 8+ hours fasting'
  },
  pp_glucose: {
    name: 'Post Prandial Glucose',
    normal: { max: 140, unit: 'mg/dL' },
    prediabetes: { min: 140, max: 199, unit: 'mg/dL' },
    diabetes: { min: 200, unit: 'mg/dL' },
    description: 'Blood sugar 2 hours after meal'
  },
  random_glucose: {
    name: 'Random Blood Glucose',
    normal: { max: 140, unit: 'mg/dL' },
    diabetes: { min: 200, unit: 'mg/dL' },
    description: 'Blood sugar at any time'
  },
  hba1c: {
    name: 'HbA1c (Glycated Hemoglobin)',
    normal: { max: 5.7, unit: '%' },
    prediabetes: { min: 5.7, max: 6.4, unit: '%' },
    diabetes: { min: 6.5, unit: '%' },
    description: 'Average blood sugar over 3 months'
  }
};

// Thyroid Function Tests
export const THYROID_RANGES = {
  t3: {
    name: 'T3 (Triiodothyronine)',
    normal: { min: 80, max: 200, unit: 'ng/dL' },
    description: 'Active thyroid hormone'
  },
  t4: {
    name: 'T4 (Thyroxine)',
    normal: { min: 5.0, max: 12.0, unit: 'μg/dL' },
    description: 'Storage form of thyroid hormone'
  },
  tsh: {
    name: 'TSH (Thyroid Stimulating Hormone)',
    normal: { min: 0.4, max: 4.0, unit: 'mIU/L' },
    description: 'Pituitary hormone regulating thyroid'
  }
};

// Inflammatory Markers
export const INFLAMMATORY_MARKERS = {
  crp: {
    name: 'C-Reactive Protein (CRP)',
    normal: { max: 10, unit: 'mg/L' },
    moderate: { min: 10, max: 100, unit: 'mg/L' },
    high: { min: 100, unit: 'mg/L' },
    description: 'General inflammation marker'
  },
  esr: {
    name: 'ESR (Erythrocyte Sedimentation Rate)',
    male: { max: 15, unit: 'mm/hr' },
    female: { max: 20, unit: 'mm/hr' },
    description: 'Non-specific inflammation marker'
  },
  procalcitonin: {
    name: 'Procalcitonin',
    normal: { max: 0.05, unit: 'ng/mL' },
    sepsis: { min: 0.5, unit: 'ng/mL' },
    description: 'Bacterial infection marker'
  }
};

// Iron Studies
export const IRON_STUDIES = {
  serum_iron: {
    name: 'Serum Iron',
    male: { min: 65, max: 176, unit: 'μg/dL' },
    female: { min: 50, max: 170, unit: 'μg/dL' },
    description: 'Iron in bloodstream'
  },
  tibc: {
    name: 'Total Iron Binding Capacity (TIBC)',
    normal: { min: 250, max: 450, unit: 'μg/dL' },
    description: 'Blood capacity to bind iron'
  },
  transferrin: {
    name: 'Transferrin',
    normal: { min: 200, max: 360, unit: 'mg/dL' },
    description: 'Iron transport protein'
  },
  ferritin: {
    name: 'Ferritin',
    male: { min: 20, max: 300, unit: 'ng/mL' },
    female: { min: 10, max: 120, unit: 'ng/mL' },
    description: 'Iron storage protein'
  },
  transferrin_saturation: {
    name: 'Transferrin Saturation',
    normal: { min: 20, max: 50, unit: '%' },
    description: 'Percentage of transferrin with iron'
  }
};

// Vitamin Levels
export const VITAMIN_RANGES = {
  vitamin_d: {
    name: 'Vitamin D (25-OH)',
    deficient: { max: 20, unit: 'ng/mL' },
    insufficient: { min: 20, max: 30, unit: 'ng/mL' },
    sufficient: { min: 30, max: 100, unit: 'ng/mL' },
    toxic: { min: 100, unit: 'ng/mL' },
    description: 'Vitamin D level'
  },
  vitamin_b12: {
    name: 'Vitamin B12',
    deficient: { max: 200, unit: 'pg/mL' },
    borderline: { min: 200, max: 300, unit: 'pg/mL' },
    normal: { min: 300, max: 900, unit: 'pg/mL' },
    description: 'Vitamin B12 level'
  },
  folate: {
    name: 'Folate (Vitamin B9)',
    normal: { min: 3.0, max: 20, unit: 'ng/mL' },
    description: 'Folate level'
  }
};

// Complete test database
export const ALL_TEST_RANGES = {
  ...CBC_RANGES,
  ...LFT_RANGES,
  ...KFT_RANGES,
  ...LIPID_RANGES,
  ...GLUCOSE_RANGES,
  ...THYROID_RANGES,
  ...INFLAMMATORY_MARKERS,
  ...IRON_STUDIES,
  ...VITAMIN_RANGES
};

/**
 * Get reference range for a test parameter
 * @param {string} parameter - Parameter name/key
 * @param {string} gender - 'male' or 'female'
 * @returns {Object} - Reference range information
 */
export const getReferenceRange = (parameter, gender = 'male') => {
  const test = ALL_TEST_RANGES[parameter.toLowerCase().replace(/\s+/g, '_')];
  
  if (!test) {
    return null;
  }

  let range;
  if (test[gender]) {
    range = test[gender];
  } else if (test.normal) {
    range = test.normal;
  } else if (test.desirable) {
    range = test.desirable;
  } else {
    range = test;
  }

  return {
    name: test.name,
    range,
    unit: range.unit || test.unit,
    critical: test.critical,
    description: test.description
  };
};

/**
 * Check if a value is within normal range
 * @param {string} parameter - Parameter name
 * @param {number} value - Test value
 * @param {string} gender - 'male' or 'female'
 * @returns {Object} - Status and interpretation
 */
export const checkValueStatus = (parameter, value, gender = 'male') => {
  const test = ALL_TEST_RANGES[parameter.toLowerCase().replace(/\s+/g, '_')];
  
  if (!test) {
    return { status: 'Unknown', message: 'Reference range not available' };
  }

  const numValue = parseFloat(value);
  if (isNaN(numValue)) {
    return { status: 'Invalid', message: 'Invalid value' };
  }

  // Get appropriate range
  let range = test.normal || test[gender] || test.desirable || test;
  
  // Check critical values first
  if (test.critical) {
    if (test.critical.low !== undefined && numValue < test.critical.low) {
      return {
        status: 'Critical Low',
        severity: 'critical',
        message: `${test.name} is critically low. Immediate medical attention may be required.`,
        action: 'Consult doctor immediately'
      };
    }
    if (test.critical.high !== undefined && numValue > test.critical.high) {
      return {
        status: 'Critical High',
        severity: 'critical',
        message: `${test.name} is critically high. Immediate medical attention may be required.`,
        action: 'Consult doctor immediately'
      };
    }
  }

  // Check normal range
  if (range.min !== undefined && range.max !== undefined) {
    if (numValue < range.min) {
      return {
        status: 'Low',
        severity: 'moderate',
        message: `${test.name} is below normal range`,
        action: 'Monitor and consult doctor if persistent'
      };
    }
    if (numValue > range.max) {
      return {
        status: 'High',
        severity: 'moderate',
        message: `${test.name} is above normal range`,
        action: 'Monitor and consult doctor if persistent'
      };
    }
  }

  // Check for optimal/desirable vs borderline (for lipid profile, glucose, etc.)
  if (test.borderline) {
    if (numValue >= test.borderline.min && numValue <= test.borderline.max) {
      return {
        status: 'Borderline',
        severity: 'mild',
        message: `${test.name} is in borderline range`,
        action: 'Lifestyle modifications recommended'
      };
    }
  }

  if (test.high && numValue >= test.high.min) {
    return {
      status: 'High',
      severity: 'moderate',
      message: `${test.name} is high`,
      action: 'Medical consultation recommended'
    };
  }

  return {
    status: 'Normal',
    severity: 'normal',
    message: `${test.name} is within normal range`,
    action: 'Continue regular monitoring'
  };
};

export default {
  CBC_RANGES,
  LFT_RANGES,
  KFT_RANGES,
  LIPID_RANGES,
  GLUCOSE_RANGES,
  THYROID_RANGES,
  INFLAMMATORY_MARKERS,
  IRON_STUDIES,
  VITAMIN_RANGES,
  ALL_TEST_RANGES,
  getReferenceRange,
  checkValueStatus
};
