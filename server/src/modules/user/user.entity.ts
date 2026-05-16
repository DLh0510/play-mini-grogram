import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('user')
export class User {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 64, unique: true, comment: '微信 openid' })
  openid: string;

  @Column({ length: 64, nullable: true, comment: '微信 union_id' })
  unionId: string;

  @Column({ length: 20, nullable: true, comment: '手机号' })
  phone: string;

  @Column({ length: 50, comment: '昵称' })
  nickname: string;

  @Column({ length: 500, nullable: true, comment: '头像' })
  avatarUrl: string;

  @Column({ type: 'tinyint', default: 0, comment: '0-未知 1-男 2-女' })
  gender: number;

  @Column({ type: 'tinyint', default: 1, comment: '1-老板 2-打手 3-管理员 4-超级管理员' })
  role: number;

  @Column({ length: 30, nullable: true, comment: '真实姓名' })
  realName: string;

  @Column({ length: 100, nullable: true, comment: '身份证号(加密)' })
  idCard: string;

  @Column({ type: 'tinyint', default: 0, comment: '0-未认证 1-已认证' })
  idVerified: number;

  @Column({ type: 'int', default: 100, comment: '老板信用分' })
  creditScore: number;

  @Column({ type: 'tinyint', default: 1, comment: '0-禁用 1-正常 2-封禁' })
  status: number;

  @CreateDateColumn({ comment: '注册时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
