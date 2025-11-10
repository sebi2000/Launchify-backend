import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Homepage, HomepageSchema } from './schemas/homepage.schema';
import { HomepageService } from './homepage.service';
import { HomepageController } from './homepage.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: Homepage.name, schema: HomepageSchema }]), AuthModule],
  controllers: [HomepageController],
  providers: [HomepageService],
  exports: [HomepageService]
})
export class HomepageModule {}
