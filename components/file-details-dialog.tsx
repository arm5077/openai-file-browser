'use client';

import { OpenAIFile } from '@/types/openai';
import { formatFileSize, formatDate } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface FileDetailsDialogProps {
  file: OpenAIFile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FileDetailsDialog({ file, open, onOpenChange }: FileDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>File Details</DialogTitle>
          <DialogDescription>
            Complete information about this file
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Card>
            <CardContent className="pt-6">
              <dl className="space-y-3">
                <div className="flex justify-between items-start">
                  <dt className="text-sm font-medium text-muted-foreground">Filename</dt>
                  <dd className="text-sm text-right max-w-[400px] break-all">{file.filename}</dd>
                </div>
                
                <div className="flex justify-between items-start">
                  <dt className="text-sm font-medium text-muted-foreground">File ID</dt>
                  <dd className="text-sm font-mono text-right">{file.id}</dd>
                </div>
                
                <div className="flex justify-between items-center">
                  <dt className="text-sm font-medium text-muted-foreground">Purpose</dt>
                  <dd>
                    <Badge variant="secondary">{file.purpose}</Badge>
                  </dd>
                </div>
                
                {file.bytes !== undefined && (
                  <div className="flex justify-between items-start">
                    <dt className="text-sm font-medium text-muted-foreground">Size</dt>
                    <dd className="text-sm">
                      {formatFileSize(file.bytes)} ({file.bytes.toLocaleString()} bytes)
                    </dd>
                  </div>
                )}
                
                <div className="flex justify-between items-start">
                  <dt className="text-sm font-medium text-muted-foreground">Created At</dt>
                  <dd className="text-sm">{formatDate(file.created_at)}</dd>
                </div>
                
                <div className="flex justify-between items-start">
                  <dt className="text-sm font-medium text-muted-foreground">Object Type</dt>
                  <dd className="text-sm">{file.object}</dd>
                </div>
                
                {file.status && (
                  <div className="flex justify-between items-start">
                    <dt className="text-sm font-medium text-muted-foreground">Status</dt>
                    <dd className="text-sm">{file.status}</dd>
                  </div>
                )}
                
                {file.status_details && (
                  <div className="flex justify-between items-start">
                    <dt className="text-sm font-medium text-muted-foreground">Status Details</dt>
                    <dd className="text-sm text-right max-w-[400px]">{file.status_details}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

