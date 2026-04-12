/**
 * Test OpenAI API Connection
 * Verifies the OpenAI API key is working correctly
 */

import dotenv from 'dotenv';
dotenv.config();

import OpenAI from 'openai';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function log(title, message = '', color = 'reset') {
  console.log(`${colors[color]}${title}${colors.reset} ${message}`);
}

async function testOpenAI() {
  console.log(`${colors.cyan}${colors.bright}`);
  console.log('==============================================');
  console.log('  OpenAI API Connection Test');
  console.log('==============================================');
  console.log(`${colors.reset}\n`);

  // Check if API key exists
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey || apiKey === 'sk-your-openai-api-key-here') {
    log('❌ ERROR:', 'OPENAI_API_KEY not configured in .env file', 'red');
    process.exit(1);
  }

  log('🔑 API Key:', `${apiKey.substring(0, 15)}...${apiKey.substring(apiKey.length - 4)}`, 'gray');
  log('📍 API Key Length:', `${apiKey.length} characters`, 'gray');
  console.log('');

  try {
    // Initialize OpenAI client
    const openai = new OpenAI({ apiKey });
    
    log('🔄 Testing OpenAI API connection...', '', 'yellow');
    
    // Make a simple test request
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Using mini for quick test
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant. Reply with a simple "OpenAI API is working!" message.'
        },
        {
          role: 'user',
          content: 'Test connection'
        }
      ],
      max_tokens: 50,
      temperature: 0.1
    });

    const message = response.choices[0]?.message?.content;
    
    if (message) {
      log('\n✅ SUCCESS:', 'OpenAI API connection established!', 'green');
      log('🤖 Response:', message.trim(), 'cyan');
      log('📊 Model:', response.model, 'gray');
      log('📝 Tokens Used:', `${response.usage?.total_tokens || 'N/A'}`, 'gray');
      
      console.log(`\n${colors.green}${colors.bright}`);
      console.log('==============================================');
      console.log('  OpenAI API is ready for medical analysis!');
      console.log('==============================================');
      console.log(`${colors.reset}\n`);
      
      return true;
    } else {
      throw new Error('Empty response from OpenAI');
    }

  } catch (error) {
    log('\n❌ FAILED:', 'OpenAI API connection failed', 'red');
    
    if (error.status === 401) {
      log('🔴 Error:', 'Invalid API key. Please check your OPENAI_API_KEY.', 'red');
    } else if (error.status === 429) {
      log('🔴 Error:', 'Rate limit exceeded. Please wait and try again.', 'red');
    } else if (error.status === 500) {
      log('🔴 Error:', 'OpenAI server error. Please try again later.', 'red');
    } else {
      log('🔴 Error:', error.message, 'red');
    }
    
    console.log(`\n${colors.red}`);
    console.log('Troubleshooting:');
    console.log('  1. Verify your API key at https://platform.openai.com/api-keys');
    console.log('  2. Check if your API key has billing enabled');
    console.log('  3. Ensure you have access to GPT-4 models');
    console.log(`${colors.reset}\n`);
    
    return false;
  }
}

// Run test
testOpenAI().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error(`${colors.red}Unexpected error: ${error.message}${colors.reset}`);
  process.exit(1);
});
