import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

  listGallery(activeOnly = true) {
    return this.prisma.galleryItem.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { order: 'asc' },
    });
  }

  listEvents(activeOnly = true) {
    return this.prisma.event.findMany({
      where: activeOnly ? { isPublished: true } : undefined,
      orderBy: { startDate: 'desc' },
    });
  }

  getEventBySlug(slug: string) {
    return this.prisma.event.findFirst({
      where: { slug, isPublished: true },
    });
  }

  listBlogPosts(activeOnly = true) {
    return this.prisma.blogPost.findMany({
      where: activeOnly ? { isPublished: true } : undefined,
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        imageUrl: true,
        author: true,
        publishedAt: true,
      },
    });
  }

  getBlogPostBySlug(slug: string) {
    return this.prisma.blogPost.findFirst({
      where: { slug, isPublished: true },
    });
  }

  async verifyCertificate(code: string) {
    const cert = await this.prisma.certificate.findFirst({
      where: { verifyCode: code.toUpperCase(), status: 'ACTIVE' },
    });
    if (!cert) throw new NotFoundException('Certificate verification failed');
    return {
      certificateNo: cert.certificateNo,
      studentName: cert.studentName,
      courseName: cert.courseName,
      issueDate: cert.issueDate,
      status: cert.status,
    };
  }

  createGalleryItem(data: { title: string; description?: string; imageUrl: string; category?: string }) {
    return this.prisma.galleryItem.create({ data });
  }

  createEvent(data: {
    title: string;
    slug: string;
    description?: string;
    location?: string;
    startDate: Date;
    endDate?: Date;
    imageUrl?: string;
  }) {
    return this.prisma.event.create({ data });
  }

  createBlogPost(data: {
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    imageUrl?: string;
    author?: string;
  }) {
    return this.prisma.blogPost.create({
      data: { ...data, publishedAt: new Date(), isPublished: true },
    });
  }

  createCertificate(data: { studentName: string; courseName: string; issueDate: Date }) {
    const year = new Date().getFullYear();
    const suffix = randomBytes(3).toString('hex').toUpperCase();
    return this.prisma.certificate.create({
      data: {
        certificateNo: `CERT-${year}-${suffix}`,
        verifyCode: randomBytes(8).toString('hex').toUpperCase(),
        studentName: data.studentName,
        courseName: data.courseName,
        issueDate: data.issueDate,
      },
    });
  }
}
