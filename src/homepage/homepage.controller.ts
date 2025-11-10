import { Controller, Get, Put, Body, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import { HomepageService } from './homepage.service';
import { UpdateHomepageDto } from './dto/update-homepage.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('homepage')
export class HomepageController {
  constructor(private service: HomepageService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  get(@Req() req: Request & { userId?: string }) {
    return this.service.get(req.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Put()
  update(@Body() dto: UpdateHomepageDto, @Req() req: Request & { userId?: string }) {
    return this.service.update(dto, req.userId);
  }
}

// fallback helper if any unguarded access later
function extractUserId(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth) return undefined;
  const [, token] = auth.split(' ');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret') as any;
    return decoded.sub;
  } catch {
    return undefined;
  }
}
