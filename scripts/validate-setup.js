#!/usr/bin/env node

/**
 * Validates that the environment is properly configured
 */

require('dotenv/config');

function validateSetup() {
  console.log('🔍 Validating OpenAI File Manager setup...\n');

  let hasErrors = false;

  // Check for OPENAI_API_KEY
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY is not set');
    console.error('   Add your OpenAI API key to .env.local');
    console.error('   Get your API key from: https://platform.openai.com/api-keys\n');
    hasErrors = true;
  } else {
    console.log('✓ OPENAI_API_KEY is set');
  }

  // Check for OPENAI_PROJECT_ID
  if (!process.env.OPENAI_PROJECT_ID) {
    console.error('❌ OPENAI_PROJECT_ID is not set');
    console.error('   Add your OpenAI Project ID to .env.local');
    console.error('   Find your Project ID in your project settings on OpenAI Platform\n');
    hasErrors = true;
  } else {
    console.log('✓ OPENAI_PROJECT_ID is set');
  }

  // Check for OPENAI_VECTOR_STORE_ID
  if (!process.env.OPENAI_VECTOR_STORE_ID) {
    console.error('❌ OPENAI_VECTOR_STORE_ID is not set');
    console.error('   Create a vector store by running: npm run create-vector-store');
    console.error('   Then add the ID to .env.local\n');
    hasErrors = true;
  } else {
    console.log('✓ OPENAI_VECTOR_STORE_ID is set');
  }

  if (hasErrors) {
    console.error('\n❌ Setup validation failed!');
    console.error('Please create a .env.local file with the required variables.\n');
    console.error('Example .env.local file:');
    console.error('OPENAI_API_KEY=sk-proj-...');
    console.error('OPENAI_PROJECT_ID=proj_...');
    console.error('OPENAI_VECTOR_STORE_ID=vs_...\n');
    process.exit(1);
  }

  console.log('\n✅ Setup validation passed! You can now run the development server.');
  console.log('Run: npm run dev\n');
}

validateSetup();

