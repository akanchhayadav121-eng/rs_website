import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface WhatsAppMessage {
  to: string;
  templateSlug: string;
  variables: Record<string, string>;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(private prisma: PrismaService) {}

  async send(message: WhatsAppMessage): Promise<boolean> {
    const config = await this.prisma.whatsAppConfig.findFirst();

    if (!config?.isEnabled) {
      this.logger.warn('WhatsApp not enabled. Message skipped.');
      return false;
    }

    const templates = (config.templates as Record<string, string>) || {};
    const template = templates[message.templateSlug];

    if (!template) {
      this.logger.warn(`WhatsApp template not found: ${message.templateSlug}`);
      return false;
    }

    let body = template;
    for (const [key, value] of Object.entries(message.variables)) {
      body = body.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }

    return this.dispatch(config.provider, config.apiUrl, config.apiKey, config.phoneNumberId, message.to, body);
  }

  private async dispatch(
    provider: string,
    apiUrl: string | null,
    apiKey: string | null,
    phoneNumberId: string | null,
    to: string,
    body: string,
  ): Promise<boolean> {
    if (!apiUrl || !apiKey) {
      this.logger.warn(`WhatsApp provider ${provider} not fully configured`);
      return false;
    }

    try {
      const payload = this.buildPayload(provider, phoneNumberId, to, body);
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        this.logger.error(`WhatsApp API error: ${response.status}`);
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error('WhatsApp dispatch failed', error);
      return false;
    }
  }

  private buildPayload(
    provider: string,
    phoneNumberId: string | null,
    to: string,
    body: string,
  ): Record<string, unknown> {
    switch (provider) {
      case 'meta':
        return {
          messaging_product: 'whatsapp',
          to: to.replace(/\D/g, ''),
          type: 'text',
          text: { body },
        };
      case 'twilio':
        return { To: `whatsapp:${to}`, From: phoneNumberId, Body: body };
      default:
        return { to, message: body, phoneNumberId };
    }
  }
}
