import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Homepage, HomepageDocument } from './schemas/homepage.schema';
import { UpdateHomepageDto } from './dto/update-homepage.dto';

@Injectable()
export class HomepageService {
  constructor(@InjectModel(Homepage.name) private model: Model<HomepageDocument>) {}

  async get(userId?: string): Promise<Homepage> {
    if (!userId) throw new Error('User required');
    let doc = await this.model.findOne({ userId }).lean();
    if (!doc) {
      await this.model.create({ userId, title: 'Welcome', heroImages: [], sections: [] });
      doc = await this.model.findOne({ userId }).lean();
    }
    return doc as Homepage;
  }

  async update(dto: UpdateHomepageDto, userId?: string) {
    if (!userId) throw new Error('User required');
    const doc = await this.model.findOneAndUpdate({ userId }, { $set: dto }, { new: true, upsert: true });
    return doc;
  }
}
