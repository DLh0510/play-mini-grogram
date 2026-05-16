import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('admin')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  /**
   * 经营大盘
   */
  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboard();
  }

  /**
   * 操作日志
   */
  @Get('logs')
  async getLogs(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.adminService.getLogs(page, size);
  }

  /**
   * 待审核打手列表
   */
  @Get('players/pending')
  async getPendingPlayers(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.adminService.getPendingPlayers(page, size);
  }

  /**
   * 审核打手
   */
  @Post('players/:id/approve')
  async approvePlayer(
    @Param('id') id: number,
    @Body() body: { approved: boolean; reason?: string },
    @CurrentUser() admin: any,
  ) {
    return this.adminService.approvePlayer(id, body.approved, body.reason || '', admin.id);
  }

  /**
   * 订单列表
   */
  @Get('orders')
  async getOrders(
    @Query('page') page?: number,
    @Query('size') size?: number,
    @Query('status') status?: number,
  ) {
    return this.adminService.getOrders(page, size, status);
  }

  /**
   * 纠纷列表
   */
  @Get('disputes')
  async getDisputes(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.adminService.getDisputes(page, size);
  }

  /**
   * 处理纠纷
   */
  @Post('disputes/:id/resolve')
  async resolveDispute(
    @Param('id') id: number,
    @Body() body: { result: string; reason?: string },
    @CurrentUser() admin: any,
  ) {
    return this.adminService.resolveDispute(id, body.result, body.reason || '', admin.id);
  }

  /**
   * 提现列表
   */
  @Get('withdrawals')
  async getWithdrawals(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.adminService.getWithdrawals(page, size);
  }

  /**
   * 审核提现
   */
  @Post('withdrawals/:id/approve')
  async approveWithdrawal(
    @Param('id') id: number,
    @Body() body: { approved: boolean; reason?: string },
    @CurrentUser() admin: any,
  ) {
    return this.adminService.approveWithdrawal(id, body.approved, body.reason || '', admin.id);
  }

  /**
   * 用户列表
   */
  @Get('users')
  async getUsers(
    @Query('page') page?: number,
    @Query('size') size?: number,
    @Query('keyword') keyword?: string,
  ) {
    return this.adminService.getUsers(page, size, keyword);
  }

  /**
   * 封禁/解封用户
   */
  @Post('users/:id/ban')
  async banUser(
    @Param('id') id: number,
    @Body() body: { banned: boolean; reason?: string },
    @CurrentUser() admin: any,
  ) {
    return this.adminService.banUser(id, body.banned, body.reason || '', admin.id);
  }

  /**
   * 创建等级
   */
  @Post('levels')
  async createLevel(@Body() data: any) {
    return this.adminService.createLevel(data);
  }

  /**
   * 更新等级
   */
  @Put('levels/:id')
  async updateLevel(@Param('id') id: number, @Body() data: any) {
    return this.adminService.updateLevel(id, data);
  }

  /**
   * 打手列表
   */
  @Get('players')
  async getPlayers(
    @Query('page') page?: number,
    @Query('size') size?: number,
    @Query('status') status?: number,
    @Query('gameId') gameId?: number,
  ) {
    return this.adminService.getPlayers(page, size, status, gameId);
  }

  /**
   * 创建打手
   */
  @Post('players')
  async createPlayer(@Body() data: any, @CurrentUser() admin: any) {
    return this.adminService.createPlayer(data, admin.id);
  }

  /**
   * 更新打手
   */
  @Put('players/:id')
  async updatePlayer(@Param('id') id: number, @Body() data: any, @CurrentUser() admin: any) {
    return this.adminService.updatePlayer(id, data, admin.id);
  }

  /**
   * 删除打手
   */
  @Delete('players/:id')
  async deletePlayer(@Param('id') id: number, @CurrentUser() admin: any) {
    return this.adminService.deletePlayer(id, admin.id);
  }
}
