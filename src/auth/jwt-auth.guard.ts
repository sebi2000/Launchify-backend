import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req: Request & { userId?: string; user?: any; siteName?: string } = context.switchToHttp().getRequest();
    const authHeader = req.headers.authorization;
    console.log('Authorization Header:', authHeader);
    if (!authHeader) throw new UnauthorizedException('Missing Authorization header');
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') throw new UnauthorizedException('Malformed Authorization header');
    const token = parts[1];
    const payload = this.auth.verifyToken(token); // throws if invalid
    req.userId = payload.sub;
    req.user = payload;
    req.siteName = payload.siteName;
    return true;
  }
}
