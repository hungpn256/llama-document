import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as multer from 'multer';
import { DocumentService } from '../documents/document.service';
import { MulterConfigService } from '../../common/multer/multer-config.service';
import { RagService } from '../rag/rag.service';

@Injectable()
export class UploadService {
  private readonly uploadPath: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly documentService: DocumentService,
    private readonly multerConfigService: MulterConfigService,
    private readonly ragService: RagService,
  ) {
    this.uploadPath = this.configService.get<string>(
      'UPLOAD_PATH',
      './uploads',
    );
    this.ensureUploadDirectory();
  }

  private ensureUploadDirectory(): void {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  getMulterConfig(): multer.Options {
    return this.multerConfigService.createMulterConfig();
  }

  async processUploadedFile(file: Express.Multer.File): Promise<{
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadedAt: Date;
  }> {
    try {
      // Save document info to database
      const document = await this.documentService.create({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: file.path,
      });

      // Ingest asynchronously (do not block upload response)
      this.ragService
        .ingest({
          documentId: document.id,
          path: document.path,
          filename: document.originalName,
          mimeType: document.mimeType,
        })
        .catch((err) => {
          // swallow and log; ingestion retries can be added later
          console.error('Ingest error:', err);
        });

      return {
        id: document.id,
        filename: document.filename,
        originalName: document.originalName,
        mimeType: document.mimeType,
        size: document.size,
        uploadedAt: document.createdAt,
      };
    } catch (error) {
      // Clean up file if database save fails
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw error;
    }
  }

  async deleteFile(documentId: string): Promise<void> {
    const document = await this.documentService.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete file from filesystem
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    // Delete from database
    await this.documentService.delete(documentId);
  }

  async getAllDocuments(): Promise<
    Array<{
      id: string;
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      createdAt: Date;
      updatedAt: Date;
    }>
  > {
    return this.documentService.findAll();
  }
}
