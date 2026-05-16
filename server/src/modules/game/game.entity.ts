import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('game')
export class Game {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 50, comment: '游戏名称' })
  name: string;

  @Column({ length: 500, nullable: true, comment: '游戏图标' })
  iconUrl: string;

  @Column({ length: 20, default: 'manual', comment: '数据获取方式: api/ocr/manual' })
  dataSource: string;

  @Column({ type: 'json', nullable: true, comment: 'API 配置' })
  apiConfig: Record<string, any>;

  @Column({ length: 50, nullable: true, comment: 'OCR 解析模板 ID' })
  ocrTemplateId: string;

  @Column({ type: 'int', default: 0, comment: '排序' })
  sortOrder: number;

  @Column({ type: 'tinyint', default: 1, comment: '0-下线 1-上线' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
