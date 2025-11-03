import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

// GET /api/files/[id]/content - Retrieve file content
// NOTE: OpenAI does not allow downloading files with purpose='assistants'
// This endpoint is kept for potential future use with other file purposes
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const preview = searchParams.get('preview') === 'true';
    
    // First get file metadata to get the filename
    const fileMetadata = await openai.files.retrieve(id);
    
    // Get the file content - this returns a Response object
    const response = await openai.files.content(id);
    
    // Get the content as an ArrayBuffer
    const arrayBuffer = await response.arrayBuffer();
    
    // For preview mode, return as text/plain without attachment header
    if (preview) {
      return new NextResponse(arrayBuffer, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
        },
      });
    }
    
    // For download mode, return with attachment header
    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': response.headers.get('content-type') || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileMetadata.filename}"`,
      },
    });
  } catch (error) {
    console.error('Error retrieving file content:', error);
    const message = error instanceof Error ? error.message : 'Failed to retrieve file content';
    // OpenAI errors may have status codes
    const status = typeof error === 'object' && error !== null && 'status' in error 
      ? (error.status as number) 
      : 500;
    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

