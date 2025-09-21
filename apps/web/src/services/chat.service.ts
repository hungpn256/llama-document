import BaseApiService from './base-api.service';

export interface Message {
  id: string;
  content: string;
  role: 'USER' | 'ASSISTANT';
  documentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageRequest {
  message: string;
  documentId?: string;
}

export interface SendMessageResponse {
  userMessage: Message;
  assistantMessage: Message;
}

class ChatService extends BaseApiService {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    return this.post<SendMessageResponse>('/chat/message', request);
  }

  async getMessages(documentId?: string): Promise<Message[]> {
    const params = documentId ? { documentId } : undefined;
    return this.get<Message[]>('/chat/messages', params);
  }

  async getMessagesByDocument(documentId: string): Promise<Message[]> {
    return this.get<Message[]>(`/chat/messages/${documentId}`);
  }

  async deleteMessage(id: string): Promise<Message> {
    return this.delete<Message>(`/chat/messages/${id}`);
  }

  async clearChat(documentId?: string): Promise<{ count: number }> {
    const params = documentId ? { documentId } : undefined;
    return this.delete<{ count: number }>('/chat/clear', params);
  }
}

export const chatService = new ChatService();
