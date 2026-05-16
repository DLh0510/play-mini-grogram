import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('admin_log')
export class AdminLog {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '操作管理员' })
  adminId: number;

  @Column({ length: 50, comment: '操作类型' })
  action: string;

  @Column({ length: 30, comment: '操作对象类型' })
  targetType: string;

  @Column({ type: 'bigint', comment: '操作对象ID' })
  targetId: number;

  @Column({ type: 'json', nullable: true, comment: '操作详情' })
  detail: Record<string, any>;

  @Column({ length: 45, nullable: true, comment: 'IP 地址' })
  ip: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
