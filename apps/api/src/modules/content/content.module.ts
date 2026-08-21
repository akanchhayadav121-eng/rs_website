import { Module } from '@nestjs/common';
import { ContentService } from './content.service';
import { ContentPublicController } from './content.controller';

@Module({
  controllers: [ContentPublicController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
