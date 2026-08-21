import { Module } from '@nestjs/common';
import { CmsService } from './cms.service';
import { CmsPublicController, CmsAdminController } from './cms.controller';

@Module({
  controllers: [CmsPublicController, CmsAdminController],
  providers: [CmsService],
  exports: [CmsService],
})
export class CmsModule {}
