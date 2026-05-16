import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { BannerService } from './banner.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';

@Controller('banners')
export class BannerController {
  constructor(private bannerService: BannerService) {}

  /**
   * 获取上线的banner（小程序端用）
   */
  @Public()
  @Get()
  async findActive() {
    return this.bannerService.findActive();
  }

  /**
   * 获取banner列表（管理端用）
   */
  @Get('admin')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async findAll(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.bannerService.findAll(page, size);
  }

  /**
   * 获取单个banner
   */
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async findOne(@Param('id') id: number) {
    return this.bannerService.findOne(id);
  }

  /**
   * 创建banner
   */
  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async create(@Body() data: any) {
    return this.bannerService.create(data);
  }

  /**
   * 更新banner
   */
  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async update(@Param('id') id: number, @Body() data: any) {
    return this.bannerService.update(id, data);
  }

  /**
   * 删除banner
   */
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async delete(@Param('id') id: number) {
    return this.bannerService.delete(id);
  }
}
