import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import type {
  UpdateSiteSettingsDto,
  CreateCmsPageDto,
  UpdateCmsPageDto,
  UpdateMenuDto,
  CreateBannerDto,
  UpdateBannerDto,
  CreateCourseDto,
  UpdateCourseDto,
  UpdateEmailTemplateDto,
  UpdateWhatsAppConfigDto,
} from '@rs-digital/shared';

@Injectable()
export class CmsService {
  private readonly CACHE_TTL = 300;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  // ─── Site Settings ────────────────────────────────────────────────────────

  async getPublicSettings() {
    const cached = await this.redis.get('cms:public-settings');
    if (cached) return JSON.parse(cached);

    const settings = await this.prisma.siteSetting.findMany({ where: { isPublic: true } });
    const result = this.groupSettings(settings);
    await this.redis.set('cms:public-settings', JSON.stringify(result), this.CACHE_TTL);
    return result;
  }

  async getAllSettings(group?: string) {
    const settings = await this.prisma.siteSetting.findMany({
      where: group ? { group } : undefined,
      orderBy: [{ group: 'asc' }, { key: 'asc' }],
    });
    return this.groupSettings(settings);
  }

  async updateSettings(data: UpdateSiteSettingsDto) {
    const ops = Object.entries(data).map(([key, value]) =>
      this.prisma.siteSetting.upsert({
        where: { key },
        create: { key, value: value as object, group: key.split('.')[0] || 'general', isPublic: key.startsWith('branding.') || key.startsWith('contact.') || key.startsWith('seo.') || key.startsWith('social.') },
        update: { value: value as object },
      }),
    );
    await this.prisma.$transaction(ops);
    await this.invalidateSettingsCache();
    return this.getAllSettings();
  }

  // ─── Pages ────────────────────────────────────────────────────────────────

  async listPages(status?: string) {
    return this.prisma.cmsPage.findMany({
      where: status ? { status: status as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' } : undefined,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getPageBySlug(slug: string, publicOnly = false) {
    const page = await this.prisma.cmsPage.findUnique({ where: { slug } });
    if (!page || (publicOnly && page.status !== 'PUBLISHED')) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Page not found' });
    }
    return page;
  }

  async createPage(dto: CreateCmsPageDto, userId: string) {
    const existing = await this.prisma.cmsPage.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException({ code: 'CONFLICT', message: 'Slug already exists' });

    return this.prisma.cmsPage.create({
      data: {
        ...dto,
        content: dto.content as object,
        publishedAt: dto.status === 'PUBLISHED' ? new Date() : null,
        createdBy: userId,
      },
    });
  }

  async updatePage(slug: string, dto: UpdateCmsPageDto, userId: string) {
    await this.getPageBySlug(slug);
    return this.prisma.cmsPage.update({
      where: { slug },
      data: {
        ...dto,
        content: dto.content as object | undefined,
        publishedAt: dto.status === 'PUBLISHED' ? new Date() : undefined,
        updatedBy: userId,
      },
    });
  }

  async deletePage(slug: string) {
    await this.getPageBySlug(slug);
    await this.prisma.cmsPage.delete({ where: { slug } });
    return { success: true };
  }

  // ─── Menus ────────────────────────────────────────────────────────────────

  async getMenu(location: string, permissionSlugs?: string[]) {
    const cacheKey = `cms:menu:${location}`;
    const cached = await this.redis.get(cacheKey);
    if (cached && !permissionSlugs) return JSON.parse(cached);

    const menu = await this.prisma.menu.findUnique({
      where: { location },
      include: { items: { orderBy: { order: 'asc' } } },
    });

    if (!menu) return { location, items: [] };

    const filtered = permissionSlugs
      ? menu.items.filter((item) => !item.permissionSlug || permissionSlugs.includes(item.permissionSlug))
      : menu.items;

    const tree = this.buildMenuTree(filtered);
    if (!permissionSlugs) await this.redis.set(cacheKey, JSON.stringify(tree), this.CACHE_TTL);
    return { location, items: tree };
  }

  async updateMenu(location: string, dto: UpdateMenuDto) {
    let menu = await this.prisma.menu.findUnique({ where: { location } });
    if (!menu) {
      menu = await this.prisma.menu.create({ data: { name: location, location } });
    }

    await this.prisma.menuItem.deleteMany({ where: { menuId: menu.id } });

    if (dto.items.length > 0) {
      await this.prisma.menuItem.createMany({
        data: dto.items.map((item) => ({
          menuId: menu!.id,
          label: item.label,
          url: item.url,
          icon: item.icon,
          order: item.order,
          parentId: item.parentId,
          permissionSlug: item.permissionSlug,
          isExternal: item.isExternal,
        })),
      });
    }

    await this.redis.del(`cms:menu:${location}`);
    return this.getMenu(location);
  }

  // ─── Banners ──────────────────────────────────────────────────────────────

  async listBanners(activeOnly = false) {
    return this.prisma.banner.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { order: 'asc' },
    });
  }

  async createBanner(dto: CreateBannerDto) {
    return this.prisma.banner.create({ data: dto });
  }

  async updateBanner(id: string, dto: UpdateBannerDto) {
    return this.prisma.banner.update({ where: { id }, data: dto });
  }

  async deleteBanner(id: string) {
    await this.prisma.banner.delete({ where: { id } });
    return { success: true };
  }

  // ─── Courses ──────────────────────────────────────────────────────────────

  async listCourses(activeOnly = false) {
    return this.prisma.course.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ isFeatured: 'desc' }, { order: 'asc' }],
    });
  }

  async getCourseBySlug(slug: string) {
    const course = await this.prisma.course.findUnique({ where: { slug } });
    if (!course) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Course not found' });
    return course;
  }

  async createCourse(dto: CreateCourseDto) {
    return this.prisma.course.create({ data: { ...dto, fee: dto.fee } });
  }

  async updateCourse(id: string, dto: UpdateCourseDto) {
    return this.prisma.course.update({ where: { id }, data: { ...dto, fee: dto.fee } });
  }

  async deleteCourse(id: string) {
    await this.prisma.course.delete({ where: { id } });
    return { success: true };
  }

  // ─── Email Templates ──────────────────────────────────────────────────────

  async listEmailTemplates() {
    return this.prisma.emailTemplate.findMany({ orderBy: { name: 'asc' } });
  }

  async getEmailTemplate(slug: string) {
    const template = await this.prisma.emailTemplate.findUnique({ where: { slug } });
    if (!template) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Template not found' });
    return template;
  }

  async updateEmailTemplate(slug: string, dto: UpdateEmailTemplateDto) {
    await this.getEmailTemplate(slug);
    return this.prisma.emailTemplate.update({ where: { slug }, data: dto });
  }

  // ─── WhatsApp Config ──────────────────────────────────────────────────────

  async getWhatsAppConfig() {
    let config = await this.prisma.whatsAppConfig.findFirst();
    if (!config) {
      config = await this.prisma.whatsAppConfig.create({ data: {} });
    }
    return { ...config, apiKey: config.apiKey ? '••••••••' : null };
  }

  async updateWhatsAppConfig(dto: UpdateWhatsAppConfigDto) {
    let config = await this.prisma.whatsAppConfig.findFirst();
    if (!config) {
      config = await this.prisma.whatsAppConfig.create({ data: dto as object });
    } else {
      const updateData = { ...dto };
      if (updateData.apiKey === '••••••••') delete updateData.apiKey;
      config = await this.prisma.whatsAppConfig.update({ where: { id: config.id }, data: updateData as object });
    }
    return { ...config, apiKey: config.apiKey ? '••••••••' : null };
  }

  // ─── Feature Flags ────────────────────────────────────────────────────────

  async listFeatureFlags() {
    return this.prisma.featureFlag.findMany({ orderBy: { name: 'asc' } });
  }

  async updateFeatureFlag(key: string, enabled: boolean) {
    return this.prisma.featureFlag.update({ where: { key }, data: { enabled } });
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private groupSettings(settings: Array<{ key: string; value: unknown; group: string }>) {
    const grouped: Record<string, Record<string, unknown>> = {};
    for (const s of settings) {
      if (!grouped[s.group]) grouped[s.group] = {};
      grouped[s.group]![s.key] = s.value;
    }
    return grouped;
  }

  private buildMenuTree(items: Array<{ id: string; label: string; url: string; icon: string | null; order: number; parentId: string | null; permissionSlug: string | null; isExternal: boolean }>) {
    type MenuNode = { id: string; label: string; url: string; icon: string | null; order: number; parentId: string | null; permissionSlug: string | null; isExternal: boolean; children: MenuNode[] };
    const map = new Map<string, MenuNode>();
    const roots: MenuNode[] = [];

    for (const item of items) {
      map.set(item.id, { ...item, children: [] });
    }

    for (const item of items) {
      const node = map.get(item.id)!;
      if (item.parentId && map.has(item.parentId)) {
        map.get(item.parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  private async invalidateSettingsCache() {
    await this.redis.del('cms:public-settings');
  }
}
