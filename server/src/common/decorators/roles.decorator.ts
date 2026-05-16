import { SetMetadata } from '@nestjs/common';

export enum UserRole {
  BOSS = 1,       // 老板
  PLAYER = 2,     // 打手
  ADMIN = 3,      // 管理员
  SUPER_ADMIN = 4, // 超级管理员
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
