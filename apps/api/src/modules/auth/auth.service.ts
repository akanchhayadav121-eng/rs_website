import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { RbacService } from '../rbac/rbac.service';
import type { LoginDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto } from '@rs-digital/shared';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private mail: MailService,
    private rbac: RbacService,
  ) {}

  async login(dto: LoginDto, userAgent?: string, ipAddress?: string) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, deletedAt: null, status: 'ACTIVE' },
    });

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
    }

    const roles = await this.rbac.getUserRoles(user.id);
    const tokens = await this.issueTokens(user, roles, userAgent, ipAddress);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      user: await this.buildAuthUser(user.id),
      ...tokens,
    };
  }

  async refresh(refreshToken: string, userAgent?: string, ipAddress?: string) {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });

    if (!stored) {
      throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Invalid refresh token' });
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const roles = await this.rbac.getUserRoles(stored.userId);
    return this.issueTokens(stored.user, roles, userAgent, ipAddress);
  }

  async logout(refreshToken: string) {
    if (!refreshToken) return { success: true };
    const tokenHash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, deletedAt: null },
    });

    if (user) {
      const token = randomBytes(32).toString('hex');
      const tokenHash = this.hashToken(token);
      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 3600000),
        },
      });

      const resetUrl = `${this.config.get('APP_URL')}/reset-password?token=${token}`;
      await this.mail.sendFromTemplate('password-reset', user.email, {
        name: `${user.firstName} ${user.lastName}`,
        resetUrl,
      });
    }

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const resetToken = await this.prisma.passwordResetToken.findFirst({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    });

    if (!resetToken) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Invalid or expired reset token' });
    }

    const passwordHash = await bcrypt.hash(dto.password, this.config.get<number>('BCRYPT_ROUNDS', 12));

    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: resetToken.userId }, data: { passwordHash } }),
      this.prisma.passwordResetToken.update({ where: { id: resetToken.id }, data: { usedAt: new Date() } }),
      this.prisma.refreshToken.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { message: 'Password reset successfully' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, this.config.get<number>('BCRYPT_ROUNDS', 12));
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    return { message: 'Password changed successfully' };
  }

  async getMe(userId: string) {
    return this.buildAuthUser(userId);
  }

  private async buildAuthUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        instituteId: true,
        branchId: true,
        status: true,
      },
    });

    if (!user) throw new UnauthorizedException();

    const roles = await this.rbac.getUserRoles(userId);
    const permissions = await this.rbac.getUserPermissions(userId);

    return { ...user, roles, permissions };
  }

  private async issueTokens(
    user: { id: string; email: string; instituteId: string; branchId: string | null },
    roles: string[],
    userAgent?: string,
    ipAddress?: string,
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      instituteId: user.instituteId,
      branchId: user.branchId,
      roles,
    };

    const accessToken = this.jwt.sign(payload, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get('JWT_ACCESS_EXPIRY', '15m'),
    });

    const refreshToken = randomBytes(40).toString('hex');
    const refreshExpiry = this.config.get('JWT_REFRESH_EXPIRY', '7d');
    const expiresMs = refreshExpiry.endsWith('d')
      ? parseInt(refreshExpiry) * 86400000
      : 604800000;

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + expiresMs),
        userAgent,
        ipAddress,
      },
    });

    return { accessToken, refreshToken };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
