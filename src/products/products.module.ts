import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { CategoriesModule } from '../categories/categories.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [CategoriesModule, AuthModule],
  controllers: [ProductsController]
})
export class ProductsModule {}
