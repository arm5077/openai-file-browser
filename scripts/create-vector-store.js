#!/usr/bin/env node

/**
 * Creates a new vector store in OpenAI for file storage
 */

require('dotenv/config');
const OpenAI = require('openai');

async function createVectorStore() {
  console.log('🔍 Creating OpenAI Vector Store...\n');

  // Check for required environment variables
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY is not set');
    console.error('   Add your OpenAI API key to .env.local\n');
    process.exit(1);
  }

  if (!process.env.OPENAI_PROJECT_ID) {
    console.error('❌ OPENAI_PROJECT_ID is not set');
    console.error('   Add your OpenAI Project ID to .env.local\n');
    process.exit(1);
  }

  try {
    const openai = new OpenAI.default({
      apiKey: process.env.OPENAI_API_KEY,
      defaultHeaders: {
        'OpenAI-Project': process.env.OPENAI_PROJECT_ID,
      },
    });

    console.log('Creating vector store...');
    
    const vectorStore = await openai.vectorStores.create({
      name: 'File Manager Vector Store',
    });

    console.log('\n✅ Vector Store created successfully!\n');
    console.log('Vector Store Details:');
    console.log('  ID:', vectorStore.id);
    console.log('  Name:', vectorStore.name);
    console.log('  Created:', new Date(vectorStore.created_at * 1000).toLocaleString());
    console.log('\n📝 Add this to your .env.local file:\n');
    console.log(`OPENAI_VECTOR_STORE_ID=${vectorStore.id}`);
    console.log('\n');
  } catch (error) {
    console.error('❌ Error creating vector store:', error.message);
    if (error.code) {
      console.error('   Error code:', error.code);
    }
    process.exit(1);
  }
}

createVectorStore();

