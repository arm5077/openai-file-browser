import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();


// Helper function to get environment variables
function getEnvVar(key: string): string | undefined {
  // Try process.env first
  if (process.env[key]) {
    return process.env[key];
  }

  return undefined;
}

const OPENAI_API_KEY = getEnvVar('OPENAI_API_KEY');
const OPENAI_PROJECT_ID = getEnvVar('OPENAI_PROJECT_ID');
const OPENAI_VECTOR_STORE_ID = getEnvVar('OPENAI_VECTOR_STORE_ID');

if (!OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in environment variables');
}

if (!OPENAI_PROJECT_ID) {
  throw new Error('OPENAI_PROJECT_ID is not set in environment variables');
}

if (!OPENAI_VECTOR_STORE_ID) {
  console.warn('⚠️  OPENAI_VECTOR_STORE_ID is not set. Files will be uploaded but not added to a vector store.');
}

export const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  defaultHeaders: {
    'OpenAI-Project': OPENAI_PROJECT_ID,
  },
});

export const projectId = OPENAI_PROJECT_ID;
export const vectorStoreId = OPENAI_VECTOR_STORE_ID;

