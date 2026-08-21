import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { CreateStudentDto, UpdateStudentDto, OnlineAdmissionDto, PaginationDto } from '@rs-digital/shared';
import type { JwtPayload } from '../../common/decorators/user.decorator';

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  private generateAdmissionNo(_instituteId: string) {
    const year = new Date().getFullYear();
    const suffix = randomBytes(3).toString('hex').toUpperCase();
    return `ADM-${year}-${suffix}`;
  }

  private generateVerifyCode() {
    return randomBytes(8).toString('hex').toUpperCase();
  }

  private toJsonInput(value: Record<string, unknown> | undefined): Prisma.InputJsonValue | undefined {
    return value as Prisma.InputJsonValue | undefined;
  }

  async list(query: PaginationDto, actor: JwtPayload) {
    const { page, limit, search, sortBy, sortOrder } = query;
    const where = {
      instituteId: actor.instituteId,
      deletedAt: null,
      ...(search && {
        OR: [
          { firstName: { contains: search } },
          { lastName: { contains: search } },
          { admissionNo: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        include: {
          course: { select: { id: true, name: true, slug: true } },
          branch: { select: { id: true, name: true, code: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy || 'createdAt']: sortOrder },
      }),
      this.prisma.student.count({ where }),
    ]);

    return {
      data: items,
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
    const student = await this.prisma.student.findFirst({
      where: { id, instituteId: actor.instituteId, deletedAt: null },
      include: {
        course: { select: { id: true, name: true, slug: true } },
        branch: { select: { id: true, name: true, code: true } },
      },
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async create(body: CreateStudentDto, actor: JwtPayload) {
    const student = await this.prisma.student.create({
      data: {
        instituteId: actor.instituteId,
        branchId: body.branchId || actor.branchId || undefined,
        admissionNo: this.generateAdmissionNo(actor.instituteId),
        verifyCode: this.generateVerifyCode(),
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || undefined,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        gender: body.gender,
        address: this.toJsonInput(body.address),
        guardianName: body.guardianName,
        guardianPhone: body.guardianPhone,
        courseId: body.courseId,
        batchName: body.batchName,
        rollNo: body.rollNo,
        status: body.status || 'ACTIVE',
        createdBy: actor.sub,
      },
      include: {
        course: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
      },
    });

    await this.audit.log(actor.sub, 'CREATE', 'Student', student.id, null, student);
    return student;
  }

  async update(id: string, body: UpdateStudentDto, actor: JwtPayload) {
    const existing = await this.getById(id, actor);
    const student = await this.prisma.student.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || undefined,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        gender: body.gender,
        address: this.toJsonInput(body.address),
        guardianName: body.guardianName,
        guardianPhone: body.guardianPhone,
        branchId: body.branchId,
        courseId: body.courseId,
        batchName: body.batchName,
        rollNo: body.rollNo,
        status: body.status,
      },
      include: {
        course: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
      },
    });

    await this.audit.log(actor.sub, 'UPDATE', 'Student', id, existing, student);
    return student;
  }

  async remove(id: string, actor: JwtPayload) {
    const existing = await this.getById(id, actor);
    await this.prisma.student.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });
    await this.audit.log(actor.sub, 'DELETE', 'Student', id, existing, null);
    return { message: 'Student deactivated' };
  }

  async verifyPublic(code: string) {
    const student = await this.prisma.student.findFirst({
      where: { verifyCode: code.toUpperCase(), deletedAt: null, verified: true, status: 'ACTIVE' },
      include: {
        course: { select: { name: true } },
        branch: { select: { name: true } },
        institute: { select: { name: true } },
      },
    });
    if (!student) throw new NotFoundException('Student verification failed');
    return {
      admissionNo: student.admissionNo,
      name: `${student.firstName} ${student.lastName}`,
      course: student.course?.name || null,
      branch: student.branch?.name || null,
      institute: student.institute.name,
      status: student.status,
      batchName: student.batchName,
    };
  }

  async submitAdmission(body: OnlineAdmissionDto) {
    return this.prisma.onlineAdmission.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        gender: body.gender,
        address: this.toJsonInput(body.address),
        guardianName: body.guardianName,
        guardianPhone: body.guardianPhone,
        courseId: body.courseId,
        preferredBatch: body.preferredBatch,
      },
    });
  }

  async listAdmissions(_actor: JwtPayload) {
    return this.prisma.onlineAdmission.findMany({
      where: { status: 'PENDING' },
      include: { course: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async approveAdmission(id: string, actor: JwtPayload) {
    const admission = await this.prisma.onlineAdmission.findUnique({ where: { id } });
    if (!admission) throw new NotFoundException('Admission not found');

    const student = await this.create(
      {
        firstName: admission.firstName,
        lastName: admission.lastName,
        email: admission.email,
        phone: admission.phone,
        dateOfBirth: admission.dateOfBirth?.toISOString(),
        gender: admission.gender as 'MALE' | 'FEMALE' | 'OTHER' | undefined,
        address: admission.address as Record<string, unknown> | undefined,
        guardianName: admission.guardianName || undefined,
        guardianPhone: admission.guardianPhone || undefined,
        courseId: admission.courseId || undefined,
        batchName: admission.preferredBatch || undefined,
      },
      actor,
    );

    await this.prisma.onlineAdmission.update({
      where: { id },
      data: { status: 'APPROVED', notes: `Approved as ${student.admissionNo}` },
    });

    return student;
  }
}
