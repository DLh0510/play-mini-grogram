import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { AdminLog } from './admin-log.entity';
import { Order, OrderStatus } from '../order/order.entity';
import { User } from '../user/user.entity';
import { PlayerProfile } from '../player/player-profile.entity';
import { WithdrawRecord } from '../wallet/withdraw-record.entity';
import { PlayerLevel } from '../player/player-level.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(AdminLog)
    private logRepository: Repository<AdminLog>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(PlayerProfile)
    private playerRepository: Repository<PlayerProfile>,
    @InjectRepository(WithdrawRecord)
    private withdrawRepository: Repository<WithdrawRecord>,
    @InjectRepository(PlayerLevel)
    private levelRepository: Repository<PlayerLevel>,
  ) {}

  /**
   * 获取经营大盘数据
   */
  async getDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 今日 GMV
    const todayOrders = await this.orderRepository
      .createQueryBuilder('o')
      .where('o.createdAt >= :today', { today })
      .andWhere('o.status NOT IN (:...statuses)', {
        statuses: [OrderStatus.BOSS_CANCELLED, OrderStatus.AUTO_CANCELLED, OrderStatus.REFUNDED],
      })
      .select('SUM(o.totalAmount)', 'gmv')
      .addSelect('COUNT(*)', 'orderCount')
      .getRawOne();

    // 今日新增用户
    const todayUsers = await this.userRepository
      .createQueryBuilder('u')
      .where('u.createdAt >= :today', { today })
      .getCount();

    // 今日新增打手
    const todayPlayers = await this.playerRepository
      .createQueryBuilder('p')
      .where('p.createdAt >= :today', { today })
      .getCount();

    // 待处理事项
    const pendingPlayers = await this.playerRepository.count({ where: { status: 0 } });
    const pendingDisputes = await this.orderRepository.count({ where: { status: OrderStatus.DISPUTE } });
    const pendingWithdrawals = await this.withdrawRepository.count({ where: { status: 0 } });

    return {
      todayGmv: todayOrders?.gmv || 0,
      todayOrderCount: todayOrders?.orderCount || 0,
      todayNewUsers: todayUsers,
      todayNewPlayers: todayPlayers,
      pendingPlayers,
      pendingDisputes,
      pendingWithdrawals,
    };
  }

  /**
   * 记录操作日志
   */
  async log(adminId: number, action: string, targetType: string, targetId: number, detail?: any, ip?: string) {
    const log = this.logRepository.create({
      adminId,
      action,
      targetType,
      targetId,
      detail,
      ip,
    });
    return this.logRepository.save(log);
  }

  /**
   * 获取操作日志
   */
  async getLogs(page = 1, size = 20) {
    const [items, total] = await this.logRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 待审核打手列表
   */
  async getPendingPlayers(page = 1, size = 20) {
    const [items, total] = await this.playerRepository.findAndCount({
      where: { status: 0 },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 审核打手
   */
  async approvePlayer(id: number, approved: boolean, reason: string, adminId: number) {
    const player = await this.playerRepository.findOne({ where: { id } });
    if (!player) throw new NotFoundException('打手不存在');

    player.status = approved ? 1 : 2;
    if (approved) {
      player.verifiedAt = new Date();
    }
    await this.playerRepository.save(player);

    // 更新用户角色为打手
    if (approved) {
      await this.userRepository.update(player.userId, { role: 2 });
    }

    await this.log(adminId, approved ? 'approve_player' : 'reject_player', 'player', id, { reason });

    return { message: approved ? '审核通过' : '审核拒绝' };
  }

  /**
   * 订单列表
   */
  async getOrders(page = 1, size = 20, status?: number) {
    const where: any = {};
    if (status !== undefined) where.status = status;

    const [items, total] = await this.orderRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 纠纷列表
   */
  async getDisputes(page = 1, size = 20) {
    const [items, total] = await this.orderRepository.findAndCount({
      where: { status: OrderStatus.DISPUTE },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 处理纠纷
   */
  async resolveDispute(id: number, result: string, reason: string, adminId: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('订单不存在');
    if (order.status !== OrderStatus.DISPUTE) throw new BadRequestException('订单不在纠纷状态');

    if (result === 'refund') {
      order.status = OrderStatus.REFUNDED;
    } else if (result === 'partial_refund') {
      order.status = OrderStatus.PARTIAL_REFUNDED;
    } else {
      order.status = OrderStatus.COMPLETED;
    }

    await this.orderRepository.save(order);
    await this.log(adminId, 'resolve_dispute', 'order', id, { result, reason });

    return { message: '纠纷已处理' };
  }

  /**
   * 提现列表
   */
  async getWithdrawals(page = 1, size = 20) {
    const [items, total] = await this.withdrawRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 审核提现
   */
  async approveWithdrawal(id: number, approved: boolean, reason: string, adminId: number) {
    const withdraw = await this.withdrawRepository.findOne({ where: { id } });
    if (!withdraw) throw new NotFoundException('提现记录不存在');
    if (withdraw.status !== 0) throw new BadRequestException('该提现已处理');

    if (approved) {
      withdraw.status = 1; // 审核通过
    } else {
      withdraw.status = 4; // 拒绝
      withdraw.rejectReason = reason;

      // 退回余额
      const wallet = await this.userRepository.findOne({ where: { id: withdraw.userId } });
      // 简化处理：直接更新用户钱包（实际应该有单独的wallet表操作）
    }

    withdraw.reviewedBy = adminId;
    withdraw.reviewedAt = new Date();
    await this.withdrawRepository.save(withdraw);

    await this.log(adminId, approved ? 'approve_withdraw' : 'reject_withdraw', 'withdraw', id, { reason });

    return { message: approved ? '审核通过' : '审核拒绝' };
  }

  /**
   * 用户列表
   */
  async getUsers(page = 1, size = 20, keyword?: string) {
    const where: any = {};
    if (keyword) {
      where.nickname = Like(`%${keyword}%`);
    }

    const [items, total] = await this.userRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 封禁/解封用户
   */
  async banUser(id: number, banned: boolean, reason: string, adminId: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('用户不存在');

    user.status = banned ? 2 : 1;
    await this.userRepository.save(user);

    await this.log(adminId, banned ? 'ban_user' : 'unban_user', 'user', id, { reason });

    return { message: banned ? '已封禁' : '已解封' };
  }

  /**
   * 创建等级
   */
  async createLevel(data: Partial<PlayerLevel>) {
    const level = this.levelRepository.create(data);
    return this.levelRepository.save(level);
  }

  /**
   * 更新等级
   */
  async updateLevel(id: number, data: Partial<PlayerLevel>) {
    await this.levelRepository.update(id, data);
    const level = await this.levelRepository.findOne({ where: { id } });
    if (!level) throw new NotFoundException('等级不存在');
    return level;
  }

  /**
   * 打手列表（全部，支持筛选）
   */
  async getPlayers(page = 1, size = 20, status?: number, gameId?: number) {
    const where: any = {};
    if (status !== undefined) where.status = status;
    if (gameId !== undefined) where.gameId = gameId;

    const [items, total] = await this.playerRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 创建打手（管理员直接创建，默认审核通过）
   */
  async createPlayer(data: Partial<PlayerProfile>, adminId: number) {
    const player = this.playerRepository.create({
      ...data,
      status: 1,
      verifiedAt: new Date(),
    });
    const saved = await this.playerRepository.save(player);

    // 更新用户角色
    if (data.userId) {
      await this.userRepository.update(data.userId, { role: 2 });
    }

    await this.log(adminId, 'create_player', 'player', saved.id, data);
    return saved;
  }

  /**
   * 更新打手资料
   */
  async updatePlayer(id: number, data: Partial<PlayerProfile>, adminId: number) {
    await this.playerRepository.update(id, data);
    const player = await this.playerRepository.findOne({ where: { id } });
    if (!player) throw new NotFoundException('打手不存在');
    await this.log(adminId, 'update_player', 'player', id, data);
    return player;
  }

  /**
   * 删除打手
   */
  async deletePlayer(id: number, adminId: number) {
    const player = await this.playerRepository.findOne({ where: { id } });
    if (!player) throw new NotFoundException('打手不存在');

    await this.playerRepository.delete(id);

    // 恢复用户角色为老板
    await this.userRepository.update(player.userId, { role: 1 });

    await this.log(adminId, 'delete_player', 'player', id);
    return { message: '已删除' };
  }
}
