import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

/**
 * Single hardcoded admin account — this is a stub to demonstrate the
 * guard/strategy pattern, not a real auth system. A real implementation
 * would hash-compare against a users table and issue refresh tokens.
 */
const ADMIN_CREDENTIALS = { username: 'admin', password: 'admin123' };

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  login(dto: LoginDto): { accessToken: string } {
    const isValid =
      dto.username === ADMIN_CREDENTIALS.username && dto.password === ADMIN_CREDENTIALS.password;

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.jwtService.sign({ sub: dto.username, role: 'admin' });
    return { accessToken };
  }
}
