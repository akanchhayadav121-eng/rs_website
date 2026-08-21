import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RbacService } from '../rbac/rbac.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import type { CreateUserDto, UpdateUserDto, UpdateProfileDto, PaginationDto } from '@rs-digital/shared';
import type { JwtPayload } from '../../common/decorators/user.decorator';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private rbac: RbacService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  async list(query: PaginationDto, actor: JwtPayload) {
    const { page, limit, search, sortBy, sortOrder } = query;
    const where = {
      instituteId: actor.instituteId,
      deletedAt: null,
      ...(search && {
        OR: [
          { firstName: { contains: search } },
          { lastName: { contains: search } },
          { email: { contains: search } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          status: true,
          avatarUrl: true,
          branchId: true,
          lastLoginAt: true,
          createdAt: true,
          roles: { include: { role: { select: { id: true, name: true, slug: true } } } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy || 'createdAt']: sortOrder },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: items.map((u) => ({ ...u, roles: u.roles.map((r) => r.role) })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getById(id: string, actor: JwtPayload) {
    const user = await this.prisma.user.findFirst({
      where: { id, instituteId: actor.instituteId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        status: true,
        avatarUrl: true,
        branchId: true,
        lastLoginAt: true,
        createdAt: true,
        roles: { include: { role: { select: { id: true, name: true, slug: true } } } },
      },
    });

    if (!user) throw new NotFoundException({ code: 'NOT_FOUND', message: 'User not found' });
    return { ...user, roles: user.roles.map((r) => r.role) };
  }

  async create(dto: CreateUserDto, actor: JwtPayload) {
    const existing = await this.prisma.user.findFirst({
      where: { email: dto.email, instituteId: actor.instituteId },
    });
    if (existing) throw new ConflictException({ code: 'CONFLICT', message: 'Email already exists' });

    const passwordHash = dto.password
      ? await bcrypt.hash(dto.password, 12)
      : await bcrypt.hash(Math.random().toString(36).slice(-12), 12);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        branchId: dto.branchId,
        instituteId: actor.instituteId,
        createdBy: actor.sub,
        roles: { create: dto.roleIds.map((roleId) => ({ roleId })) },
      },
    });

    await this.audit.log(actor.sub, 'create', 'user', user.id, null, { email: user.email });
    await this.notifications.send(
      user.id,
      'Welcome to RS Digital ERP',
      'Your account has been created. You can now access the dashboard.',
      'success',
    );
    return this.getById(user.id, actor);
  }

  async update(id: string, dto: UpdateUserDto, actor: JwtPayload) {
    const existing = await this.getById(id, actor);

    if (dto.roleIds) {
      await this.prisma.$transaction([
        this.prisma.userRole.deleteMany({ where: { userId: id } }),
        this.prisma.userRole.createMany({
          data: dto.roleIds.map((roleId) => ({ userId: id, roleId })),
        }),
      ]);
      await this.rbac.invalidateUserCache(id);
    }

    const { roleIds: _roleIds, ...data } = dto;
    await this.prisma.user.update({
      where: { id },
      data: { ...data, updatedBy: actor.sub },
    });

    await this.audit.log(actor.sub, 'update', 'user', id, existing, dto);
    return this.getById(id, actor);
  }

  async remove(id: string, actor: JwtPayload) {
    await this.getById(id, actor);
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: actor.sub },
    });
    await this.audit.log(actor.sub, 'delete', 'user', id);
    return { success: true };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: { id: true, firstName: true, lastName: true, phone: true, avatarUrl: true },
    });
  }
}
