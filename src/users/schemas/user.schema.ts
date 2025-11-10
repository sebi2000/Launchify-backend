import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ trim: true })
  name?: string;

  @Prop({ required: true, trim: true, lowercase: true, minlength: 3, maxlength: 40, match: /^[a-z0-9-]+$/ })
  siteName: string; // unique site slug chosen at registration
}

export const UserSchema = SchemaFactory.createForClass(User);
