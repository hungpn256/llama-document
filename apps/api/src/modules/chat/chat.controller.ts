import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SendMessageDto, MessageRole } from './dto/chat.dto';
import { Message } from '@prisma/client';
import { RagService } from '../rag/rag.service';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly ragService: RagService,
  ) {}

  @Post('message')
  @ApiOperation({ summary: 'Send a message' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  async sendMessage(@Body() sendMessageDto: SendMessageDto): Promise<{
    userMessage: Message;
    assistantMessage: Message;
  }> {
    // Create user message
    const userMessage = await this.chatService.createMessage({
      content: sendMessageDto.message,
      role: MessageRole.USER,
      documentId: sendMessageDto.documentId,
    });

    // RAG answer via Qdrant + Gemini
    const rag = await this.ragService.query({
      query: sendMessageDto.message,
      documentId: sendMessageDto.documentId,
      documentIds: sendMessageDto.documentIds,
    });

    const assistantMessage = await this.chatService.createMessage({
      content: rag.answer,
      role: MessageRole.ASSISTANT,
      documentId: sendMessageDto.documentId,
    });

    return {
      userMessage,
      assistantMessage,
    };
  }

  @Get('messages')
  @ApiOperation({ summary: 'Get chat messages' })
  @ApiQuery({
    name: 'documentId',
    required: false,
    description: 'Filter by document ID',
  })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully' })
  async getMessages(
    @Query('documentId') documentId?: string,
  ): Promise<
    (Message & { document: { id: string; originalName: string } | null })[]
  > {
    return this.chatService.getMessages(documentId);
  }

  @Get('messages/:documentId')
  @ApiOperation({ summary: 'Get messages for a specific document' })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully' })
  async getMessagesByDocument(
    @Param('documentId') documentId: string,
  ): Promise<Message[]> {
    return this.chatService.getMessagesByDocument(documentId);
  }

  @Delete('messages/:id')
  @ApiOperation({ summary: 'Delete a message' })
  @ApiResponse({ status: 200, description: 'Message deleted successfully' })
  async deleteMessage(@Param('id') id: string): Promise<Message> {
    return this.chatService.deleteMessage(id);
  }

  @Delete('clear')
  @ApiOperation({ summary: 'Clear chat history' })
  @ApiQuery({
    name: 'documentId',
    required: false,
    description: 'Clear messages for specific document',
  })
  @ApiResponse({ status: 200, description: 'Chat cleared successfully' })
  async clearChat(
    @Query('documentId') documentId?: string,
  ): Promise<{ count: number }> {
    return this.chatService.clearChat(documentId);
  }
}
