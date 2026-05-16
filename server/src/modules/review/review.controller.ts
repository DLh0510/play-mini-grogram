import { Controller, Get, Post, Delete, Param, Body, Query } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';

@Controller('reviews')
export class ReviewController {
  constructor(private reviewService: ReviewService) {}

  /**
   * 提交评价
   */
  @Post()
  async create(
    @CurrentUser('id') userId: number,
    @Body() data: {
      orderId: number;
      targetId: number;
      rating: number;
      tags?: string[];
      content?: string;
      isAnonymous?: number;
    },
  ) {
    return this.reviewService.create(userId, data);
  }

  /**
   * 获取所有评价（管理员）
   */
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Get()
  async findAll(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.reviewService.findAll(page, size);
  }

  /**
   * 删除评价（管理员）
   */
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Delete(':id')
  async delete(@Param('id') id: number) {
    return this.reviewService.delete(id);
  }

  /**
   * 获取打手评价列表
   */
  @Public()
  @Get('player/:playerId')
  async getPlayerReviews(
    @Param('playerId') playerId: number,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.reviewService.getPlayerReviews(playerId, page, size);
  }
}
