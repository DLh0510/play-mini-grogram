import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('banner')
export class Banner {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 200, comment: '标题' })
  title: string;

  @Column({ length: 500, comment: '图片URL' })
  imageUrl: string;

  @Column({ length: 500, nullable: true, comment: '跳转链接' })
  linkUrl: string;

  @Column({ length: 50, nullable: true, comment: '跳转类型: page/url/none' })
  linkType: string;

  @Column({ type: 'int', default: 0, comment: '排序' })
  sortOrder: number;

  @Column({ type: 'tinyint', default: 1, comment: '0-下线 1-上线' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
