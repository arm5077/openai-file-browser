'use client';

import { useState, useEffect, useCallback } from 'react';
import { OpenAIFile, FILE_PURPOSES } from '@/types/openai';
import { formatFileSize, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Search, RefreshCw, Eye, Trash2, AlertCircle, Database, Trash } from 'lucide-react';
import { UploadDialog } from '@/components/upload-dialog';
import { FileDetailsDialog } from '@/components/file-details-dialog';
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog';
import { DeleteAllDialog } from '@/components/delete-all-dialog';

export default function HomePage() {
  const [files, setFiles] = useState<OpenAIFile[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<OpenAIFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState<string>('all');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<OpenAIFile | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [vectorStoreInfo, setVectorStoreInfo] = useState<{ configured: boolean; vectorStore?: { file_counts?: { completed?: number } } } | null>(null);

  const fetchVectorStoreInfo = useCallback(async () => {
    try {
      const response = await fetch('/api/vector-store');
      const data = await response.json();
      setVectorStoreInfo(data);
    } catch (err) {
      console.error('Failed to fetch vector store info:', err);
    }
  }, []);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (purposeFilter !== 'all') {
        params.append('purpose', purposeFilter);
      }
      
      const response = await fetch(`/api/files?${params}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch files');
      }
      
      setFiles(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [purposeFilter]);

  useEffect(() => {
    fetchFiles();
    fetchVectorStoreInfo();
  }, [fetchFiles, fetchVectorStoreInfo]);

  useEffect(() => {
    // Apply filters
    let filtered = files;
    
    // Apply purpose filter
    if (purposeFilter !== 'all') {
      filtered = filtered.filter(file => file.purpose === purposeFilter);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(file =>
        (file.filename && file.filename.toLowerCase().includes(query)) ||
        file.id.toLowerCase().includes(query)
      );
    }
    
    setFilteredFiles(filtered);
  }, [files, searchQuery, purposeFilter]);

  const handleUploadSuccess = () => {
    setUploadDialogOpen(false);
    fetchFiles();
    fetchVectorStoreInfo();
  };

  const handleDeleteSuccess = () => {
    setDeleteDialogOpen(false);
    setSelectedFile(null);
    fetchFiles();
    fetchVectorStoreInfo();
  };

  const handleDeleteAllSuccess = () => {
    setDeleteAllDialogOpen(false);
    fetchFiles();
    fetchVectorStoreInfo();
  };

  const handleViewDetails = (file: OpenAIFile) => {
    setSelectedFile(file);
    setDetailsDialogOpen(true);
  };

  const handleDeleteClick = (file: OpenAIFile) => {
    setSelectedFile(file);
    setDeleteDialogOpen(true);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <h1 className="text-4xl font-bold mb-2">OpenAI File Manager</h1>
            <p className="text-muted-foreground">
              Manage your OpenAI files with automatic vector store integration for semantic search.
            </p>
          </div>
          {vectorStoreInfo?.configured && vectorStoreInfo.vectorStore && (
            <Badge variant="secondary" className="flex items-center gap-2 py-2 px-3">
              <Database className="h-4 w-4" />
              <div className="text-left">
                <div className="text-xs font-semibold">Vector Store Active</div>
                <div className="text-xs opacity-70">
                  {vectorStoreInfo.vectorStore.file_counts?.completed || 0} files
                </div>
              </div>
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by filename or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={purposeFilter} onValueChange={setPurposeFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filter by purpose" />
          </SelectTrigger>
          <SelectContent>
            {FILE_PURPOSES.map((purpose) => (
              <SelectItem key={purpose.value} value={purpose.value}>
                {purpose.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={() => { fetchFiles(); fetchVectorStoreInfo(); }} variant="outline" size="icon" title="Refresh">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>

        <Button 
          onClick={() => setDeleteAllDialogOpen(true)} 
          variant="outline" 
          size="icon"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          title="Delete all files (DANGER)"
          disabled={files.length === 0}
        >
          <Trash className="h-4 w-4" />
        </Button>

        <Button onClick={() => setUploadDialogOpen(true)}>
          <Upload className="mr-2 h-4 w-4" />
          Upload File
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Filename</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[120px] ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredFiles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {searchQuery || purposeFilter !== 'all' 
                    ? 'No files match your filters' 
                    : 'No files found. Upload your first file to get started.'}
                </TableCell>
              </TableRow>
            ) : (
              filteredFiles.map((file) => (
                <TableRow key={file.id}>
                  <TableCell className="font-medium">{file.filename}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{file.purpose}</Badge>
                  </TableCell>
                  <TableCell>{formatFileSize(file.bytes)}</TableCell>
                  <TableCell>{formatDate(file.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewDetails(file)}
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(file)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <UploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onSuccess={handleUploadSuccess}
      />

      {selectedFile && (
        <>
          <FileDetailsDialog
            file={selectedFile}
            open={detailsDialogOpen}
            onOpenChange={setDetailsDialogOpen}
          />
          
          <DeleteConfirmDialog
            file={selectedFile}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onSuccess={handleDeleteSuccess}
          />
        </>
      )}

      <DeleteAllDialog
        open={deleteAllDialogOpen}
        onOpenChange={setDeleteAllDialogOpen}
        onSuccess={handleDeleteAllSuccess}
        fileCount={files.length}
      />
    </div>
  );
}
