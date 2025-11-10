import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateDetailsDto } from './dto/update-details.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectModel(Category.name) private catModel: Model<CategoryDocument>) {}

  async create(dto: CreateCategoryDto, userId?: string) {
    console.log("Service create called with dto:", dto, "and userId:", userId);
    if (dto.parentId) {
      const parentExists = await this.catModel.exists({ _id: dto.parentId, userId: userId ? new Types.ObjectId(userId) : undefined });
      if (!parentExists) throw new NotFoundException('Parent not found');
    }
    return this.catModel.create({ name: dto.name, parent: dto.parentId ? new Types.ObjectId(dto.parentId) : null, userId: userId ? new Types.ObjectId(userId) : undefined });
  }

  async findOne(id: string) {
    const cat = await this.catModel.findById(id).lean();
    if (!cat) throw new NotFoundException();
    return cat;
  }

  async delete(id: string) {
    const cat = await this.catModel.findById(id);
    if (!cat) throw new NotFoundException();
    // gather subtree
    const all = await this.catModel.find().select('_id parent').lean();
    const ids = new Set<string>([id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const c of all) {
        if (c.parent && ids.has(String(c.parent)) && !ids.has(String(c._id))) {
          ids.add(String(c._id));
          grew = true;
        }
      }
    }
    await this.catModel.deleteMany({ _id: { $in: [...ids] } });
    return { deleted: true, count: ids.size };
  }

  async updateDetails(id: string, dto: UpdateDetailsDto) {
    const hasChildren = await this.catModel.exists({ parent: id });
    if (hasChildren) throw new BadRequestException('Details only allowed on leaf categories');
    const updated = await this.catModel.findByIdAndUpdate(id, { ...dto }, { new: true });
    if (!updated) throw new NotFoundException();
    return updated;
  }

  async tree(userId: string) {
    console.log('Building category tree for userId:', userId);
    const all = await this.catModel.find(userId ? { userId: new Types.ObjectId(userId) } : {}).lean();
    console.log('Fetched categories:', all);
    const byId: Record<string, any> = {};
    all.forEach(c => (byId[String(c._id)] = { ...c, children: [] }));
    const roots: any[] = [];
    all.forEach(c => {
      if (c.parent) {
        const pid = String(c.parent);
        if (byId[pid]) byId[pid].children.push(byId[String(c._id)]);
      } else {
        roots.push(byId[String(c._id)]);
      }
    });
    return roots;
  }

  async listProducts(userId?: string) {
    const userFilter = userId ? { userId: new Types.ObjectId(userId) } : {};
    const parents = await this.catModel.distinct('parent', { parent: { $ne: null }, ...userFilter });
    const leaves = await this.catModel.find({ _id: { $nin: parents }, ...userFilter }).lean();
    const products = leaves.filter(l => l.sku || l.price != null || l.image || l.description || l.stock != null);
    const all = await this.catModel.find(userFilter).select('_id name parent').lean();
    const map: Record<string, any> = {};
    all.forEach(c => (map[String(c._id)] = c));
    const buildPath = (id: string): string[] => {
      const path: string[] = [];
      let cur = map[id];
      while (cur) {
        path.unshift(cur.name);
        cur = cur.parent ? map[String(cur.parent)] : null;
      }
      return path;
    };
    return products.map(p => ({
      id: p._id,
      name: p.name,
      sku: p.sku,
      price: p.price,
      stock: p.stock,
      description: p.description,
      image: p.image,
      path: buildPath(String(p._id))
    }));
  }

  async path(id: string) {
    const start = await this.catModel.findById(id).select('_id parent name').lean();
    if (!start) throw new NotFoundException();
    const path: string[] = [];
    let cur: any = start;
    while (cur) {
      path.unshift(cur.name);
      cur = cur.parent ? await this.catModel.findById(cur.parent).select('parent name').lean() : null;
    }
    return path;
  }
}
