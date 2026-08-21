import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { verifyCertificateSchema } from '@rs-digital/shared';
import { ContentService } from './content.service';
import { Public } from '../../common/decorators/auth.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Content Public')
@Controller('public')
export class ContentPublicController {
  constructor(private content: ContentService) {}

  @Public()
  @Get('gallery')
  gallery() {
    return this.content.listGallery(true);
  }

  @Public()
  @Get('events')
  events() {
    return this.content.listEvents(true);
  }

  @Public()
  @Get('events/:slug')
  event(@Param('slug') slug: string) {
    return this.content.getEventBySlug(slug);
  }

  @Public()
  @Get('blog')
  blogPosts() {
    return this.content.listBlogPosts(true);
  }

  @Public()
  @Get('blog/:slug')
  blogPost(@Param('slug') slug: string) {
    return this.content.getBlogPostBySlug(slug);
  }

  @Public()
  @Post('verify/certificate')
  verifyCertificate(@Body(new ZodValidationPipe(verifyCertificateSchema)) body: { code: string }) {
    return this.content.verifyCertificate(body.code);
  }
}
