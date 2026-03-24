import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('邮箱或密码不正确');
    const valid = await bcrypt.compare(password, user.passwordHash ?? '');
    if (!valid) throw new UnauthorizedException('邮箱或密码不正确');
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: this.jwtService.sign(payload), user };
  }

  async register(email: string, password: string, name: string) {
    const hash = await bcrypt.hash(password, 12);
    const user = await this.usersService.create({ email, name, passwordHash: hash });
    return this.login(user);
  }
}