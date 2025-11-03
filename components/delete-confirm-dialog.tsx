'use client';

import { useState } from 'react';
import { OpenAIFile } from '@/types/openai';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Trash2 } from 'lucide-react';

interface DeleteConfirmDialogProps {
  file: OpenAIFile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DeleteConfirmDialog({ file, open, onOpenChange, onSuccess }: DeleteConfirmDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    try {
      // Check if this is a vector store only deletion
      const isVectorStoreOnly = (file as any).isVectorStoreOnly;
      const endpoint = isVectorStoreOnly 
        ? `/api/vector-store/files/${file.id}`
        : `/api/files/${file.id}`;
      
      const response = await fetch(endpoint, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete file');
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const handleClose = () => {
    if (!deleting) {
      setError(null);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{(file as any).isVectorStoreOnly ? 'Remove from Vector Store' : 'Delete File'}</DialogTitle>
          <DialogDescription>
            {(file as any).isVectorStoreOnly 
              ? 'Remove this file entry from the vector store. This will not delete the actual file if it still exists.'
              : 'Are you sure you want to delete this file? This action cannot be undone.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm font-medium mb-2">File to delete:</p>
            {file.filename ? (
              <>
                <p className="text-sm text-muted-foreground break-all">{file.filename}</p>
                <p className="text-xs text-muted-foreground mt-1">ID: {file.id}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground break-all font-mono">{file.id}</p>
            )}
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {(file as any).isVectorStoreOnly
                ? 'This will only remove the file entry from the vector store. The actual file (if it exists) will not be deleted.'
                : file.filename 
                  ? 'This will permanently delete the file and remove it from all vector stores.'
                  : 'This will remove the file from the vector store.'}
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {(file as any).isVectorStoreOnly ? 'Removing...' : 'Deleting...'}
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                {(file as any).isVectorStoreOnly ? 'Remove from Vector Store' : 'Delete File'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

