import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * 微信登录
   */
  @Public()
  @Post('wx-login')
  async wxLogin(@Body('code') code: string) {
    return this.authService.wxLogin(code);
  }

  /**
   * 手机号登录（管理后台）
   */
  @Public()
  @Post('phone-login')
  async phoneLogin(@Body() body: { phone: string; password: string }) {
    return this.authService.phoneLogin(body.phone, body.password);
  }
}
