import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async register(dto: RegisterDto) {
    const existsEmail = await this.userModel.findOne({ email: dto.email });
    if (existsEmail) throw new ConflictException('Email already registered');
    const existsSite = await this.userModel.findOne({ siteName: dto.siteName.toLowerCase().trim() });
    if (existsSite) throw new ConflictException('Site name already taken');
    const hash = await bcrypt.hash(dto.password, 12);
    const user = await this.userModel.create({ email: dto.email, passwordHash: hash, name: dto.name, siteName: dto.siteName.toLowerCase().trim() });
    return { id: user._id, email: user.email, siteName: user.siteName };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const token = jwt.sign({ sub: user._id.toString(), email: user.email, siteName: user.siteName }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
    return { token, siteName: user.siteName };
  }

  verifyToken(token: string) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'dev_secret') as { sub: string; email: string; siteName: string; iat: number; exp: number };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
