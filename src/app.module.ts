import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { HomepageModule } from './homepage/homepage.module';
import { AuthModule } from './auth/auth.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb+srv://stoicescusebastian21:MYDXJnRrAGSzuUPI@cluster0.rmsqz.mongodb.net/?appName=Cluster0', { dbName: process.env.DB_NAME || 'shop' }),
    CategoriesModule,
    ProductsModule,
    HomepageModule,
    AuthModule,
    PublicModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
