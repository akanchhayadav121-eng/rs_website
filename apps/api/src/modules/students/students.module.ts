import { Module } from '@nestjs/common';
import { StudentsService } from './students.service';
import { StudentsController, StudentsPublicController } from './students.controller';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [AuditModule],
  controllers: [StudentsController, StudentsPublicController],
  providers: [StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}
