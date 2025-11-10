import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true, trim: true, maxlength: 160 })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', default: null, index: true })
  parent?: Types.ObjectId | null;

  @Prop() sku?: string;
  @Prop() price?: number;
  @Prop() stock?: number;
  @Prop() description?: string;
  @Prop() image?: string; // accept base64/data URL for now
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId?: Types.ObjectId; // owner
}

export const CategorySchema = SchemaFactory.createForClass(Category);
