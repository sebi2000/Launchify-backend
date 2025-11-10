import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { CategoriesService } from '../categories/categories.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Request } from 'express';

@Controller('products')
export class ProductsController {
  constructor(private categories: CategoriesService) {}

  // Authenticated product listing (owner scope)
  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Req() req: Request & { userId?: string }) {
    return this.categories.listProducts(req.userId);
  }
}
