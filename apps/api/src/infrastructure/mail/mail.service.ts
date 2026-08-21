import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    const host = config.get<string>('SMTP_HOST');
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: config.get<number>('SMTP_PORT', 587),
        secure: config.get<string>('SMTP_SECURE') === 'true',
        auth: {
          user: config.get<string>('SMTP_USER'),
          pass: config.get<string>('SMTP_PASS'),
        },
      });
    }
  }

  async sendFromTemplate(
    templateSlug: string,
    to: string,
    variables: Record<string, string>,
  ): Promise<boolean> {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { slug: templateSlug, isActive: true },
    });

    if (!template) {
      this.logger.warn(`Email template not found: ${templateSlug}`);
      return false;
    }

    let subject = template.subject;
    let body = template.bodyHtml;

    for (const [key, value] of Object.entries(variables)) {
      const placeholder = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(placeholder, value);
      body = body.replace(placeholder, value);
    }

    return this.send(to, subject, body);
  }

  async send(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn(`Mail not configured. Would send to ${to}: ${subject}`);
      return false;
    }

    try {
      await this.transporter.sendMail({
        from: `"${this.config.get('SMTP_FROM_NAME')}" <${this.config.get('SMTP_FROM_EMAIL')}>`,
        to,
        subject,
        html,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
      return false;
    }
  }
}
