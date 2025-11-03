export interface OpenAIFile {
  id: string;
  object: string;
  bytes: number;
  created_at: number;
  filename: string;
  purpose: string;
  status?: string;
  status_details?: string | null;
}

export interface VectorStoreFile {
  id: string;
  object: string;
  usage_bytes: number;
  created_at: number;
  vector_store_id: string;
  status: string;
  last_error?: {
    code: string;
    message: string;
  } | null;
}

export type FilePurpose = 
  | 'assistants' 
  | 'assistants_output'
  | 'batch' 
  | 'batch_output'
  | 'fine-tune' 
  | 'fine-tune-results'
  | 'vision';

export const FILE_PURPOSES: { value: FilePurpose | 'all'; label: string }[] = [
  { value: 'all', label: 'All Purposes' },
  { value: 'assistants', label: 'Assistants' },
  { value: 'assistants_output', label: 'Assistants Output' },
  { value: 'batch', label: 'Batch' },
  { value: 'batch_output', label: 'Batch Output' },
  { value: 'fine-tune', label: 'Fine-tune' },
  { value: 'fine-tune-results', label: 'Fine-tune Results' },
  { value: 'vision', label: 'Vision' },
];

