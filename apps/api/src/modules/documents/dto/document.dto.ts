import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDocumentDto {
  @ApiProperty({ description: 'Generated filename' })
  @IsString()
  filename: string;

  @ApiProperty({ description: 'Original filename' })
  @IsString()
  originalName: string;

  @ApiProperty({ description: 'MIME type of the file' })
  @IsString()
  mimeType: string;

  @ApiProperty({ description: 'File size in bytes' })
  @IsInt()
  @Min(0)
  size: number;

  @ApiProperty({ description: 'File path on server' })
  @IsString()
  path: string;

  @ApiProperty({ description: 'Extracted text content', required: false })
  @IsOptional()
  @IsString()
  content?: string;
}

export class UpdateDocumentDto {
  @ApiProperty({ description: 'Extracted text content', required: false })
  @IsOptional()
  @IsString()
  content?: string;
}
