import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  /**
   * 微信登录（MVP 阶段先用 mock，后续接入真实微信登录）
   */
  async wxLogin(code: string) {
    // TODO: 用 code 换 openid + session_key
    // MVP 阶段：code 直接当作 openid 使用
    const openid = code;

    let user = await this.userRepository.findOne({ where: { openid } });

    if (!user) {
      user = this.userRepository.create({
        openid,
        nickname: `用户${openid.slice(-6)}`,
        role: 1, // 默认老板
      });
      user = await this.userRepository.save(user);
    }

    if (user.status === 0) {
      throw new UnauthorizedException('账号已被禁用');
    }

    if (user.status === 2) {
      throw new UnauthorizedException('账号已被封禁');
    }

    const token = this.generateToken(user);
    return { token, user };
  }

  /**
   * 手机号登录（管理后台用）
   */
  async phoneLogin(phone: string, password: string) {
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    if (user.role < 3) {
      throw new UnauthorizedException('无管理员权限');
    }

    // MVP 阶段：密码统一为 123456，后续改为 bcrypt
    if (password !== '123456') {
      throw new UnauthorizedException('密码错误');
    }

    const token = this.generateToken(user);
    return { token, user };
  }

  /**
   * 生成 JWT token
   */
  generateToken(user: User) {
    const payload = {
      sub: user.id,
      role: user.role,
      nickname: user.nickname,
    };
    return this.jwtService.sign(payload);
  }

  /**
   * 根据 ID 获取用户
   */
  async getUserById(id: number) {
    return this.userRepository.findOne({ where: { id } });
  }
}
