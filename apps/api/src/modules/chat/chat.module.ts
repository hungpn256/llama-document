import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { DocumentsModule } from '../documents/documents.module';
import { DatabaseModule } from '../../common/database/database.module';
import { RagModule } from '../rag/rag.module';

@Module({
  imports: [DocumentsModule, DatabaseModule, RagModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
