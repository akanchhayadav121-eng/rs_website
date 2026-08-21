import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { createUserSchema, updateUserSchema, updateProfileSchema, paginationSchema } from '@rs-digital/shared';
import { UsersService } from './users.service';
import { RequirePermissions } from '../../common/decorators/auth.decorator';
import { User } from '../../common/decorators/user.decorator';
import type { JwtPayload } from '../../common/decorators/user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  @RequirePermissions('users.list')
  list(@Query(new ZodValidationPipe(paginationSchema)) query: ReturnType<typeof paginationSchema.parse>, @User() actor: JwtPayload) {
    return this.users.list(query, actor);
  }

  @Put('me/profile')
  updateProfile(
    @User() user: JwtPayload,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: ReturnType<typeof updateProfileSchema.parse>,
  ) {
    return this.users.updateProfile(user.sub, body);
  }

  @Get(':id')
  @RequirePermissions('users.list')
  getById(@Param('id') id: string, @User() actor: JwtPayload) {
    return this.users.getById(id, actor);
  }

  @Post()
  @RequirePermissions('users.create')
  create(@Body(new ZodValidationPipe(createUserSchema)) body: ReturnType<typeof createUserSchema.parse>, @User() actor: JwtPayload) {
    return this.users.create(body, actor);
  }

  @Put(':id')
  @RequirePermissions('users.update')
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateUserSchema)) body: ReturnType<typeof updateUserSchema.parse>,
    @User() actor: JwtPayload,
  ) {
    return this.users.update(id, body, actor);
  }

  @Delete(':id')
  @RequirePermissions('users.delete')
  remove(@Param('id') id: string, @User() actor: JwtPayload) {
    return this.users.remove(id, actor);
  }
}
