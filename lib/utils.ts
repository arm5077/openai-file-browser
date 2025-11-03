import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format bytes to human-readable file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format Unix timestamp to readable date
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString();
}

/**
 * Check if file is text-based for preview
 */
export function isTextFile(filename: string | undefined): boolean {
  if (!filename) return false;
  
  const textExtensions = [
    '.txt', '.md', '.json', '.jsonl', '.csv', '.tsv',
    '.xml', '.html', '.css', '.js', '.ts', '.jsx', '.tsx',
    '.py', '.java', '.c', '.cpp', '.h', '.hpp',
    '.sh', '.bash', '.yaml', '.yml', '.toml', '.ini',
  ];
  
  return textExtensions.some(ext => filename.toLowerCase().endsWith(ext));
}
