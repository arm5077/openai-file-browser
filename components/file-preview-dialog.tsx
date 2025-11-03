'use client';

import { useState, useEffect } from 'react';
import { OpenAIFile } from '@/types/openai';
import { isTextFile } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, FileText } from 'lucide-react';

interface FilePreviewDialogProps {
  file: OpenAIFile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FilePreviewDialog({ file, open, onOpenChange }: FilePreviewDialogProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const fetchContent = async () => {
      setLoading(true);
      setError(null);

      if (!isTextFile(file.filename)) {
        setError('Preview is only available for text-based files');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/files/${file.id}/content?preview=true`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch file content');
        }

        const text = await response.text();
        setContent(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch file content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [file.id, file.filename, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {file.filename}
          </DialogTitle>
          <DialogDescription>
            Preview of file content (first part for large files)
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 max-h-[60vh] overflow-auto">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <pre className="text-sm bg-muted p-4 rounded-lg overflow-auto whitespace-pre-wrap break-words">
              {content}
            </pre>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

