import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  updateSiteSettingsSchema,
  createCmsPageSchema,
  updateCmsPageSchema,
  updateMenuSchema,
  createBannerSchema,
  updateBannerSchema,
  createCourseSchema,
  updateCourseSchema,
  updateEmailTemplateSchema,
  updateWhatsAppConfigSchema,
} from '@rs-digital/shared';
import { CmsService } from './cms.service';
import { Public, RequirePermissions } from '../../common/decorators/auth.decorator';
import { User } from '../../common/decorators/user.decorator';
import type { JwtPayload } from '../../common/decorators/user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('CMS Public')
@Controller('public')
export class CmsPublicController {
  constructor(private cms: CmsService) {}

  @Public()
  @Get('settings')
  getSettings() {
    return this.cms.getPublicSettings();
  }

  @Public()
  @Get('pages/:slug')
  getPage(@Param('slug') slug: string) {
    return this.cms.getPageBySlug(slug, true);
  }

  @Public()
  @Get('menus/:location')
  getMenu(@Param('location') location: string) {
    return this.cms.getMenu(location);
  }

  @Public()
  @Get('banners')
  getBanners() {
    return this.cms.listBanners(true);
  }

  @Public()
  @Get('courses')
  getCourses() {
    return this.cms.listCourses(true);
  }

  @Public()
  @Get('courses/:slug')
  getCourse(@Param('slug') slug: string) {
    return this.cms.getCourseBySlug(slug);
  }
}

@ApiTags('CMS Admin')
@ApiBearerAuth()
@Controller('cms')
export class CmsAdminController {
  constructor(private cms: CmsService) {}

  @Get('settings')
  @RequirePermissions('cms.settings')
  getSettings(@Query('group') group?: string) {
    return this.cms.getAllSettings(group);
  }

  @Put('settings')
  @RequirePermissions('cms.settings')
  updateSettings(@Body(new ZodValidationPipe(updateSiteSettingsSchema)) body: ReturnType<typeof updateSiteSettingsSchema.parse>) {
    return this.cms.updateSettings(body);
  }

  @Get('pages')
  @RequirePermissions('cms.pages')
  listPages(@Query('status') status?: string) {
    return this.cms.listPages(status);
  }

  @Post('pages')
  @RequirePermissions('cms.pages')
  createPage(@Body(new ZodValidationPipe(createCmsPageSchema)) body: ReturnType<typeof createCmsPageSchema.parse>, @User() user: JwtPayload) {
    return this.cms.createPage(body, user.sub);
  }

  @Get('pages/:slug')
  @RequirePermissions('cms.pages')
  getPage(@Param('slug') slug: string) {
    return this.cms.getPageBySlug(slug);
  }

  @Put('pages/:slug')
  @RequirePermissions('cms.pages')
  updatePage(@Param('slug') slug: string, @Body(new ZodValidationPipe(updateCmsPageSchema)) body: ReturnType<typeof updateCmsPageSchema.parse>, @User() user: JwtPayload) {
    return this.cms.updatePage(slug, body, user.sub);
  }

  @Delete('pages/:slug')
  @RequirePermissions('cms.pages')
  deletePage(@Param('slug') slug: string) {
    return this.cms.deletePage(slug);
  }

  @Get('menus/:location')
  @RequirePermissions('cms.menus')
  getMenu(@Param('location') location: string) {
    return this.cms.getMenu(location);
  }

  @Put('menus/:location')
  @RequirePermissions('cms.menus')
  updateMenu(@Param('location') location: string, @Body(new ZodValidationPipe(updateMenuSchema)) body: ReturnType<typeof updateMenuSchema.parse>) {
    return this.cms.updateMenu(location, body);
  }

  @Get('banners')
  @RequirePermissions('cms.banners')
  listBanners() {
    return this.cms.listBanners();
  }

  @Post('banners')
  @RequirePermissions('cms.banners')
  createBanner(@Body(new ZodValidationPipe(createBannerSchema)) body: ReturnType<typeof createBannerSchema.parse>) {
    return this.cms.createBanner(body);
  }

  @Put('banners/:id')
  @RequirePermissions('cms.banners')
  updateBanner(@Param('id') id: string, @Body(new ZodValidationPipe(updateBannerSchema)) body: ReturnType<typeof updateBannerSchema.parse>) {
    return this.cms.updateBanner(id, body);
  }

  @Delete('banners/:id')
  @RequirePermissions('cms.banners')
  deleteBanner(@Param('id') id: string) {
    return this.cms.deleteBanner(id);
  }

  @Get('courses')
  @RequirePermissions('cms.courses')
  listCourses() {
    return this.cms.listCourses();
  }

  @Post('courses')
  @RequirePermissions('cms.courses')
  createCourse(@Body(new ZodValidationPipe(createCourseSchema)) body: ReturnType<typeof createCourseSchema.parse>) {
    return this.cms.createCourse(body);
  }

  @Put('courses/:id')
  @RequirePermissions('cms.courses')
  updateCourse(@Param('id') id: string, @Body(new ZodValidationPipe(updateCourseSchema)) body: ReturnType<typeof updateCourseSchema.parse>) {
    return this.cms.updateCourse(id, body);
  }

  @Delete('courses/:id')
  @RequirePermissions('cms.courses')
  deleteCourse(@Param('id') id: string) {
    return this.cms.deleteCourse(id);
  }

  @Get('email-templates')
  @RequirePermissions('cms.email-templates')
  listEmailTemplates() {
    return this.cms.listEmailTemplates();
  }

  @Put('email-templates/:slug')
  @RequirePermissions('cms.email-templates')
  updateEmailTemplate(@Param('slug') slug: string, @Body(new ZodValidationPipe(updateEmailTemplateSchema)) body: ReturnType<typeof updateEmailTemplateSchema.parse>) {
    return this.cms.updateEmailTemplate(slug, body);
  }

  @Get('whatsapp')
  @RequirePermissions('cms.whatsapp')
  getWhatsAppConfig() {
    return this.cms.getWhatsAppConfig();
  }

  @Put('whatsapp')
  @RequirePermissions('cms.whatsapp')
  updateWhatsAppConfig(@Body(new ZodValidationPipe(updateWhatsAppConfigSchema)) body: ReturnType<typeof updateWhatsAppConfigSchema.parse>) {
    return this.cms.updateWhatsAppConfig(body);
  }

  @Get('feature-flags')
  @RequirePermissions('settings.feature-flags')
  listFeatureFlags() {
    return this.cms.listFeatureFlags();
  }

  @Put('feature-flags/:key')
  @RequirePermissions('settings.feature-flags')
  updateFeatureFlag(@Param('key') key: string, @Body('enabled') enabled: boolean) {
    return this.cms.updateFeatureFlag(key, enabled);
  }
}
