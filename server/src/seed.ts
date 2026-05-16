import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Game } from './modules/game/game.entity';
import { PlayerLevel } from './modules/player/player-level.entity';
import { User } from './modules/user/user.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const gameRepo = app.get(getRepositoryToken(Game));
  const levelRepo = app.get(getRepositoryToken(PlayerLevel));
  const userRepo = app.get(getRepositoryToken(User));

  // Seed admin users
  const admins = [
    { openid: 'admin-super', phone: '13800000001', nickname: '超级管理员', role: 4 },
    { openid: 'admin-normal', phone: '13800000002', nickname: '管理员', role: 3 },
  ];

  for (const adminData of admins) {
    const existing = await userRepo.findOne({ where: { openid: adminData.openid } });
    if (!existing) {
      await userRepo.save(userRepo.create(adminData));
      console.log(`Created admin: ${adminData.nickname} (${adminData.phone})`);
    } else {
      console.log(`Admin already exists: ${adminData.nickname}`);
    }
  }

  // Seed games
  const games = [
    {
      name: '和平精英',
      iconUrl: '',
      dataSource: 'ocr',
      sortOrder: 1,
    },
    {
      name: '三角洲行动',
      iconUrl: '',
      dataSource: 'ocr',
      sortOrder: 2,
    },
    {
      name: 'PUBG',
      iconUrl: '',
      dataSource: 'api',
      sortOrder: 3,
    },
    {
      name: '穿越火线',
      iconUrl: '',
      dataSource: 'ocr',
      sortOrder: 4,
    },
    {
      name: '使命召唤',
      iconUrl: '',
      dataSource: 'ocr',
      sortOrder: 5,
    },
  ];

  for (const gameData of games) {
    const existing = await gameRepo.findOne({ where: { name: gameData.name } });
    if (!existing) {
      await gameRepo.save(gameRepo.create(gameData));
      console.log(`Created game: ${gameData.name}`);
    } else {
      console.log(`Game already exists: ${gameData.name}`);
    }
  }

  // Get all games for level seeding
  const allGames = await gameRepo.find();

  // Seed levels for each game
  const levelTemplates = [
    { name: '青铜', minKd: 0, minKills: 0, minWinRate: 0, minGames: 0, priceFloor: 15, priceCeiling: 25, sortOrder: 1 },
    { name: '白银', minKd: 0.5, minKills: 1, minWinRate: 5, minGames: 50, priceFloor: 20, priceCeiling: 35, sortOrder: 2 },
    { name: '黄金', minKd: 1.0, minKills: 2, minWinRate: 10, minGames: 100, priceFloor: 30, priceCeiling: 50, sortOrder: 3 },
    { name: '铂金', minKd: 1.5, minKills: 3, minWinRate: 15, minGames: 200, priceFloor: 40, priceCeiling: 70, sortOrder: 4 },
    { name: '钻石', minKd: 2.0, minKills: 4, minWinRate: 20, minGames: 300, priceFloor: 60, priceCeiling: 100, sortOrder: 5 },
    { name: '星耀', minKd: 2.5, minKills: 5, minWinRate: 25, minGames: 500, priceFloor: 80, priceCeiling: 150, sortOrder: 6 },
    { name: '王者', minKd: 3.0, minKills: 6, minWinRate: 30, minGames: 1000, priceFloor: 120, priceCeiling: 300, sortOrder: 7 },
  ];

  for (const game of allGames) {
    for (const levelData of levelTemplates) {
      const existing = await levelRepo.findOne({
        where: { gameId: game.id, name: levelData.name },
      });
      if (!existing) {
        await levelRepo.save(
          levelRepo.create({
            gameId: game.id,
            ...levelData,
          }),
        );
        console.log(`Created level: ${levelData.name} for game ${game.name}`);
      }
    }
  }

  console.log('Seed completed!');
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
