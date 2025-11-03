import { NextRequest, NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// GET /api/files/[id] - Retrieve file metadata
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const file = await openai.files.retrieve(id);
    
    return NextResponse.json({ file });
  } catch (error: any) {
    console.error('Error retrieving file:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve file' },
      { status: error.status || 404 }
    );
  }
}

// DELETE /api/files/[id] - Delete a file and remove from vector store
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let vectorStoreRemoved = false;
    let vectorStoreError = null;
    
    // Step 1: Remove from vector store first (REQUIRED before deleting file)
    if (vectorStoreId) {
      try {
        const deleteResult = await openai.vectorStores.files.delete(id, {
          vector_store_id: vectorStoreId,
        });
        vectorStoreRemoved = true;
        console.log(`✓ File removed from vector store: ${id}`, deleteResult);
      } catch (vectorError: any) {
        vectorStoreError = vectorError.message;
        console.error('Error removing file from vector store:', vectorError);
        // If it's a "not found" error, that's OK - file wasn't in vector store
        if (!vectorError.message?.includes('No vector store file found') && 
            !vectorError.message?.includes('not found')) {
          // For other errors, still try to delete the file but return warning
          console.warn('⚠️  Continuing with file deletion despite vector store error');
        } else {
          // File wasn't in vector store, that's fine
          vectorStoreRemoved = true;
        }
      }
    }
    
    // Step 2: Delete the file itself
    let fileDeleted = false;
    try {
      const result = await openai.files.delete(id);
      fileDeleted = true;
      console.log(`✓ File deleted: ${id}`, result);
      
      return NextResponse.json({ 
        success: true,
        result,
        vectorStoreRemoved,
        vectorStoreError: vectorStoreError || undefined,
      });
    } catch (fileError: any) {
      // If file doesn't exist but vector store was cleaned up, consider it a success
      if (fileError.message?.includes('not found') && vectorStoreRemoved) {
        return NextResponse.json({
          success: true,
          message: 'File not found but removed from vector store',
          vectorStoreRemoved,
        });
      }
      throw fileError;
    }
  } catch (error: any) {
    console.error('Error deleting file:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete file' },
      { status: error.status || 500 }
    );
  }
}

