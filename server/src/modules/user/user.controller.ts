import { Controller, Get, Put, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from './user.entity';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  /**
   * 获取当前用户信息
   */
  @Get('profile')
  async getProfile(@CurrentUser('id') userId: number) {
    return this.userService.findById(userId);
  }

  /**
   * 更新用户信息
   */
  @Put('profile')
  async updateProfile(
    @CurrentUser('id') userId: number,
    @Body() data: Partial<User>,
  ) {
    return this.userService.updateProfile(userId, data);
  }
}
