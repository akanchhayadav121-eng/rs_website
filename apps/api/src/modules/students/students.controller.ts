import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  createStudentSchema,
  updateStudentSchema,
  onlineAdmissionSchema,
  verifyStudentSchema,
  paginationSchema,
} from '@rs-digital/shared';
import { StudentsService } from './students.service';
import { Public, RequirePermissions } from '../../common/decorators/auth.decorator';
import { User } from '../../common/decorators/user.decorator';
import type { JwtPayload } from '../../common/decorators/user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Students Public')
@Controller('public')
export class StudentsPublicController {
  constructor(private students: StudentsService) {}

  @Public()
  @Post('verify/student')
  verifyStudent(@Body(new ZodValidationPipe(verifyStudentSchema)) body: { code: string }) {
    return this.students.verifyPublic(body.code);
  }

  @Public()
  @Post('admissions')
  submitAdmission(@Body(new ZodValidationPipe(onlineAdmissionSchema)) body: ReturnType<typeof onlineAdmissionSchema.parse>) {
    return this.students.submitAdmission(body);
  }
}

@ApiTags('Students')
@ApiBearerAuth()
@Controller('students')
export class StudentsController {
  constructor(private students: StudentsService) {}

  @Get()
  @RequirePermissions('students.list')
  list(@Query(new ZodValidationPipe(paginationSchema)) query: ReturnType<typeof paginationSchema.parse>, @User() actor: JwtPayload) {
    return this.students.list(query, actor);
  }

  @Get('admissions/pending')
  @RequirePermissions('students.list')
  listAdmissions(@User() actor: JwtPayload) {
    return this.students.listAdmissions(actor);
  }

  @Post('admissions/:id/approve')
  @RequirePermissions('students.create')
  approveAdmission(@Param('id') id: string, @User() actor: JwtPayload) {
    return this.students.approveAdmission(id, actor);
  }

  @Get(':id')
  @RequirePermissions('students.list')
  getById(@Param('id') id: string, @User() actor: JwtPayload) {
    return this.students.getById(id, actor);
  }

  @Post()
  @RequirePermissions('students.create')
  create(@Body(new ZodValidationPipe(createStudentSchema)) body: ReturnType<typeof createStudentSchema.parse>, @User() actor: JwtPayload) {
    return this.students.create(body, actor);
  }

  @Put(':id')
  @RequirePermissions('students.update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateStudentSchema)) body: ReturnType<typeof updateStudentSchema.parse>,
    @User() actor: JwtPayload,
  ) {
    return this.students.update(id, body, actor);
  }

  @Delete(':id')
  @RequirePermissions('students.delete')
  remove(@Param('id') id: string, @User() actor: JwtPayload) {
    return this.students.remove(id, actor);
  }
}
