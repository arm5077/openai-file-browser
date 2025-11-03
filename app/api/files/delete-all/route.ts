import { NextRequest, NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// DELETE /api/files/delete-all - Delete all files and remove from vector store
export async function DELETE(request: NextRequest) {
  try {
    let deletedCount = 0;
    let vectorStoreRemovedCount = 0;
    const errors: string[] = [];
    
    // Step 1: Clear all files from vector store first (if configured)
    if (vectorStoreId) {
      try {
        console.log('Fetching files from vector store...');
        const vectorStoreFiles = await openai.vectorStores.files.list(vectorStoreId);
        
        console.log(`Found ${vectorStoreFiles.data.length} files in vector store`);
        
        for (const vsFile of vectorStoreFiles.data) {
          try {
            await openai.vectorStores.files.delete(vsFile.id, {
              vector_store_id: vectorStoreId,
            });
            vectorStoreRemovedCount++;
            console.log(`✓ Removed from vector store: ${vsFile.id}`);
          } catch (vectorError: any) {
            console.error(`Error removing ${vsFile.id} from vector store:`, vectorError.message);
            errors.push(`Vector store file ${vsFile.id}: ${vectorError.message}`);
          }
        }
      } catch (vectorError: any) {
        console.error('Error clearing vector store:', vectorError);
        errors.push(`Vector store error: ${vectorError.message}`);
      }
    }
    
    // Step 2: Get all files from OpenAI
    const filesResponse = await openai.files.list();
    const files = filesResponse.data;
    
    console.log(`Found ${files.length} files in OpenAI`);
    
    // Step 3: Delete each file
    for (const file of files) {
      try {
        await openai.files.delete(file.id);
        deletedCount++;
        console.log(`✓ Deleted file: ${file.id} (${file.filename})`);
      } catch (error: any) {
        console.error(`Error deleting ${file.id}:`, error.message);
        errors.push(`${file.filename}: ${error.message}`);
      }
    }
    
    return NextResponse.json({
      message: 'Bulk deletion completed',
      filesTotal: files.length,
      filesDeleted: deletedCount,
      vectorStoreRemoved: vectorStoreRemovedCount,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Error in bulk delete:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete all files' },
      { status: error.status || 500 }
    );
  }
}

