/**
 * ELI10 Explainer
 * Explains medical terms and conditions in simple, easy-to-understand language
 */

// Simple explanations for medical terms
export const MEDICAL_TERMS = {
  // Blood tests
  'hemoglobin': {
    simple: 'Hemoglobin is like tiny trucks in your blood that carry oxygen from your lungs to all parts of your body.',
    analogy: 'Think of hemoglobin as delivery trucks carrying oxygen packages to every cell in your body.',
    whyImportant: 'Without enough hemoglobin, your body parts don\'t get enough oxygen, making you feel tired and weak.',
    foodTips: ['Eat green leafy vegetables (spinach)', 'Eat beetroot and carrots', 'Eat jaggery and dates', 'Include lentils and beans in diet']
  },
  'rbc': {
    simple: 'Red Blood Cells (RBCs) are the most common cells in your blood. They carry oxygen.',
    analogy: 'RBCs are like millions of tiny red balloons floating in your blood, each carrying oxygen.',
    whyImportant: 'You need enough RBCs to keep all your body parts working properly.',
    foodTips: ['Eat iron-rich foods', 'Include vitamin C for better iron absorption', 'Eat folate-rich foods like broccoli']
  },
  'wbc': {
    simple: 'White Blood Cells (WBCs) are your body\'s soldiers that fight germs and infections.',
    analogy: 'WBCs are like police officers in your body that catch and destroy bad germs.',
    whyImportant: 'They protect you from getting sick by fighting bacteria, viruses, and other harmful things.',
    foodTips: ['Eat citrus fruits (oranges, lemons)', 'Eat garlic and ginger', 'Include yogurt in diet', 'Eat colorful vegetables']
  },
  'platelets': {
    simple: 'Platelets are tiny cell pieces that help stop bleeding when you get a cut.',
    analogy: 'Platelets are like tiny band-aids that rush to a cut and stick together to stop bleeding.',
    whyImportant: 'Without platelets, even a small cut could make you lose too much blood.',
    foodTips: ['Eat papaya and papaya leaves', 'Eat pomegranate', 'Include pumpkin in diet', 'Drink wheatgrass juice']
  },
  
  // Sugar tests
  'blood sugar': {
    simple: 'Blood sugar is the amount of sugar (glucose) in your blood that gives energy to your body.',
    analogy: 'Blood sugar is like fuel for your body, just like petrol is fuel for a car.',
    whyImportant: 'Too much or too little sugar can make you feel sick and damage your organs over time.',
    foodTips: ['Eat whole grains instead of white rice/bread', 'Avoid sugary drinks and sweets', 'Eat more vegetables', 'Exercise regularly']
  },
  'hba1c': {
    simple: 'HbA1c shows your average blood sugar level over the past 2-3 months.',
    analogy: 'HbA1c is like a report card that shows how well you\'ve been controlling your sugar over the last few months.',
    whyImportant: 'It helps doctors see if your diabetes is under control or needs better management.',
    foodTips: ['Control portion sizes', 'Eat high-fiber foods', 'Avoid processed foods', 'Monitor carbohydrate intake']
  },
  
  // Cholesterol
  'cholesterol': {
    simple: 'Cholesterol is a waxy substance in your blood that your body needs, but too much can be bad.',
    analogy: 'Cholesterol is like grease in pipes - a little helps things move, but too much clogs the pipes.',
    whyImportant: 'High cholesterol can clog your blood vessels and cause heart problems.',
    foodTips: ['Eat oats and barley', 'Eat nuts like almonds and walnuts', 'Use olive oil for cooking', 'Eat fatty fish like salmon']
  },
  'hdl': {
    simple: 'HDL is the "good" cholesterol that cleans up extra cholesterol from your blood.',
    analogy: 'HDL is like a cleanup crew that removes garbage (bad cholesterol) from your blood vessels.',
    whyImportant: 'Higher HDL helps protect your heart from disease.',
    foodTips: ['Exercise regularly', 'Eat avocados', 'Include olive oil in diet', 'Eat fatty fish']
  },
  'ldl': {
    simple: 'LDL is the "bad" cholesterol that can clog your blood vessels.',
    analogy: 'LDL is like sticky mud that can block water pipes - it sticks to your blood vessel walls.',
    whyImportant: 'High LDL can lead to heart attacks and strokes.',
    foodTips: ['Avoid fried foods', 'Reduce red meat consumption', 'Eat more fiber', 'Limit egg yolks']
  },
  
  // Liver
  'liver': {
    simple: 'Your liver is a large organ that cleans your blood, helps digest food, and stores energy.',
    analogy: 'The liver is like a factory and filter combined - it processes everything you eat and drink.',
    whyImportant: 'You cannot live without a liver as it performs over 500 important functions.',
    foodTips: ['Avoid alcohol', 'Eat cruciferous vegetables (cabbage, cauliflower)', 'Drink green tea', 'Eat garlic']
  },
  'sgpt': {
    simple: 'SGPT is an enzyme that shows if your liver is damaged or irritated.',
    analogy: 'SGPT is like a smoke alarm - when levels are high, it means something might be wrong with your liver.',
    whyImportant: 'High SGPT can mean liver damage from alcohol, medicines, or infections.',
    foodTips: ['Avoid alcohol completely', 'Reduce fatty foods', 'Eat vitamin E rich foods', 'Stay hydrated']
  },
  'bilirubin': {
    simple: 'Bilirubin is a yellow substance made when your body breaks down old red blood cells.',
    analogy: 'Bilirubin is like the yellow color left over when you recycle old paper - it\'s a waste product.',
    whyImportant: 'High bilirubin makes your skin and eyes turn yellow (jaundice).',
    foodTips: ['Drink plenty of water', 'Eat radishes and carrots', 'Avoid alcohol', 'Eat tomatoes and papaya']
  },
  
  // Kidney
  'kidney': {
    simple: 'Your kidneys are two bean-shaped organs that filter waste from your blood and make urine.',
    analogy: 'Kidneys are like a water filter that cleans your blood and removes waste through urine.',
    whyImportant: 'Kidneys keep the right balance of water and minerals in your body.',
    foodTips: ['Drink 8-10 glasses of water daily', 'Reduce salt intake', 'Avoid processed foods', 'Control blood pressure']
  },
  'creatinine': {
    simple: 'Creatinine is a waste product from your muscles that healthy kidneys filter out.',
    analogy: 'Creatinine is like dust that your kidneys clean out - if levels are high, the filter isn\'t working well.',
    whyImportant: 'High creatinine means your kidneys may not be working properly.',
    foodTips: ['Reduce protein intake if high', 'Avoid creatine supplements', 'Stay hydrated', 'Control blood sugar']
  },
  'urea': {
    simple: 'Urea is a waste product from protein that your kidneys remove from blood.',
    analogy: 'Urea is like leftover scraps from a meal that need to be thrown out by your kidneys.',
    whyImportant: 'High urea can mean your kidneys are not filtering properly.',
    foodTips: ['Reduce protein intake', 'Drink more water', 'Avoid high-protein diets', 'Eat more fruits and vegetables']
  },
  
  // Thyroid
  'thyroid': {
    simple: 'Your thyroid is a butterfly-shaped gland in your neck that controls how fast your body uses energy.',
    analogy: 'The thyroid is like a speed controller for your body - it decides how fast or slow things should work.',
    whyImportant: 'Thyroid problems can make you feel too tired or too energetic, and affect your weight.',
    foodTips: ['Eat iodized salt', 'Include selenium-rich foods (Brazil nuts)', 'Eat zinc-rich foods', 'Avoid excessive raw cabbage']
  },
  'tsh': {
    simple: 'TSH is a hormone that tells your thyroid how much hormone to make.',
    analogy: 'TSH is like a thermostat that tells your thyroid heater when to turn on or off.',
    whyImportant: 'TSH levels show if your thyroid is working too much or too little.',
    foodTips: ['Eat iodine-rich foods', 'Include selenium in diet', 'Manage stress', 'Exercise regularly']
  },
  
  // Vitamins
  'vitamin d': {
    simple: 'Vitamin D helps your body absorb calcium to build strong bones.',
    analogy: 'Vitamin D is like a helper that unlocks calcium so your bones can use it.',
    whyImportant: 'Low Vitamin D can cause weak bones, tiredness, and low immunity.',
    foodTips: ['Get 15-20 minutes of sunlight daily', 'Eat fatty fish', 'Eat egg yolks', 'Drink fortified milk']
  },
  'vitamin b12': {
    simple: 'Vitamin B12 helps make red blood cells and keeps your nerves healthy.',
    analogy: 'Vitamin B12 is like oil for a machine - it keeps your nerves and blood cells working smoothly.',
    whyImportant: 'Low B12 can cause tiredness, numbness, and memory problems.',
    foodTips: ['Eat eggs and dairy products', 'Eat fortified cereals', 'For vegetarians: consider supplements', 'Eat fish and meat']
  },
  
  // Iron
  'iron': {
    simple: 'Iron is a mineral needed to make hemoglobin that carries oxygen in your blood.',
    analogy: 'Iron is like the frame of a truck - without it, the oxygen-carrying trucks can\'t be built.',
    whyImportant: 'Low iron causes anemia, making you feel tired and weak.',
    foodTips: ['Eat spinach and leafy greens', 'Eat lentils and beans', 'Eat jaggery and dates', 'Take vitamin C with iron-rich foods']
  },
  'ferritin': {
    simple: 'Ferritin shows how much iron your body has stored for future use.',
    analogy: 'Ferritin is like a savings account for iron - it shows how much you have saved up.',
    whyImportant: 'Low ferritin means your iron stores are low, even if current blood levels look normal.',
    foodTips: ['Eat iron-rich foods regularly', 'Include vitamin C in meals', 'Avoid tea/coffee with meals', 'Eat fortified cereals']
  }
};

// Condition explanations
export const CONDITION_EXPLANATIONS = {
  'anemia': {
    simple: 'Anemia means you don\'t have enough healthy red blood cells to carry oxygen to your body parts.',
    whatHappens: 'Your body tissues don\'t get enough oxygen, making you feel tired and weak.',
    commonCauses: ['Not eating enough iron-rich foods', 'Blood loss', 'Body not absorbing iron properly'],
    symptoms: ['Feeling tired', 'Pale skin', 'Shortness of breath', 'Dizziness'],
    treatment: 'Usually iron supplements and eating iron-rich foods',
    prevention: 'Eat balanced diet with iron, folate, and vitamin B12'
  },
  'diabetes': {
    simple: 'Diabetes is when your blood has too much sugar because your body can\'t use it properly.',
    whatHappens: 'Sugar stays in your blood instead of going into cells for energy, damaging organs over time.',
    commonCauses: ['Family history', 'Being overweight', 'Not exercising', 'Eating too much sugar'],
    symptoms: ['Feeling very thirsty', 'Peeing often', 'Feeling tired', 'Blurry vision'],
    treatment: 'Medicines, insulin, diet control, and regular exercise',
    prevention: 'Healthy diet, regular exercise, maintain healthy weight'
  },
  'hypertension': {
    simple: 'Hypertension (high blood pressure) means your blood pushes too hard against your blood vessel walls.',
    whatHappens: 'Over time, this can damage your heart, brain, kidneys, and eyes.',
    commonCauses: ['Too much salt in diet', 'Stress', 'Being overweight', 'Family history'],
    symptoms: ['Often has no symptoms!', 'Headache', 'Dizziness', 'Nosebleeds'],
    treatment: 'Medicines, reducing salt, exercise, stress management',
    prevention: 'Low salt diet, regular exercise, maintain healthy weight'
  },
  'hypothyroidism': {
    simple: 'Hypothyroidism is when your thyroid gland doesn\'t make enough hormones to keep your body working at the right speed.',
    whatHappens: 'Your body slows down, making you feel tired, cold, and gain weight easily.',
    commonCauses: ['Autoimmune disease', 'Iodine deficiency', 'Thyroid surgery'],
    symptoms: ['Feeling tired', 'Weight gain', 'Feeling cold', 'Dry skin', 'Hair loss'],
    treatment: 'Daily thyroid hormone medicine',
    prevention: 'Eat iodized salt, regular checkups'
  },
  'hyperthyroidism': {
    simple: 'Hyperthyroidism is when your thyroid makes too many hormones, speeding up your body.',
    whatHappens: 'Your body works too fast, making you feel nervous, lose weight, and have a fast heartbeat.',
    commonCauses: ['Graves disease', 'Thyroid nodules', 'Too much iodine'],
    symptoms: ['Weight loss', 'Fast heartbeat', 'Feeling nervous', 'Trouble sleeping'],
    treatment: 'Medicines, radioactive iodine, or sometimes surgery',
    prevention: 'Regular thyroid checkups'
  },
  'fatty liver': {
    simple: 'Fatty liver is when too much fat builds up in your liver cells.',
    whatHappens: 'The fat can irritate and damage your liver over time.',
    commonCauses: ['Being overweight', 'Drinking too much alcohol', 'Diabetes', 'High cholesterol'],
    symptoms: ['Usually no symptoms', 'Tiredness', 'Pain in upper right belly'],
    treatment: 'Weight loss, healthy diet, exercise, avoid alcohol',
    prevention: 'Maintain healthy weight, limit alcohol, exercise regularly'
  },
  'urinary tract infection': {
    simple: 'A UTI is an infection in any part of your urinary system - kidneys, bladder, or urethra.',
    whatHappens: 'Bacteria enter and multiply in your urinary tract, causing pain and burning.',
    commonCauses: ['Bacteria from the gut', 'Not drinking enough water', 'Holding urine too long'],
    symptoms: ['Burning when peeing', 'Peeing often', 'Cloudy urine', 'Lower belly pain'],
    treatment: 'Antibiotics prescribed by doctor',
    prevention: 'Drink plenty of water, don\'t hold urine, maintain hygiene'
  },
  'vitamin d deficiency': {
    simple: 'Vitamin D deficiency means your body doesn\'t have enough vitamin D for strong bones and good health.',
    whatHappens: 'Bones can become weak, and you may feel tired and get sick more often.',
    commonCauses: ['Not enough sunlight', 'Not eating vitamin D foods', 'Dark skin', 'Being overweight'],
    symptoms: ['Tiredness', 'Bone pain', 'Muscle weakness', 'Getting sick often'],
    treatment: 'Vitamin D supplements and more sunlight',
    prevention: 'Get sunlight daily, eat vitamin D rich foods'
  },
  'high cholesterol': {
    simple: 'High cholesterol means you have too much fatty substance in your blood that can clog your vessels.',
    whatHappens: 'Cholesterol can stick to blood vessel walls, narrowing them and causing heart problems.',
    commonCauses: ['Eating fatty foods', 'Not exercising', 'Smoking', 'Family history'],
    symptoms: ['Usually no symptoms until it\'s serious!', 'Chest pain', 'Stroke symptoms'],
    treatment: 'Diet changes, exercise, sometimes medicines',
    prevention: 'Healthy diet, regular exercise, no smoking'
  }
};

/**
 * Get ELI10 explanation for a medical term
 * @param {string} term - Medical term
 * @returns {Object} - Simple explanation
 */
export const explainTerm = (term) => {
  const normalizedTerm = term.toLowerCase().trim();
  const explanation = MEDICAL_TERMS[normalizedTerm];
  
  if (!explanation) {
    return {
      simple: `${term} is a medical measurement that doctors use to check your health.`,
      analogy: 'It\'s like a gauge on a car dashboard that shows if everything is working properly.',
      whyImportant: 'Your doctor understands what the numbers mean and will guide you if anything needs attention.',
      foodTips: ['Eat a balanced diet', 'Exercise regularly', 'Get enough sleep', 'Stay hydrated']
    };
  }
  
  return explanation;
};

/**
 * Get ELI10 explanation for a condition
 * @param {string} condition - Medical condition
 * @returns {Object} - Simple explanation
 */
export const explainCondition = (condition) => {
  const normalizedCondition = condition.toLowerCase().trim();
  const explanation = CONDITION_EXPLANATIONS[normalizedCondition];
  
  if (!explanation) {
    return {
      simple: `${condition} is a health condition that your doctor can explain in detail.`,
      whatHappens: 'Your body is experiencing changes that need medical attention.',
      commonCauses: ['Various factors that your doctor will identify'],
      symptoms: ['Symptoms vary by person'],
      treatment: 'Follow your doctor\'s advice',
      prevention: 'Regular health checkups'
    };
  }
  
  return explanation;
};

/**
 * Get ELI10 explanation for a test value
 * @param {string} parameter - Test parameter
 * @param {number} value - Test value
 * @param {string} status - Status (high, low, normal)
 * @returns {Object} - Explanation
 */
export const explainTestValue = (parameter, value, status) => {
  const termExplanation = explainTerm(parameter);
  
  let statusExplanation = '';
  if (status === 'high') {
    statusExplanation = `Your ${parameter} level is higher than normal. This could be due to various reasons, and your doctor will help you understand why.`;
  } else if (status === 'low') {
    statusExplanation = `Your ${parameter} level is lower than normal. This is something to discuss with your doctor to find out the cause.`;
  } else {
    statusExplanation = `Your ${parameter} level is within the normal range. That's good!`;
  }
  
  return {
    whatIsIt: termExplanation.simple,
    whatDoesThisMean: statusExplanation,
    analogy: termExplanation.analogy,
    foodTips: termExplanation.foodTips,
    nextSteps: status !== 'normal' 
      ? ['Talk to your doctor about these results', 'Follow the food tips provided', 'Get retested as recommended', 'Don\'t worry - many things can be improved with lifestyle changes']
      : ['Keep up the good work!', 'Continue your healthy habits', 'Get regular checkups']
  };
};

/**
 * Generate overall health summary in simple terms
 * @param {Object} analysis - Health analysis results
 * @returns {string} - Simple summary
 */
export const generateSimpleSummary = (analysis) => {
  const { riskLevel, abnormalCount, conditions } = analysis;
  
  if (riskLevel === 'low' && abnormalCount === 0) {
    return "Good news! Your health report looks mostly normal. Keep taking care of yourself with healthy eating and regular exercise!";
  }
  
  if (riskLevel === 'low' && abnormalCount <= 2) {
    return "Your health is generally good, but there are a few small things to watch. Nothing serious - just some lifestyle tweaks can help!";
  }
  
  if (riskLevel === 'medium') {
    return "Your report shows some areas that need attention. It's like your body is sending you gentle reminders to take better care of it. Talk to your doctor about the best plan.";
  }
  
  if (riskLevel === 'high') {
    return "Your report shows several things that need attention. Don't worry - many health issues can be managed well with proper care. Please see your doctor soon to make a plan.";
  }
  
  return "Your health report needs careful attention. Please see your doctor as soon as possible to discuss these results and get the right treatment.";
};

export default {
  MEDICAL_TERMS,
  CONDITION_EXPLANATIONS,
  explainTerm,
  explainCondition,
  explainTestValue,
  generateSimpleSummary
};
