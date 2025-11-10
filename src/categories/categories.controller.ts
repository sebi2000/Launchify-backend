import { Controller, Post, Body, Get, Param, Patch, Delete, Req, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateDetailsDto } from './dto/update-details.dto';
import type { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('categories')
export class CategoriesController {
  constructor(private service: CategoriesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateCategoryDto, @Req() req: Request & { userId: string }) {
    return this.service.create(dto, req.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('tree')
  tree(@Req() req: Request & { userId: string }) {
    return this.service.tree(req.userId);
  }

  // Keep public access or protect depending on requirements
  @Get(':id')
  one(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/path')
  path(@Param('id') id: string) {
    return this.service.path(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/details')
  details(@Param('id') id: string, @Body() dto: UpdateDetailsDto, @Req() req: Request & { userId?: string }) {
    // optional ownership check could be added here
    return this.service.updateDetails(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: Request & { userId?: string }) {
    try {
      return this.service.delete(id);
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  }
}

// legacy extract kept if any public endpoints need soft parsing (not used now for guarded endpoints)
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
