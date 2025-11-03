import { NextRequest, NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// DELETE /api/vector-store/files/[id] - Remove file from vector store only
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!vectorStoreId) {
      return NextResponse.json(
        { error: 'No vector store configured' },
        { status: 400 }
      );
    }
    
    console.log('Vector store id is.....', vectorStoreId);
    console.log('File ID is...........', id);

    // Remove from vector store only (don't delete the actual file)
    const result = await openai.vectorStores.files.delete(id, {
      vector_store_id: vectorStoreId,
    });
    console.log(`✓ Removed file from vector store: ${id}`, result);
    
    return NextResponse.json({ 
      success: true,
      result,
      message: 'File removed from vector store'
    });
  } catch (error: any) {
    console.error('Error removing file from vector store:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to remove file from vector store' },
      { status: error.status || 500 }
    );
  }
}

