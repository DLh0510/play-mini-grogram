import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('wallet')
export class WalletController {
  constructor(private walletService: WalletService) {}

  /**
   * 获取钱包信息
   */
  @Get()
  async getWallet(@CurrentUser('id') userId: number) {
    return this.walletService.getWallet(userId);
  }

  /**
   * 申请提现
   */
  @Post('withdraw')
  async withdraw(
    @CurrentUser('id') userId: number,
    @Body('amount') amount: number,
  ) {
    return this.walletService.withdraw(userId, amount);
  }

  /**
   * 提现记录
   */
  @Get('withdraw-records')
  async getWithdrawRecords(
    @CurrentUser('id') userId: number,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.walletService.getWithdrawRecords(userId, page, size);
  }
}
