import { Module } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { RbacController, PermissionsController } from './rbac.controller';

@Module({
  controllers: [RbacController, PermissionsController],
  providers: [RbacService],
  exports: [RbacService],
})
export class RbacModule {}
