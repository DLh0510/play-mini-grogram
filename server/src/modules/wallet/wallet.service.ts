import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from './wallet.entity';
import { WithdrawRecord } from './withdraw-record.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WithdrawRecord)
    private withdrawRepository: Repository<WithdrawRecord>,
  ) {}

  /**
   * 获取钱包
   */
  async getWallet(userId: number) {
    let wallet = await this.walletRepository.findOne({ where: { userId } });
    if (!wallet) {
      wallet = this.walletRepository.create({ userId });
      wallet = await this.walletRepository.save(wallet);
    }
    return wallet;
  }

  /**
   * 增加余额（订单结算）
   */
  async addBalance(userId: number, amount: number) {
    const wallet = await this.getWallet(userId);
    wallet.balance = Number(wallet.balance) + Number(amount);
    wallet.totalIncome = Number(wallet.totalIncome) + Number(amount);
    wallet.frozen = Math.max(0, Number(wallet.frozen) - Number(amount));
    return this.walletRepository.save(wallet);
  }

  /**
   * 冻结金额（订单创建时）
   */
  async freezeAmount(userId: number, amount: number) {
    const wallet = await this.getWallet(userId);
    wallet.frozen = Number(wallet.frozen) + Number(amount);
    return this.walletRepository.save(wallet);
  }

  /**
   * 申请提现
   */
  async withdraw(userId: number, amount: number) {
    const wallet = await this.getWallet(userId);

    if (amount < 100) {
      throw new BadRequestException('最低提现金额 100 元');
    }
    if (wallet.balance < amount) {
      throw new BadRequestException('余额不足');
    }

    // 扣除余额
    wallet.balance = Number(wallet.balance) - Number(amount);
    wallet.totalWithdraw = Number(wallet.totalWithdraw) + Number(amount);
    await this.walletRepository.save(wallet);

    // 创建提现记录
    const fee = amount * 0.06; // 6% 税费
    const actualAmount = amount - fee;

    const record = this.withdrawRepository.create({
      userId,
      amount,
      fee,
      actualAmount,
      status: 0, // 待审核
    });
    return this.withdrawRepository.save(record);
  }

  /**
   * 获取提现记录
   */
  async getWithdrawRecords(userId: number, page = 1, size = 20) {
    const [items, total] = await this.withdrawRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 审核提现（管理员）
   */
  async reviewWithdraw(id: number, approved: boolean, adminId: number, reason?: string) {
    const record = await this.withdrawRepository.findOne({ where: { id } });
    if (!record) throw new BadRequestException('提现记录不存在');

    record.reviewedBy = adminId;
    record.reviewedAt = new Date();

    if (approved) {
      record.status = 1;
    } else {
      record.status = 4;
      record.rejectReason = reason || '';
      // 退回余额
      const wallet = await this.getWallet(record.userId);
      wallet.balance = Number(wallet.balance) + Number(record.amount);
      wallet.totalWithdraw = Number(wallet.totalWithdraw) - Number(record.amount);
      await this.walletRepository.save(wallet);
    }

    return this.withdrawRepository.save(record);
  }
}
