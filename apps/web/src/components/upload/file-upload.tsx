'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useUploadFiles } from '@/hooks';

export interface UploadedFile {
  id: string;
  file: File;
  status: 'uploading' | 'success' | 'error';
  progress?: number;
  error?: string;
}

interface FileUploadProps {
  onFilesUploaded?: (files: UploadedFile[]) => void;
  onUploadComplete?: () => void;
  maxFiles?: number;
  acceptedTypes?: string[];
  maxSize?: number; // in bytes
}

export function FileUpload({
  onFilesUploaded,
  onUploadComplete,
  maxFiles = 10,
  acceptedTypes = ['.pdf', '.doc', '.docx', '.txt'],
  maxSize = 10 * 1024 * 1024, // 10MB
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const uploadFilesMutation = useUploadFiles();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      console.log('🎯 onDrop called with:', acceptedFiles);
      console.log('🎯 acceptedFiles is array:', Array.isArray(acceptedFiles));
      console.log('🎯 acceptedFiles length:', acceptedFiles.length);

      const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        status: 'uploading' as const,
        progress: 0,
      }));

      console.log('🎯 newFiles created:', newFiles);

      setUploadedFiles(prev => [...prev, ...newFiles]);

      try {
        console.log('🎯 Calling uploadFilesMutation with:', acceptedFiles);
        await uploadFilesMutation.mutateAsync(acceptedFiles);

        // Update file statuses to success
        setUploadedFiles(prev =>
          prev.map(f =>
            newFiles.some(nf => nf.id === f.id)
              ? { ...f, status: 'success', progress: 100 }
              : f
          )
        );

        const successFiles = acceptedFiles.map(file => ({
          id: Math.random().toString(36).substr(2, 9),
          file,
          status: 'success' as const,
          progress: 100,
        }));

        console.log('🎯 Calling onFilesUploaded with:', successFiles);
        onFilesUploaded?.(successFiles);
        onUploadComplete?.();
      } catch (error) {
        console.error('Upload error:', error);

        // Update file statuses to error
        setUploadedFiles(prev =>
          prev.map(f =>
            newFiles.some(nf => nf.id === f.id)
              ? {
                  ...f,
                  status: 'error',
                  error:
                    error instanceof Error ? error.message : 'Upload failed',
                }
              : f
          )
        );
      }
    },
    [uploadFilesMutation, onFilesUploaded, onUploadComplete, uploadedFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles,
    maxSize,
    disabled: uploadFilesMutation.isPending,
  });

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const getFileIcon = () => {
    return <File className="h-4 w-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Area */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-primary/50',
              uploadFilesMutation.isPending && 'opacity-50 cursor-not-allowed'
            )}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {isDragActive ? 'Drop files here' : 'Upload documents'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {uploadFilesMutation.isPending
                  ? 'Uploading files...'
                  : 'Drag and drop files here, or click to select files'}
              </p>
              <p className="text-xs text-muted-foreground">
                Supported formats: {acceptedTypes.join(', ')} (max{' '}
                {formatFileSize(maxSize)})
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-3">Uploaded Files</h4>
            <div className="space-y-2">
              {uploadedFiles.map(uploadedFile => (
                <div
                  key={uploadedFile.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {getFileIcon()}
                    <div>
                      <p className="text-sm font-medium">
                        {uploadedFile.file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(uploadedFile.file.size)}
                      </p>
                      {uploadedFile.error && (
                        <p className="text-xs text-red-500 mt-1">
                          {uploadedFile.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {uploadedFile.status === 'uploading' && (
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadedFile.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {uploadedFile.progress}%
                        </span>
                      </div>
                    )}

                    {uploadedFile.status === 'success' && (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}

                    {uploadedFile.status === 'error' && (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(uploadedFile.id)}
                      className="h-8 w-8 p-0"
                      disabled={uploadFilesMutation.isPending}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
