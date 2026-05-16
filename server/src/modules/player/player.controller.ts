import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { PlayerService } from './player.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';
import { PlayerProfile } from './player-profile.entity';

@Controller('players')
export class PlayerController {
  constructor(private playerService: PlayerService) {}

  /**
   * 打手列表（老板视角）
   */
  @Public()
  @Get()
  async findAll(
    @Query('gameId') gameId?: number,
    @Query('levelId') levelId?: number,
    @Query('gender') gender?: number,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('sortBy') sortBy?: string,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.playerService.findAll({
      gameId, levelId, gender, minPrice, maxPrice, sortBy, page, size,
    });
  }

  /**
   * 打手详情
   */
  @Public()
  @Get(':id')
  async findById(@Param('id') id: number) {
    return this.playerService.findDetail(id);
  }

  /**
   * 申请成为打手
   */
  @Post('apply')
  async apply(
    @CurrentUser('id') userId: number,
    @Body() data: Partial<PlayerProfile>,
  ) {
    return this.playerService.apply(userId, data);
  }

  /**
   * 更新打手资料
   */
  @Put(':id')
  async updateProfile(
    @Param('id') id: number,
    @Body() data: Partial<PlayerProfile>,
  ) {
    return this.playerService.updateProfile(id, data);
  }

  /**
   * 切换在线状态
   */
  @Put(':id/online-status')
  async toggleOnline(@Param('id') id: number) {
    return this.playerService.toggleOnline(id);
  }

  /**
   * 审核打手（管理员）
   */
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Post(':id/approve')
  async approve(
    @Param('id') id: number,
    @Body('approved') approved: boolean,
  ) {
    return this.playerService.approve(id, approved);
  }
}
