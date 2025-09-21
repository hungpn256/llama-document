import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService, Message, SendMessageRequest } from '@/services';

// Query keys
export const chatKeys = {
  all: ['chat'] as const,
  messages: () => [...chatKeys.all, 'messages'] as const,
  messagesList: (documentId?: string) =>
    [...chatKeys.messages(), { documentId }] as const,
};

// Get messages
export function useMessages(documentId?: string) {
  return useQuery({
    queryKey: chatKeys.messagesList(documentId),
    queryFn: () => chatService.getMessages(documentId),
    enabled: true, // Always enabled, documentId can be undefined for global messages
  });
}

// Send message mutation
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SendMessageRequest) =>
      chatService.sendMessage(request),
    onSuccess: (data, variables) => {
      // Invalidate messages for the specific document or all messages
      queryClient.invalidateQueries({
        queryKey: chatKeys.messagesList(variables.documentId),
      });

      // Also invalidate global messages if documentId is provided
      if (variables.documentId) {
        queryClient.invalidateQueries({
          queryKey: chatKeys.messagesList(),
        });
      }
    },
    onError: error => {
      console.error('Send message failed:', error);
    },
  });
}

// Delete message mutation
export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => chatService.deleteMessage(id),
    onSuccess: () => {
      // Invalidate all message queries
      queryClient.invalidateQueries({ queryKey: chatKeys.messages() });
    },
    onError: error => {
      console.error('Delete message failed:', error);
    },
  });
}

// Clear chat mutation
export function useClearChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId?: string) => chatService.clearChat(documentId),
    onSuccess: (_, documentId) => {
      // Invalidate messages for the specific document or all messages
      queryClient.invalidateQueries({
        queryKey: chatKeys.messagesList(documentId),
      });

      // Also invalidate global messages if documentId is provided
      if (documentId) {
        queryClient.invalidateQueries({
          queryKey: chatKeys.messagesList(),
        });
      }
    },
    onError: error => {
      console.error('Clear chat failed:', error);
    },
  });
}
