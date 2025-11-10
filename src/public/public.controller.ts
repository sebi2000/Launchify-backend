import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { Category } from '../categories/schemas/category.schema';
import { Homepage } from '../homepage/schemas/homepage.schema';

@Controller('public/:siteName')
export class PublicController {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Category.name) private catModel: Model<Category>,
    @InjectModel(Homepage.name) private homeModel: Model<Homepage>,
  ) {}

  private async getUser(siteName: string): Promise<User & { _id: Types.ObjectId }> {
    const user = await this.userModel.findOne({ siteName: siteName.toLowerCase().trim() }).lean<User & { _id: Types.ObjectId }>();
    if (!user) throw new NotFoundException('Site not found');
    return user;
  }

  @Get('homepage')
  async homepage(@Param('siteName') siteName: string) {
    const user = await this.getUser(siteName);
    const hp = await this.homeModel.findOne({ userId: user._id }).lean();
    if (!hp) throw new NotFoundException('Homepage not found');
    return hp;
  }

  @Get('products')
  async products(@Param('siteName') siteName: string) {
    const user = await this.getUser(siteName);
    const all = await this.catModel.find({ userId: user._id }).lean();
    const parentIds = new Set<string>(await this.catModel.distinct('parent', { userId: user._id, parent: { $ne: null } }).then(arr => arr.map(String)));
    const leaves = all.filter(c => !parentIds.has(String(c._id)));
    const productLeaves = leaves.filter(l => l.sku || l.price != null || l.image || l.description || l.stock != null);
    const map: Record<string, any> = {};
    all.forEach(c => { map[String(c._id)] = c; });
    const buildPath = (id: string): string[] => {
      const path: string[] = [];
      let cur = map[id];
      while (cur) {
        path.unshift(cur.name);
        cur = cur.parent ? map[String(cur.parent)] : null;
      }
      return path;
    };
    return productLeaves.map(p => ({
      id: p._id,
      name: p.name,
      sku: p.sku,
      price: p.price,
      stock: p.stock,
      description: p.description,
      image: p.image,
      path: buildPath(String(p._id)),
      // updatedAt intentionally omitted for public response (timestamps not typed on lean doc)
    }));
  }
}
