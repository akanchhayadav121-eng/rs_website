import { Controller, Get, Post, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { createRoleSchema, updateRolePermissionsSchema } from '@rs-digital/shared';
import { RbacService } from './rbac.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/auth.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('RBAC')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('roles')
export class RbacController {
  constructor(private rbac: RbacService) {}

  @Get('permissions')
  @RequirePermissions('roles.manage')
  listPermissions() {
    return this.rbac.listPermissions();
  }

  @Get()
  @RequirePermissions('roles.manage')
  listRoles() {
    return this.rbac.listRoles();
  }

  @Post()
  @RequirePermissions('roles.manage')
  createRole(@Body(new ZodValidationPipe(createRoleSchema)) body: ReturnType<typeof createRoleSchema.parse>) {
    return this.rbac.createRole(body);
  }

  @Put(':id/permissions')
  @RequirePermissions('roles.manage')
  updatePermissions(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateRolePermissionsSchema)) body: ReturnType<typeof updateRolePermissionsSchema.parse>,
  ) {
    return this.rbac.updateRolePermissions(id, body.permissionSlugs);
  }
}

@ApiTags('Permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private rbac: RbacService) {}

  @Get()
  @RequirePermissions('roles.manage')
  list() {
    return this.rbac.listPermissions();
  }
}
