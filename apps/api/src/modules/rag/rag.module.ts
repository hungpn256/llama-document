import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RagService } from './rag.service';
import { DatabaseModule } from '../../common/database/database.module';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [ConfigModule, DatabaseModule, DocumentsModule],
  providers: [RagService],
  exports: [RagService],
})
export class RagModule {}

