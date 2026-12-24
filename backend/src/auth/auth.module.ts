import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret || secret.length < 32) {
          throw new Error(
            'ต้องตั้ง JWT_SECRET ใน .env ยาวอย่างน้อย 32 ตัวอักษร',
          );
        }
        return { secret, signOptions: { expiresIn: '7d' } };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    // APP_GUARD = ใช้ guard นี้กับทุก route ของทั้งแอป
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}
