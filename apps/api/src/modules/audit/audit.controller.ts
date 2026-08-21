import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { paginationSchema } from '@rs-digital/shared';
import { AuditService } from './audit.service';
import { RequirePermissions } from '../../common/decorators/auth.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit-logs')
export class AuditController {
  constructor(private audit: AuditService) {}

  @Get()
  @RequirePermissions('audit.view')
  list(@Query(new ZodValidationPipe(paginationSchema)) query: ReturnType<typeof paginationSchema.parse>) {
    return this.audit.list(query);
  }
}
