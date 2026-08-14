import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { AuthRepository } from './auth.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const {
      name,
      email,
      password,
    } = registerDto;

    // Check if user already exists
    const existingUser =
      await this.authRepository.findUserByEmail(email);

    if (existingUser) {
      throw new ConflictException(
        'User with this email already exists',
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      10,
    );

    // Create user
    const user =
      await this.authRepository.createUser({
        name,
        email,
        password: hashedPassword,
      });

    // Never return password
    return {
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const {
      email,
      password,
    } = loginDto;

    // Find user
    const user =
      await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // Compare entered password with hashed password
    const passwordMatches =
      await bcrypt.compare(
        password,
        user.password,
      );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // JWT payload
    const payload = {
      sub: user.id,
      email: user.email,
    };

    // Generate JWT
    const accessToken =
      await this.jwtService.signAsync(payload);

    return {
      message: 'Login successful',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}