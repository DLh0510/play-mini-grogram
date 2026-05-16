import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banner } from './banner.entity';

@Injectable()
export class BannerService {
  constructor(
    @InjectRepository(Banner)
    private bannerRepo: Repository<Banner>,
  ) {}

  async findAll(page = 0, size = 20) {
    const [items, total] = await this.bannerRepo.findAndCount({
      order: { sortOrder: 'ASC', id: 'DESC' },
      skip: page * size,
      take: size,
    });
    return { items, total, page, size };
  }

  async findActive() {
    return this.bannerRepo.find({
      where: { status: 1 },
      order: { sortOrder: 'ASC', id: 'DESC' },
    });
  }

  async findOne(id: number) {
    return this.bannerRepo.findOneBy({ id });
  }

  async create(data: Partial<Banner>) {
    const banner = this.bannerRepo.create(data);
    return this.bannerRepo.save(banner);
  }

  async update(id: number, data: Partial<Banner>) {
    await this.bannerRepo.update(id, data);
    return this.bannerRepo.findOneBy({ id });
  }

  async delete(id: number) {
    await this.bannerRepo.delete(id);
    return { success: true };
  }
}
