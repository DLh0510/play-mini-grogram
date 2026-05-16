# 陪玩小程序

一款游戏陪玩平台，连接"打手"（游戏高手）和"老板"（想找人一起玩的玩家）。老板按游戏、等级、价格筛选打手 → 下单支付 → 线上组队陪玩 → 打手上传战绩 → 老板确认 → 平台结算放款。

## 项目结构

```
├── server/    # NestJS 后端服务 (TypeScript)
├── miniapp/   # 微信小程序前端 (uni-app, Vue3 + Vite)
├── admin/     # 管理后台前端 (Vue3 + Element Plus)
└── PROJECT.md # 完整项目设计文档
```

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | NestJS + TypeScript |
| 数据库 | MySQL 5.7 + Redis |
| 小程序前端 | uni-app (Vue3 + Vite) |
| 管理后台 | Vue3 + Element Plus |
| 实时通信 | WebSocket (Socket.io) |
| 文件存储 | 腾讯云 COS |
| OCR | 腾讯云 OCR |

## 核心角色

| 角色 | 端 | 核心能力 |
|---|---|---|
| 老板（C端用户） | 小程序 | 浏览打手、下单支付、查看战绩、评价打手 |
| 打手（C端服务者） | 小程序 | 接单、上传战绩、提现、管理个人主页 |
| 平台管理员 | Web 后台 | 审核打手、处理纠纷、审核提现、配置等级 |
| 超级管理员 | Web 后台 | 经营大盘、技术大盘、系统参数、管理员管理 |

## 快速开始

### 1. 启动后端服务

```bash
cd server
npm install
npm run start:dev
```

### 2. 启动管理后台

```bash
cd admin
npm install
npm run dev
```

### 3. 启动小程序前端

```bash
cd miniapp
npm install
npm run dev:h5
```

### 管理员登录

- 访问 `http://localhost:5173`
- 手机号：`13800000001`
- 密码：`123456`
