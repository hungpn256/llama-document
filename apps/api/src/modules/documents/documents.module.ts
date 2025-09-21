import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DatabaseModule } from '../../common/database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [DocumentService],
  exports: [DocumentService],
})
export class DocumentsModule {}

