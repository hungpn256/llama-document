import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MessageRole {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
}

export class CreateMessageDto {
  @ApiProperty({ description: 'Message content' })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'Message role',
    enum: MessageRole,
    example: MessageRole.USER,
  })
  @IsEnum(MessageRole)
  role: MessageRole;

  @ApiProperty({ description: 'Document ID (optional)', required: false })
  @IsOptional()
  @IsString()
  documentId?: string;
}

export class SendMessageDto {
  @ApiProperty({ description: 'User message content' })
  @IsString()
  message: string;

  @ApiProperty({ description: 'Document ID (optional)', required: false })
  @IsOptional()
  @IsString()
  documentId?: string;

  @ApiProperty({
    description: 'Multiple Document IDs (optional)',
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentIds?: string[];
}
