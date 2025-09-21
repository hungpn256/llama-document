import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { DocumentsModule } from '../documents/documents.module';
import { DatabaseModule } from '../../common/database/database.module';

@Module({
  imports: [DocumentsModule, DatabaseModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
