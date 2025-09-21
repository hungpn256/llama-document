import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFiles,
  Get,
  Delete,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import * as path from 'path';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
} from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { MulterConfigService } from '../../common/multer/multer-config.service';

@ApiTags('Upload')
@Controller('upload')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly multerConfigService: MulterConfigService,
  ) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: multer.diskStorage({
        destination: (req, file, cb) => {
          cb(null, './uploads');
        },
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = path.extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ];

        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(
            new Error(
              'Invalid file type. Only PDF, Word, and text files are allowed.',
            ),
            false,
          );
        }
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  @ApiOperation({ summary: 'Upload documents' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Files uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]): Promise<{
    message: string;
    files: Array<{
      id: string;
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      uploadedAt: Date;
    }>;
  }> {
    try {
      console.log('📁 Upload endpoint called with files:', files?.length || 0);

      if (!files || files.length === 0) {
        console.log('❌ No files received');
        throw new BadRequestException('No files uploaded');
      }

      console.log(
        '📋 Files received:',
        files.map((f) => ({
          originalname: f.originalname,
          mimetype: f.mimetype,
          size: f.size,
          filename: f.filename,
          path: f.path,
        })),
      );

      const results = await Promise.all(
        files.map((file) => this.uploadService.processUploadedFile(file)),
      );

      console.log('✅ Files processed successfully:', results.length);

      return {
        message: 'Files uploaded successfully',
        files: results,
      };
    } catch (error) {
      console.error('❌ Upload error:', error);
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all uploaded documents' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  async getAllDocuments(): Promise<{
    message: string;
    documents: Array<{
      id: string;
      filename: string;
      originalName: string;
      mimeType: string;
      size: number;
      createdAt: Date;
      updatedAt: Date;
    }>;
  }> {
    const documents = await this.uploadService.getAllDocuments();
    return {
      message: 'Documents retrieved successfully',
      documents,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async deleteDocument(@Param('id') id: string): Promise<{ message: string }> {
    await this.uploadService.deleteFile(id);
    return { message: 'Document deleted successfully' };
  }
}
