import BaseApiService from './base-api.service';

export interface Document {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
}

export interface UploadResponse {
  message: string;
  files: Array<{
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadedAt: string;
  }>;
}

export interface DocumentsResponse {
  message: string;
  documents: Document[];
}

class DocumentService extends BaseApiService {
  async uploadFiles(files: File[]): Promise<UploadResponse> {
    console.log(
      '📁 Uploading files:',
      files.map(f => ({ name: f.name, size: f.size, type: f.type }))
    );
    console.log('📁 Files array length:', files.length);
    console.log('📁 Files is array:', Array.isArray(files));

    const formData = new FormData();
    files.forEach((file, index) => {
      console.log(`📁 Adding file ${index}:`, file.name, file.size, file.type);
      formData.append('files', file);
    });

    // Debug FormData contents
    console.log('📦 FormData entries:');
    for (const [key, value] of formData.entries()) {
      console.log(
        `  ${key}:`,
        value instanceof File ? `${value.name} (${value.size} bytes)` : value
      );
    }

    return this.postFormData<UploadResponse>('/upload', formData);
  }

  async getAllDocuments(): Promise<DocumentsResponse> {
    return this.get<DocumentsResponse>('/upload');
  }

  async deleteDocument(id: string): Promise<{ message: string }> {
    return this.delete<{ message: string }>(`/upload/${id}`);
  }
}

export const documentService = new DocumentService();
