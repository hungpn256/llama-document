import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { DocumentsModule } from '../documents/documents.module';
import { MulterConfigService } from '../../common/multer/multer-config.service';
import { DatabaseModule } from '../../common/database/database.module';

@Module({
  imports: [DocumentsModule, DatabaseModule],
  controllers: [UploadController],
  providers: [UploadService, MulterConfigService],
  exports: [UploadService],
})
export class UploadModule {}
