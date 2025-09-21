import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { Document } from '@prisma/client';

@Injectable()
export class DocumentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createDocumentDto: CreateDocumentDto): Promise<Document> {
    return this.prisma.document.create({
      data: createDocumentDto,
    });
  }

  async findAll(): Promise<Omit<Document, 'content' | 'path'>[]> {
    return this.prisma.document.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        originalName: true,
        mimeType: true,
        size: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findById(id: string): Promise<Document> {
    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async update(
    id: string,
    updateDocumentDto: UpdateDocumentDto,
  ): Promise<Document> {
    await this.findById(id); // Check if document exists

    return this.prisma.document.update({
      where: { id },
      data: updateDocumentDto,
    });
  }

  async delete(id: string): Promise<Document> {
    await this.findById(id); // Check if document exists

    return this.prisma.document.delete({
      where: { id },
    });
  }

  async updateContent(id: string, content: string): Promise<Document> {
    await this.findById(id); // Check if document exists

    return this.prisma.document.update({
      where: { id },
      data: { content },
    });
  }
}
