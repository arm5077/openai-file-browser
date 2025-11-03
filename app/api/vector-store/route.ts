import { NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// GET /api/vector-store - Get vector store information
export async function GET() {
  try {
    if (!vectorStoreId) {
      return NextResponse.json({
        configured: false,
        message: 'No vector store configured',
      });
    }

    const vectorStore = await openai.vectorStores.retrieve(vectorStoreId);
    
    return NextResponse.json({
      configured: true,
      vectorStore: {
        id: vectorStore.id,
        name: vectorStore.name,
        file_counts: vectorStore.file_counts,
        created_at: vectorStore.created_at,
        status: vectorStore.status,
      },
    });
  } catch (error: any) {
    console.error('Error retrieving vector store:', error);
    return NextResponse.json(
      { 
        configured: true,
        error: error.message || 'Failed to retrieve vector store information',
      },
      { status: error.status || 500 }
    );
  }
}

