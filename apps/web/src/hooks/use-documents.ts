import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentService, Document, UploadResponse } from '@/services';

// Query keys
export const documentKeys = {
  all: ['documents'] as const,
  lists: () => [...documentKeys.all, 'list'] as const,
  list: (filters: string) => [...documentKeys.lists(), { filters }] as const,
};

// Get all documents
export function useDocuments() {
  return useQuery({
    queryKey: documentKeys.lists(),
    queryFn: () => documentService.getAllDocuments(),
    select: data => data.documents,
  });
}

// Upload files mutation
export function useUploadFiles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: File[]) => documentService.uploadFiles(files),
    onSuccess: () => {
      // Invalidate and refetch documents after successful upload
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
    },
    onError: error => {
      console.error('Upload failed:', error);
    },
  });
}

// Delete document mutation
export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => documentService.deleteDocument(id),
    onSuccess: () => {
      // Invalidate and refetch documents after successful deletion
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
    },
    onError: error => {
      console.error('Delete failed:', error);
    },
  });
}
