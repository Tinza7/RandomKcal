import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { Prisma, User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto, RegisterDto } from './auth.schema.js';

const HASH_ROUNDS = 10;
// ใช้เทียบเมื่อไม่พบอีเมล เพื่อให้เวลาตอบเท่ากัน จะได้เดาไม่ได้ว่าอีเมลไหนมีบัญชี
const DUMMY_HASH = bcrypt.hashSync('no-such-user', HASH_ROUNDS);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register({ email, displayName, password }: RegisterDto) {
    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

    try {
      const user = await this.prisma.user.create({
        data: { email, displayName, passwordHash },
      });
      return this.createSession(user);
    } catch (error) {
      // P2002 = ข้อมูลซ้ำกับ @unique (ในที่นี้คืออีเมล)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('อีเมลนี้ถูกใช้สมัครแล้ว');
      }
      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const isMatch = await bcrypt.compare(
      password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !isMatch) {
      throw new UnauthorizedException('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }
    return this.createSession(user);
  }

  private async createSession({ id, email, displayName, role }: User) {
    return {
      accessToken: await this.jwtService.signAsync({ sub: id }),
      user: { id, email, displayName, role },
    };
  }
}
