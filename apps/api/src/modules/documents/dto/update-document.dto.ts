import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateDocumentDto {
  @ApiProperty({ description: 'Extracted text content', required: false })
  @IsOptional()
  @IsString()
  content?: string;
}
