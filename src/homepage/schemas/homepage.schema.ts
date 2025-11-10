import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type HomepageDocument = HydratedDocument<Homepage>;

@Schema({ timestamps: true })
export class Homepage {
  @Prop({ type: 'ObjectId', ref: 'User', index: true })
  userId?: any; // owner user id

  @Prop({ trim: true, maxlength: 120 })
  title?: string;

  @Prop({ trim: true, maxlength: 240 })
  subtitle?: string;

  @Prop({ trim: true })
  logoUrl?: string; // store URL or base64 (small)

  @Prop({ type: [String], default: [] })
  heroImages: string[]; // array of image URLs/base64

  @Prop({ type: [{ heading: String, text: String, image: String }], default: [] })
  sections: { heading?: string; text?: string; image?: string }[];

  @Prop({ trim: true })
  footerText?: string;
}

export const HomepageSchema = SchemaFactory.createForClass(Homepage);
