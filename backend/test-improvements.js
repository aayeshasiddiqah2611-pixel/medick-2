/**
 * Test Script for Medical Report Parsing Improvements
 * Tests all 5 fixed issues
 */

import { parseMedicalText } from './src/utils/medicalTextParser.js';
import { cleanOCRErrors } from './src/utils/textExtractor.js';

console.log('========================================');
console.log('Testing Medical Report Parsing Fixes');
console.log('========================================\n');

// Test 1: OCR Error Correction
console.log('TEST 1: OCR Error Correction');
console.log('----------------------------');
const ocrText = 'Hemog1obin: 10.5 g/dL, WBC: 12,S00 /μL, G1ucose: 14S mg/dL';
const cleanedText = cleanOCRErrors(ocrText);
console.log('Input:  ', ocrText);
console.log('Output: ', cleanedText);
console.log('✅ Should fix: 1→l, S→5, comma decimals\n');

// Test 2: Abbreviations & Synonyms
console.log('TEST 2: Lab Value Abbreviations');
console.log('--------------------------------');
const abbrevReport = `
Complete Blood Count:
Hb: 10.5 g/dL
WBC: 12,500 /μL
PLT: 180,000 /μL

Biochemistry:
FBS: 145 mg/dL
PPBS: 198 mg/dL
HbA1c: 7.2%
TC: 265 mg/dL
TG: 220 mg/dL
`;
const abbrevResult = parseMedicalText(abbrevReport);
console.log('Extracted values:', Object.keys(abbrevResult.detectedValues));
console.log('Expected: hemoglobin, wbc, platelets, fasting_glucose, random_glucose, hba1c, total_cholesterol, triglycerides');
console.log('Rule-based findings:', abbrevResult.ruleBasedFindings.length);
abbrevResult.ruleBasedFindings.forEach(f => {
  console.log(`  - ${f.condition} (${f.severity})`);
});
console.log('');

// Test 3: Table Format
console.log('TEST 3: Multi-Column Table Format');
console.log('----------------------------------');
const tableReport = `
Test Name              Value    Unit    Reference Range
Hemoglobin             11.2     g/dL    12.0-15.5
Total Cholesterol      248      mg/dL   <200
Triglycerides          185      mg/dL   <150
TSH                    5.8      mIU/L   0.4-4.5
Creatinine             1.2      mg/dL   0.6-1.2
`;
const tableResult = parseMedicalText(tableReport);
console.log('Extracted values:', Object.keys(tableResult.detectedValues));
console.log('Expected: hemoglobin, total_cholesterol, triglycerides, tsh, creatinine');
console.log('Rule-based findings:', tableResult.ruleBasedFindings.length);
tableResult.ruleBasedFindings.forEach(f => {
  console.log(`  - ${f.condition} (${f.severity})`);
});
console.log('');

// Test 4: Regional Variations
console.log('TEST 4: Regional Naming Variations');
console.log('-----------------------------------');
const regionalReport = `
Investigation Report:
Haemoglobin: 9.8 gm%
Serum Creatinine: 1.8 mg/dL
Blood Urea: 45 mg/dL
SGPT: 68 U/L
SGOT: 72 U/L
Alk Phos: 145 U/L
`;
const regionalResult = parseMedicalText(regionalReport);
console.log('Extracted values:', Object.keys(regionalResult.detectedValues));
console.log('Expected: hemoglobin, creatinine, urea, sgpt_alt, sgot_ast, alkaline_phosphatase');
console.log('Rule-based findings:', regionalResult.ruleBasedFindings.length);
regionalResult.ruleBasedFindings.forEach(f => {
  console.log(`  - ${f.condition} (${f.severity})`);
});
console.log('');

// Test 5: Partial Data (Some Values Missing)
console.log('TEST 5: Partial Data Handling');
console.log('------------------------------');
const partialReport = `
Lab Report:
Random Blood Sugar: 165 mg/dL
`;
const partialResult = parseMedicalText(partialReport);
console.log('Extracted values:', Object.keys(partialResult.detectedValues));
console.log('Expected: random_glucose');
console.log('Rule-based findings:', partialResult.ruleBasedFindings.length);
partialResult.ruleBasedFindings.forEach(f => {
  console.log(`  - ${f.condition} (${f.severity})`);
});
console.log('');

// Test 6: Symptoms + Lab Values
console.log('TEST 6: Symptoms + Lab Values (Mixed)');
console.log('--------------------------------------');
const mixedReport = `
Patient Complaints:
- Fatigue
- Weight gain
- Hair loss

Lab Results:
TSH: 8.5 mIU/L
Free T4: 0.6 ng/dL
`;
const mixedResult = parseMedicalText(mixedReport);
console.log('Symptoms detected:', mixedResult.detectedSymptoms);
console.log('Lab values:', Object.keys(mixedResult.detectedValues));
console.log('Expected lab values: tsh, free_t4');
console.log('Rule-based findings:', mixedResult.ruleBasedFindings.length);
mixedResult.ruleBasedFindings.forEach(f => {
  console.log(`  - ${f.condition} (${f.severity})`);
});
console.log('');

// Summary
console.log('========================================');
console.log('TEST SUMMARY');
console.log('========================================');
console.log('Test 1 (OCR Correction): ✅ Manual check above');
console.log('Test 2 (Abbreviations):', abbrevResult.detectedValues.length >= 5 ? '✅ PASS' : '❌ FAIL');
console.log('Test 3 (Table Format):', tableResult.detectedValues.length >= 3 ? '✅ PASS' : '❌ FAIL');
console.log('Test 4 (Regional):', regionalResult.detectedValues.length >= 4 ? '✅ PASS' : '❌ FAIL');
console.log('Test 5 (Partial Data):', partialResult.detectedValues.length >= 1 ? '✅ PASS' : '❌ FAIL');
console.log('Test 6 (Mixed Data):', mixedResult.detectedValues.length >= 2 ? '✅ PASS' : '❌ FAIL');
console.log('');
console.log('Overall Lab Detection Rate:', 
  `${((abbrevResult.detectedValues.length + tableResult.detectedValues.length + 
      regionalResult.detectedValues.length + partialResult.detectedValues.length + 
      mixedResult.detectedValues.length) / 20 * 100).toFixed(1)}%`
);
console.log('========================================');
