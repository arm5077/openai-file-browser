'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Trash2, AlertTriangle } from 'lucide-react';

interface DeleteAllDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  fileCount: number;
}

export function DeleteAllDialog({ open, onOpenChange, onSuccess, fileCount }: DeleteAllDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const [result, setResult] = useState<any>(null);

  const CONFIRM_PHRASE = 'DELETE ALL FILES';

  const handleReset = () => {
    setConfirmText('');
    setError(null);
    setResult(null);
    setDeleting(false);
  };

  const handleClose = () => {
    if (!deleting) {
      handleReset();
      onOpenChange(false);
    }
  };

  const handleDeleteAll = async () => {
    if (confirmText !== CONFIRM_PHRASE) {
      setError('Please type the confirmation phrase exactly');
      return;
    }

    setDeleting(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/files/delete-all', {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete all files');
      }

      setResult(data);
      
      // Wait a moment to show the result, then close
      setTimeout(() => {
        handleReset();
        onSuccess();
      }, 3000);
    } catch (err: any) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete All Files - DANGER ZONE
          </DialogTitle>
          <DialogDescription>
            This will permanently delete ALL files and remove them from the vector store. This action cannot be undone!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-medium mb-2">Deletion Complete</p>
                <ul className="text-sm space-y-1">
                  <li>• Files deleted: {result.filesDeleted} / {result.filesTotal}</li>
                  <li>• Removed from vector store: {result.vectorStoreRemoved}</li>
                  {result.errors && (
                    <li className="text-destructive">• Errors: {result.errors.length}</li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <p className="font-bold mb-2">⚠️ WARNING: DESTRUCTIVE ACTION</p>
                  <p className="text-sm mb-2">You are about to delete:</p>
                  <ul className="text-sm list-disc list-inside space-y-1">
                    <li>{fileCount} file{fileCount !== 1 ? 's' : ''} from OpenAI</li>
                    <li>All entries from your vector store</li>
                  </ul>
                  <p className="text-sm mt-2 font-semibold">This action CANNOT be undone!</p>
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="confirm-text">
                  Type <code className="bg-muted px-2 py-1 rounded font-mono text-sm">{CONFIRM_PHRASE}</code> to confirm
                </Label>
                <Input
                  id="confirm-text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type here to confirm..."
                  disabled={deleting}
                  className="font-mono"
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteAll}
            disabled={confirmText !== CONFIRM_PHRASE || deleting || !!result}
          >
            {deleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting All Files...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete All Files Forever
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

