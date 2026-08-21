import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

@Injectable()
export class RbacService {
  private readonly CACHE_TTL = 600;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async getUserPermissions(userId: string): Promise<string[]> {
    const cacheKey = `user:permissions:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as string[];

    const userRoles = await this.prisma.userRole.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    const permissions = new Set<string>();
    for (const ur of userRoles) {
      for (const rp of ur.role.permissions) {
        permissions.add(rp.permission.slug);
      }
    }

    const result = Array.from(permissions);
    await this.redis.set(cacheKey, JSON.stringify(result), this.CACHE_TTL);
    return result;
  }

  async getUserRoles(userId: string): Promise<string[]> {
    const roles = await this.prisma.userRole.findMany({
      where: { userId },
      include: { role: true },
    });
    return roles.map((r) => r.role.slug);
  }

  async invalidateUserCache(userId: string): Promise<void> {
    await this.redis.del(`user:permissions:${userId}`);
  }

  async listPermissions() {
    const permissions = await this.prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { action: 'asc' }] });
    const grouped: Record<string, typeof permissions> = {};
    for (const p of permissions) {
      if (!grouped[p.module]) grouped[p.module] = [];
      grouped[p.module]!.push(p);
    }
    return grouped;
  }

  async listRoles() {
    return this.prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createRole(data: { name: string; slug: string; description?: string; permissionSlugs?: string[] }) {
    const permissionIds = data.permissionSlugs?.length
      ? await this.prisma.permission.findMany({ where: { slug: { in: data.permissionSlugs } }, select: { id: true } })
      : [];

    return this.prisma.role.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        permissions: {
          create: permissionIds.map((p) => ({ permissionId: p.id })),
        },
      },
      include: { permissions: { include: { permission: true } } },
    });
  }

  async updateRolePermissions(roleId: string, permissionSlugs: string[]) {
    const permissions = await this.prisma.permission.findMany({
      where: { slug: { in: permissionSlugs } },
      select: { id: true },
    });

    await this.prisma.$transaction([
      this.prisma.rolePermission.deleteMany({ where: { roleId } }),
      this.prisma.rolePermission.createMany({
        data: permissions.map((p) => ({ roleId, permissionId: p.id })),
      }),
    ]);

    const users = await this.prisma.userRole.findMany({ where: { roleId }, select: { userId: true } });
    await Promise.all(users.map((u) => this.invalidateUserCache(u.userId)));

    return this.prisma.role.findUnique({
      where: { id: roleId },
      include: { permissions: { include: { permission: true } } },
    });
  }
}
