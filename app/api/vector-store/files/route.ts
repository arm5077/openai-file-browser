import { NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// GET /api/vector-store/files - Get all files in the vector store
export async function GET() {
  try {
    if (!vectorStoreId) {
      return NextResponse.json({
        configured: false,
        message: 'No vector store configured',
        files: [],
      });
    }

    const vectorStoreFiles = await openai.vectorStores.files.list(vectorStoreId);
    
    return NextResponse.json({
      configured: true,
      files: vectorStoreFiles.data,
      total: vectorStoreFiles.data.length,
    });
  } catch (error: any) {
    console.error('Error retrieving vector store files:', error);
    return NextResponse.json(
      { 
        configured: true,
        error: error.message || 'Failed to retrieve vector store files',
        files: [],
      },
      { status: error.status || 500 }
    );
  }
}

