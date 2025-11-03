import { NextRequest, NextResponse } from 'next/server';
import { openai, vectorStoreId } from '@/lib/openai';

// GET /api/files - List all files
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const purpose = searchParams.get('purpose');
    
    const files = await openai.files.list({
      purpose: purpose || undefined,
    });
    
    return NextResponse.json({ files: files.data });
  } catch (error: any) {
    console.error('Error listing files:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list files' },
      { status: error.status || 500 }
    );
  }
}

// POST /api/files - Upload a new file and add to vector store
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }
    
    // Check file size (512 MB max)
    const maxSize = 512 * 1024 * 1024; // 512 MB in bytes
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size exceeds 512 MB limit' },
        { status: 400 }
      );
    }
    
    // Step 1: Upload the file to OpenAI with 'assistants' purpose
    const uploadedFile = await openai.files.create({
      file: file,
      purpose: 'assistants',
    });
    
    console.log(`✓ File uploaded: ${uploadedFile.id} (${uploadedFile.filename})`);
    
    // Step 2: Add the file to the vector store (if configured)
    let vectorStoreFile = null;
    if (vectorStoreId) {
      try {
        vectorStoreFile = await openai.vectorStores.files.create(
          vectorStoreId,
          {
            file_id: uploadedFile.id,
          }
        );
        console.log(`✓ File added to vector store: ${vectorStoreId}`);
      } catch (vectorError: any) {
        console.error('Error adding file to vector store:', vectorError);
        // Don't fail the entire upload if vector store addition fails
        return NextResponse.json({
          file: uploadedFile,
          vectorStoreWarning: 'File uploaded but could not be added to vector store: ' + vectorError.message,
        });
      }
    } else {
      console.warn('⚠️  No vector store ID configured. File uploaded but not added to vector store.');
    }
    
    return NextResponse.json({ 
      file: uploadedFile,
      vectorStoreFile: vectorStoreFile,
      addedToVectorStore: !!vectorStoreFile,
    });
  } catch (error: any) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload file' },
      { status: error.status || 500 }
    );
  }
}

