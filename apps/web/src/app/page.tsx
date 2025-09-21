'use client';

import React, { useState } from 'react';
import { FileUpload, UploadedFile } from '@/components/upload/file-upload';
import { DocumentList } from '@/components/upload/document-list';
import { ChatInterface } from '@/components/chat/chat-interface';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, MessageSquare, Settings } from 'lucide-react';
import { useDocuments, useMessages, useSendMessage } from '@/hooks';
import { Document } from '@/services';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'chat'>('upload');
  const [selectedDocumentId, setSelectedDocumentId] = useState<
    string | undefined
  >();

  const {
    data: documents = [],
    isLoading: documentsLoading,
    error: documentsError,
  } = useDocuments();

  const {
    data: messages = [],
    isLoading: messagesLoading,
    error: messagesError,
  } = useMessages(selectedDocumentId);

  const sendMessageMutation = useSendMessage();

  const handleFilesUploaded = async (files: UploadedFile[]) => {
    if (files.length > 0) {
      setActiveTab('chat');
    }
  };

  const handleRemoveDocument = async (id: string) => {
    // If the removed document was selected, clear selection
    if (selectedDocumentId === id) {
      setSelectedDocumentId(undefined);
    }
  };

  const handleSendMessage = async (message: string, documentId?: string) => {
    try {
      await sendMessageMutation.mutateAsync({
        message,
        documentId: documentId || selectedDocumentId,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleDocumentSelect = (document: Document) => {
    setSelectedDocumentId(document.id);
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">Chat Document</h1>
            </div>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)]">
          {/* Left Sidebar - Upload */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Documents</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="h-full overflow-y-auto">
                <div className="space-y-4">
                  {/* Tab Navigation */}
                  <div className="flex space-x-1 bg-muted p-1 rounded-lg">
                    <Button
                      variant={activeTab === 'upload' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setActiveTab('upload')}
                      className="flex-1"
                    >
                      Upload
                    </Button>
                    <Button
                      variant={activeTab === 'chat' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setActiveTab('chat')}
                      className="flex-1"
                    >
                      Chat
                    </Button>
                  </div>

                  {/* Content */}
                  {activeTab === 'upload' ? (
                    <FileUpload onFilesUploaded={handleFilesUploaded} />
                  ) : (
                    <DocumentList
                      documents={documents}
                      onRemoveDocument={handleRemoveDocument}
                      isLoading={documentsLoading}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Chat */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>Chat</span>
                  {selectedDocumentId && (
                    <span className="text-sm text-muted-foreground">
                      -{' '}
                      {
                        documents.find(d => d.id === selectedDocumentId)
                          ?.originalName
                      }
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="h-full p-0">
                <ChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={sendMessageMutation.isPending}
                  hasDocuments={documents.length > 0}
                  selectedDocumentId={selectedDocumentId}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
