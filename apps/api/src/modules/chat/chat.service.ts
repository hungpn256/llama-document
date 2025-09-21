import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Message, Document } from '@prisma/client';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async createMessage(createMessageDto: CreateMessageDto): Promise<Message> {
    return this.prisma.message.create({
      data: createMessageDto,
    });
  }

  async getMessages(
    documentId?: string,
  ): Promise<
    (Message & { document: { id: string; originalName: string } | null })[]
  > {
    return this.prisma.message.findMany({
      where: documentId ? { documentId } : undefined,
      orderBy: { createdAt: 'asc' },
      include: {
        document: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    });
  }

  async getMessagesByDocument(documentId: string): Promise<Message[]> {
    return this.prisma.message.findMany({
      where: { documentId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async deleteMessage(id: string): Promise<Message> {
    return this.prisma.message.delete({
      where: { id },
    });
  }

  async clearChat(documentId?: string): Promise<{ count: number }> {
    return this.prisma.message.deleteMany({
      where: documentId ? { documentId } : undefined,
    });
  }
}
