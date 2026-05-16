import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { GameService } from './game.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';
import { Game } from './game.entity';

@Controller('games')
export class GameController {
  constructor(private gameService: GameService) {}

  /**
   * 获取游戏列表
   */
  @Public()
  @Get()
  async findAll() {
    return this.gameService.findAll();
  }

  /**
   * 获取所有等级体系
   */
  @Public()
  @Get('levels')
  async getAllLevels() {
    return this.gameService.getAllLevels();
  }

  /**
   * 获取游戏详情
   */
  @Public()
  @Get(':id')
  async findById(@Param('id') id: number) {
    return this.gameService.findById(id);
  }

  /**
   * 获取游戏等级体系
   */
  @Public()
  @Get(':id/levels')
  async getLevels(@Param('id') gameId: number) {
    return this.gameService.getLevels(gameId);
  }

  /**
   * 新增游戏（管理员）
   */
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Post()
  async create(@Body() data: Partial<Game>) {
    return this.gameService.create(data);
  }

  /**
   * 编辑游戏（管理员）
   */
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Put(':id')
  async update(@Param('id') id: number, @Body() data: Partial<Game>) {
    return this.gameService.update(id, data);
  }
}
