import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { JwtStrategy } from './strategies/jwt.strategy';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,

   JwtModule.register({
  secret: process.env.JWT_SECRET,

  signOptions: {
    expiresIn: 604800,
  },
}),
  ],

  controllers: [
    AuthController,
  ],

  providers: [
    AuthService,
    AuthRepository,
    JwtStrategy,
  ],

  exports: [
    AuthService,
  ],
})
export class AuthModule {}