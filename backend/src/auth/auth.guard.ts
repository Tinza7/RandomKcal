import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthUser, IS_ADMIN_ONLY, IS_PUBLIC } from './auth.decorators.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC,
      targets,
    );
    const isAdminOnly = this.reflector.getAllAndOverride<boolean>(
      IS_ADMIN_ONLY,
      targets,
    );

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException('กรุณาเข้าสู่ระบบก่อน');
    }

    request.user = await this.findUser(token);

    if (isAdminOnly && request.user.role !== 'ADMIN') {
      throw new ForbiddenException('เฉพาะผู้ดูแลระบบเท่านั้น');
    }
    return true;
  }

  private async findUser(token: string): Promise<AuthUser> {
    const payload = await this.jwtService
      .verifyAsync<{ sub: string }>(token)
      .catch(() => null);

    // อ่านจาก Database ทุกครั้ง เพื่อให้การลบบัญชีหรือเปลี่ยน role มีผลทันที
    const user =
      payload &&
      (await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, displayName: true, role: true },
      }));

    if (!user) {
      throw new UnauthorizedException('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
    }
    return user;
  }
}
