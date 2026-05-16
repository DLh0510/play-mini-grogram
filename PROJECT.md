# 陪玩小程序 — 项目设计文档

## 1. 项目概述

一款游戏陪玩平台，连接"打手"（游戏高手）和"老板"（想找人一起玩的玩家）。老板按游戏、等级、价格筛选打手 → 下单支付 → 线上组队陪玩 → 打手上传战绩 → 老板确认 → 平台结算放款。

### 1.1 核心角色

| 角色 | 端 | 核心能力 |
|---|---|---|
| 老板（C端用户） | 小程序 | 浏览打手、下单支付、查看战绩、评价打手 |
| 打手（C端服务者） | 小程序 | 接单、上传战绩、提现、管理个人主页 |
| 平台管理员 | Web 后台 | 审核打手、处理纠纷、审核提现、配置等级 |
| 超级管理员 | Web 后台 | 经营大盘、技术大盘、系统参数、管理员管理 |

### 1.2 核心流程

```
老板浏览打手列表
    ↓
选择打手 → 选择下单方式（立即开打 / 预约时间）
    ↓
下单支付 → 资金进入平台托管
    ↓
打手接单（5分钟内，否则自动取消）
    ↓
双方进入订单聊天室 → 线下组队游戏
    ↓
打手上传战绩截图 → OCR/API 自动解析 → 老板确认
    ↓
双方互评 → 资金进入打手余额 → 打手可提现
```

---

## 2. 开发环境

| 环境 | 说明 |
|---|---|
| 本地开发 | 本地运行代码，连接远程数据库 |
| 数据库服务器 | `115.190.126.139`（MySQL 5.7 + Redis） |
| 生产部署 | 后续迁移代码到服务器，域名/SSL 后续配置 |

> 开发策略：本地 `npm run start:dev` 热重载开发，数据库连远程服务器，调通后再整体部署到服务器。

## 3. 技术栈

| 层 | 技术 | 说明 |
|---|---|---|
| 后端框架 | NestJS + TypeScript | 模块化、装饰器风格、适合中大型项目 |
| 数据库 | MySQL 5.7 | 主存储，关系型数据 |
| 缓存 | Redis | 打手列表缓存、等级配置缓存、会话、限流 |
| 小程序前端 | uni-app (Vue3 + Vite) | 一套代码编译微信小程序 + H5 |
| 管理后台 | Vue3 + Element Plus | 独立 Web 应用 |
| 实时通信 | WebSocket (Socket.io) | 自建 IM 聊天 |
| 文件存储 | 腾讯云 COS | 战绩截图、头像、聊天图片 |
| OCR | 腾讯云 OCR | 游戏结算截图文字识别 |
| 游戏数据 | 策略模式 | PUBG 走官方 API，其他游戏走 OCR/手动 |

---

## 4. 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                        客户端                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  微信小程序    │  │   H5 网页     │  │  管理后台     │  │
│  │  (uni-app)    │  │  (uni-app)   │  │ (Vue3+ElP)   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
└─────────┼──────────────────┼──────────────────┼─────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                    Nginx 反向代理                        │
│              (SSL 终止 / 负载均衡 / 静态资源)              │
└────────────────────────┬────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │ REST API │  │WebSocket │  │  静态资源  │
    │ /api/*   │  │ /ws/*    │  │ /static/*│
    └────┬─────┘  └────┬─────┘  └──────────┘
         │             │
         ▼             ▼
┌─────────────────────────────────────────────────────────┐
│                  NestJS 后端服务                          │
│                                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐ │
│  │用户模块  │ │订单模块  │ │打手模块  │ │  聊天模块     │ │
│  ├─────────┤ ├─────────┤ ├─────────┤ ├──────────────┤ │
│  │支付模块  │ │战绩模块  │ │评价模块  │ │  通知模块     │ │
│  ├─────────┤ ├─────────┤ ├─────────┤ ├──────────────┤ │
│  │游戏模块  │ │提现模块  │ │等级模块  │ │  文件模块     │ │
│  └─────────┘ └─────────┘ └─────────┘ └──────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              公共层                               │   │
│  │  认证(JWT) │ 权限(RBAC) │ 日志 │ 异常过滤 │ 拦截器 │   │
│  └─────────────────────────────────────────────────┘   │
└──────────┬──────────────┬──────────────┬────────────────┘
           │              │              │
     ┌─────┴─────┐  ┌────┴────┐  ┌─────┴─────┐
     │ MySQL 5.7 │  │  Redis  │  │ 腾讯云 COS │
     │  主存储    │  │  缓存    │  │ 文件存储   │
     └───────────┘  └─────────┘  └───────────┘
```

---

## 5. 数据库设计

### 5.1 ER 关系总览

```
user ─┬─< order >─┬─ user (打手)
      │           │
      │           ├─< order_game_stats
      │           ├─< order_payment
      │           └─< order_review
      │
      ├─< player_profile (打手资料)
      ├─< player_level_log (等级变更日志)
      ├─< wallet (钱包)
      ├─< withdraw_record (提现记录)
      │
      └─< chat_message
            └─ chat_room >─ order

game >─< game_data_config (数据源配置)
     └─< order_game_stats
```

> 注：基于 MySQL 5.7，不使用 8.0 特有语法（如窗口函数、CTE 等），确保兼容性。

### 5.2 用户表 `user`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| openid | varchar(64) | 微信 openid |
| union_id | varchar(64) | 微信 union_id（多端互通） |
| phone | varchar(20) | 手机号（微信授权） |
| nickname | varchar(50) | 昵称 |
| avatar_url | varchar(500) | 头像 |
| gender | tinyint | 0-未知 1-男 2-女 |
| role | tinyint | 1-老板 2-打手 3-管理员 4-超级管理员 |
| real_name | varchar(30) | 真实姓名（实名认证） |
| id_card | varchar(20) | 身份证号（加密存储） |
| id_verified | tinyint | 0-未认证 1-已认证 |
| credit_score | int | 老板信用分，默认 100 |
| status | tinyint | 0-禁用 1-正常 2-封禁 |
| created_at | datetime | 注册时间 |
| updated_at | datetime | 更新时间 |

### 5.3 打手资料表 `player_profile`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| user_id | bigint FK | 关联用户 |
| game_id | bigint FK | 关联游戏 |
| level_id | bigint FK | 当前等级 |
| title | varchar(50) | 个人签名/标题 |
| intro | text | 个人介绍 |
| price_hourly | decimal(10,2) | 时薪（元） |
| price_per_game | decimal(10,2) | 每局价格（元） |
| pricing_mode | tinyint | 1-按时 2-按局 3-都支持 |
| total_orders | int | 累计订单数 |
| total_hours | decimal(10,1) | 累计陪玩时长 |
| win_rate | decimal(5,2) | 胜率 % |
| avg_kd | decimal(5,2) | 平均 KD |
| avg_kills | decimal(5,1) | 平均击杀 |
| good_rate | decimal(5,2) | 好评率 % |
| complaint_count | int | 被投诉次数 |
| deposit_required | tinyint | 是否需要押金（投诉>=2 次触发） |
| deposit_amount | decimal(10,2) | 押金金额 |
| status | tinyint | 0-待审核 1-审核通过 2-审核拒绝 3-暂停接单 |
| verified_at | datetime | 审核通过时间 |
| created_at | datetime | 创建时间 |
| updated_at | datetime | 更新时间 |

> 索引：`idx_user_game` (user_id, game_id) 联合唯一

### 5.4 游戏表 `game`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| name | varchar(50) | 游戏名称（PUBG、三角洲行动） |
| icon_url | varchar(500) | 游戏图标 |
| data_source | varchar(20) | 数据获取方式：`api` / `ocr` / `manual` |
| api_config | json | API 配置（endpoint、key 等，加密） |
| ocr_template_id | varchar(50) | OCR 解析模板 ID |
| sort_order | int | 排序 |
| status | tinyint | 0-下线 1-上线 |
| created_at | datetime | |

### 5.5 打手等级表 `player_level`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| game_id | bigint FK | 关联游戏（不同游戏等级体系不同） |
| name | varchar(30) | 等级名称（如"青铜陪玩""王者陪玩"） |
| min_kd | decimal(5,2) | 最低 KD 要求 |
| min_kills | decimal(5,1) | 最低场均击杀 |
| min_win_rate | decimal(5,2) | 最低胜率 % |
| min_games | int | 最少对局数 |
| icon_url | varchar(500) | 等级图标 |
| price_floor | decimal(10,2) | 最低定价 |
| price_ceiling | decimal(10,2) | 最高定价 |
| sort_order | int | 排序 |
| status | tinyint | 0-禁用 1-启用 |
| created_at | datetime | |

### 5.6 订单表 `order`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| order_no | varchar(32) | 订单编号（业务唯一） |
| game_id | bigint FK | 游戏 |
| boss_id | bigint FK | 老板（下单用户） |
| player_id | bigint FK | 打手 |
| pricing_mode | tinyint | 1-按时 2-按局 |
| unit_price | decimal(10,2) | 单价 |
| quantity | decimal(10,1) | 数量（小时数 / 局数） |
| total_amount | decimal(10,2) | 总金额 |
| platform_fee | decimal(10,2) | 平台抽成金额 |
| player_income | decimal(10,2) | 打手收入 |
| order_type | tinyint | 1-立即 2-预约 |
| scheduled_at | datetime | 预约时间（预约单才有） |
| accepted_at | datetime | 接单时间 |
| started_at | datetime | 开始时间 |
| completed_at | datetime | 完成时间 |
| expire_at | datetime | 接单截止时间 |
| status | tinyint | 见下方状态机 |
| boss_confirmed | tinyint | 老板确认战绩 0-待确认 1-已确认 2-有异议 |
| cancel_reason | varchar(200) | 取消原因 |
| cancel_by | tinyint | 1-老板 2-打手 3-系统超时 |
| remark | varchar(500) | 备注 |
| created_at | datetime | 下单时间 |
| updated_at | datetime | |

**订单状态机：**

```
PENDING_ACCEPT (待接单)
    ├─ 打手接单 → ACCEPTED (已接单)
    ├─ 超时未接 → AUTO_CANCELLED (自动取消)
    └─ 老板取消 → BOSS_CANCELLED

ACCEPTED (已接单)
    ├─ 开始游戏 → IN_PROGRESS (进行中)
    └─ 任一方取消 → 可能进入纠纷

IN_PROGRESS (进行中)
    └─ 打手提交战绩 → STATS_SUBMITTED (战绩已提交)

STATS_SUBMITTED (战绩已提交)
    ├─ 老板确认 → COMPLETED (已完成)
    ├─ 老板有异议 → DISPUTE (纠纷中)
    └─ 72小时超时 → AUTO_CONFIRMED (自动确认)

COMPLETED / AUTO_CONFIRMED
    └─ 资金结算 → SETTLED (已结算)

DISPUTE (纠纷中)
    ├─ 管理员判定老板胜 → REFUNDED (已退款)
    ├─ 管理员判定打手胜 → COMPLETED
    └─ 管理员判定部分退款 → PARTIAL_REFUNDED
```

### 5.7 对局战绩表 `order_game_stats`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| order_id | bigint FK | 关联订单 |
| player_id | bigint FK | 打手 |
| game_id | bigint FK | 游戏 |
| round_no | int | 第几局 |
| screenshot_url | varchar(500) | 结算截图 |
| data_source | varchar(20) | `api` / `ocr` / `manual` |
| kills | int | 击杀数 |
| deaths | int | 死亡数 |
| assists | int | 助攻数 |
| kd_ratio | decimal(5,2) | KD 比 |
| damage | decimal(10,1) | 伤害量 |
| survival_time | int | 存活时间（秒） |
| placement | int | 名次（如吃鸡=1） |
| result | tinyint | 1-吃鸡/胜利 2-前5 3-前10 4-其他 |
| extra_data | json | 游戏特有字段（如 PUBG 的拾取数、治疗数等） |
| boss_confirmed | tinyint | 0-待确认 1-确认 2-异议 |
| confirmed_at | datetime | 确认时间 |
| created_at | datetime | |

### 5.8 订单支付表 `order_payment`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| order_id | bigint FK | 关联订单 |
| user_id | bigint FK | 支付用户 |
| amount | decimal(10,2) | 金额 |
| payment_method | varchar(20) | `wechat` / `mock` |
| transaction_id | varchar(64) | 微信支付单号 |
| status | tinyint | 0-待支付 1-已支付 2-已退款 3-部分退款 |
| paid_at | datetime | 支付时间 |
| refunded_at | datetime | 退款时间 |
| created_at | datetime | |

### 5.9 评价表 `order_review`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| order_id | bigint FK | 关联订单 |
| reviewer_id | bigint FK | 评价人 |
| target_id | bigint FK | 被评价人 |
| rating | tinyint | 1-5 星 |
| tags | json | 标签数组，如 `["枪法准","声音好听"]` |
| content | varchar(500) | 文字评价 |
| is_anonymous | tinyint | 是否匿名 |
| created_at | datetime | |

### 5.10 钱包表 `wallet`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| user_id | bigint FK | 用户 |
| balance | decimal(12,2) | 可用余额 |
| frozen | decimal(12,2) | 冻结金额（进行中订单的收入） |
| total_income | decimal(12,2) | 累计收入 |
| total_withdraw | decimal(12,2) | 累计提现 |
| updated_at | datetime | |

### 5.11 提现记录表 `withdraw_record`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| user_id | bigint FK | 用户 |
| amount | decimal(10,2) | 提现金额 |
| fee | decimal(10,2) | 手续费/税费 |
| actual_amount | decimal(10,2) | 实际到账 |
| channel | varchar(20) | `wechat_transfer` / `wechat_profitsharing` |
| transaction_id | varchar(64) | 微信交易单号 |
| status | tinyint | 0-待审核 1-审核通过 2-打款中 3-已到账 4-拒绝 |
| reject_reason | varchar(200) | 拒绝原因 |
| reviewed_by | bigint | 审核管理员 |
| reviewed_at | datetime | 审核时间 |
| arrived_at | datetime | 到账时间 |
| created_at | datetime | |

### 5.12 聊天室表 `chat_room`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| order_id | bigint FK | 关联订单 |
| boss_id | bigint FK | 老板 |
| player_id | bigint FK | 打手 |
| last_message | varchar(200) | 最后一条消息预览 |
| last_message_at | datetime | 最后消息时间 |
| status | tinyint | 0-关闭 1-开启 |
| created_at | datetime | |

### 5.13 聊天消息表 `chat_message`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| room_id | bigint FK | 聊天室 |
| sender_id | bigint FK | 发送者 |
| msg_type | tinyint | 1-文字 2-图片 3-附件 4-系统消息 |
| content | text | 文字内容 / 图片URL / 附件URL |
| created_at | datetime | |

> 索引：`idx_room_time` (room_id, created_at)

### 5.14 系统通知表 `notification`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| user_id | bigint FK | 接收人 |
| type | varchar(30) | `order_new` / `order_accepted` / `stats_uploaded` / `review` / `withdraw` / `system` |
| title | varchar(100) | 标题 |
| content | varchar(500) | 内容 |
| extra_data | json | 扩展数据（如订单ID） |
| is_read | tinyint | 是否已读 |
| created_at | datetime | |

### 5.15 操作日志表 `admin_log`

| 字段 | 类型 | 说明 |
|---|---|---|
| id | bigint PK | 主键 |
| admin_id | bigint FK | 操作管理员 |
| action | varchar(50) | 操作类型 |
| target_type | varchar(30) | 操作对象类型 |
| target_id | bigint | 操作对象ID |
| detail | json | 操作详情 |
| ip | varchar(45) | IP 地址 |
| created_at | datetime | |

---

## 6. API 接口设计

### 5.1 用户模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/auth/wx-login` | 微信登录（code 换 token） |
| GET | `/api/user/profile` | 获取当前用户信息 |
| PUT | `/api/user/profile` | 更新用户信息 |
| POST | `/api/user/real-name` | 提交实名认证 |
| POST | `/api/user/face-verify` | 人脸认证 |

### 5.2 游戏模块

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/games` | 获取游戏列表 |
| GET | `/api/games/:id/levels` | 获取某游戏的等级体系 |

### 5.3 打手模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/player/apply` | 申请成为打手 |
| GET | `/api/player/profile` | 获取我的打手资料 |
| PUT | `/api/player/profile` | 更新打手资料（定价、介绍等） |
| GET | `/api/players` | 打手列表（老板视角，支持筛选排序） |
| GET | `/api/players/:id` | 打手详情 + 战绩墙 |
| GET | `/api/players/:id/stats` | 打手战绩列表（分页） |
| PUT | `/api/player/online-status` | 上线/下线状态切换 |

### 5.4 订单模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/orders` | 创建订单（老板下单） |
| GET | `/api/orders` | 我的订单列表 |
| GET | `/api/orders/:id` | 订单详情 |
| POST | `/api/orders/:id/accept` | 接单（打手） |
| POST | `/api/orders/:id/cancel` | 取消订单 |
| POST | `/api/orders/:id/start` | 开始游戏 |
| POST | `/api/orders/:id/complete` | 标记完成 |

### 5.5 战绩模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/stats/upload` | 上传战绩截图 + OCR 解析 |
| PUT | `/api/stats/:id` | 微调战绩数据 |
| POST | `/api/stats/:id/confirm` | 老板确认战绩 |
| POST | `/api/stats/:id/dispute` | 老板提出异议 |

### 5.6 支付模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/payment/create` | 创建支付（mock / 微信） |
| POST | `/api/payment/callback` | 微信支付回调 |
| POST | `/api/payment/refund` | 申请退款 |

### 5.7 钱包与提现

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/wallet` | 获取钱包信息 |
| GET | `/api/wallet/transactions` | 资金流水 |
| POST | `/api/withdraw` | 申请提现 |
| GET | `/api/withdraw/records` | 提现记录 |

### 5.8 评价模块

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/reviews` | 提交评价 |
| GET | `/api/players/:id/reviews` | 打手的评价列表 |

### 5.9 聊天模块

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/chat/rooms` | 聊天室列表 |
| GET | `/api/chat/rooms/:id/messages` | 历史消息（分页） |
| WS | `/ws/chat` | WebSocket 实时消息 |

### 5.10 通知模块

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/notifications` | 通知列表 |
| PUT | `/api/notifications/:id/read` | 标记已读 |
| PUT | `/api/notifications/read-all` | 全部已读 |

### 5.11 管理后台 API

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/admin/login` | 管理员登录 |
| GET | `/api/admin/dashboard` | 经营大盘数据 |
| GET | `/api/admin/players/pending` | 待审核打手列表 |
| POST | `/api/admin/players/:id/approve` | 通过打手审核 |
| POST | `/api/admin/players/:id/reject` | 拒绝打手审核 |
| GET | `/api/admin/orders` | 订单管理列表 |
| GET | `/api/admin/disputes` | 纠纷列表 |
| POST | `/api/admin/disputes/:id/resolve` | 处理纠纷 |
| GET | `/api/admin/withdrawals` | 提现审核列表 |
| POST | `/api/admin/withdrawals/:id/approve` | 通过提现 |
| POST | `/api/admin/withdrawals/:id/reject` | 拒绝提现 |
| GET | `/api/admin/games` | 游戏管理 |
| POST | `/api/admin/games` | 新增游戏 |
| PUT | `/api/admin/games/:id` | 编辑游戏 |
| GET | `/api/admin/levels` | 等级管理 |
| POST | `/api/admin/levels` | 新增等级 |
| PUT | `/api/admin/levels/:id` | 编辑等级 |
| GET | `/api/admin/users` | 用户管理 |
| GET | `/api/admin/logs` | 操作日志 |

---

## 7. 前端页面设计

### 6.1 小程序页面结构

```
pages/
├── index/                    # 首页 — 打手列表
│   ├── 游戏 Tab 切换
│   ├── 筛选栏（等级/价格/性别/好评率）
│   ├── 打手卡片列表（头像、昵称、等级、价格、好评率、标签）
│   └── 下拉刷新 + 触底加载
│
├── player-detail/            # 打手详情页
│   ├── 头像 + 昵称 + 等级标签
│   ├── 个人介绍
│   ├── 数据面板（胜率、KD、场均击杀、累计订单）
│   ├── 定价展示（时薪 / 每局）
│   ├── 战绩墙（按时间倒序，卡片展示每局数据）
│   ├── 评价列表（好评率 + 标签 + 文字评价）
│   └── 底部「立即下单」按钮
│
├── order-create/             # 下单页
│   ├── 选择计费方式（按小时/按局）
│   ├── 填写数量
│   ├── 选择下单方式（立即开打 / 预约时间）
│   ├── 费用明细
│   └── 提交订单 → 支付
│
├── order-list/               # 订单列表
│   ├── Tab：进行中 / 已完成 / 已取消
│   └── 订单卡片（游戏、打手、状态、金额）
│
├── order-detail/             # 订单详情
│   ├── 订单信息（状态、金额、时间）
│   ├── 打手信息
│   ├── 战绩列表（打手提交后老板确认）
│   ├── 操作按钮（确认战绩 / 有异议）
│   ├── 评价入口
│   └── 进入聊天室
│
├── chat/                     # 聊天室
│   ├── 消息列表（文字、图片、附件）
│   ├── 底部输入栏
│   ├── 快捷语（"开一把？""稍等"）
│   └── 敏感词自动屏蔽
│
├── mine/                     # 个人中心
│   ├── 用户信息
│   ├── 我的订单（快捷入口）
│   ├── 我的评价
│   ├── 钱包余额
│   ├── 提现
│   ├── 通知中心
│   ├── 成为打手（普通用户入口）
│   └── 设置
│
├── player-home/              # 打手主页（打手角色专属）
│   ├── 今日订单
│   ├── 接单开关（上线/下线）
│   ├── 收入统计
│   ├── 我的战绩管理
│   └── 接单设置（定价修改）
│
├── wallet/                   # 钱包页
│   ├── 余额明细
│   ├── 流水记录
│   └── 提现操作
│
├── notification/             # 通知中心
│   └── 通知列表（订单通知、系统通知）
│
└── auth/                     # 登录/授权
    ├── 微信一键登录
    └── 手机号授权
```

### 6.2 首页打手卡片设计

```
┌─────────────────────────────────────────┐
│  ┌──────┐                               │
│  │ 头像  │  昵称                   ♀    │
│  │      │  ⭐⭐⭐⭐⭐ 4.9  |  328单     │
│  └──────┘                               │
│                                         │
│  等级：王者陪玩    游戏：PUBG            │
│  KD 3.8 | 场均击杀 8.2 | 胜率 42%      │
│                                         │
│  「枪法很准」「声音好听」「态度好」        │
│                                         │
│  ─────────────────────────────────────  │
│  ¥30/小时   或   ¥15/局                 │
│              [ 立即下单 ]                │
└─────────────────────────────────────────┘
```

---

## 8. 管理后台页面设计

### 7.1 页面结构

```
admin/
├── login/                    # 登录页
│
├── dashboard/                # 经营大盘
│   ├── 今日 GMV / 订单量 / 新增用户 / 新增打手
│   ├── 7日趋势图
│   ├── 投诉率 / 好评率
│   └── 待处理事项（审核、纠纷、提现）
│
├── player-audit/             # 打手审核
│   ├── 待审核列表
│   ├── 审核详情（实名信息、游戏资质截图、录屏）
│   └── 通过 / 拒绝操作
│
├── order-manage/             # 订单管理
│   ├── 订单列表（筛选：状态、游戏、时间、金额）
│   └── 订单详情（含聊天记录、战绩截图）
│
├── dispute-manage/           # 纠纷处理
│   ├── 纠纷列表
│   ├── 纠纷详情（双方说明 + 聊天记录 + 战绩截图）
│   └── 判定操作（退款/驳回/部分退款）
│
├── withdraw-manage/          # 提现审核
│   ├── 待审核列表
│   └── 通过 / 拒绝操作
│
├── game-manage/              # 游戏管理
│   ├── 游戏列表
│   └── 新增/编辑游戏（配置数据源方式）
│
├── level-manage/             # 等级管理
│   ├── 按游戏 Tab 切换
│   ├── 等级列表
│   └── 新增/编辑等级（配置 KD、击杀、胜率门槛）
│
├── user-manage/              # 用户管理
│   ├── 用户列表（搜索、筛选）
│   └── 用户详情（封禁/解封）
│
├── review-manage/            # 评价管理
│   ├── 评价列表
│   └── 删除违规评价
│
└── system-log/               # 操作日志
    └── 日志列表（管理员、操作类型、时间）
```

### 7.2 Dashboard 大盘设计

```
┌─────────────────────────────────────────────────────────────────┐
│  经营大盘                                           管理员：张三  │
├─────────┬─────────┬─────────┬─────────┬─────────┬──────────────┤
│  今日GMV │ 订单量  │ 新用户  │ 新打手  │ 投诉率  │  待处理       │
│  ¥3,280 │   42    │   18    │    5    │  2.3%  │   12 项      │
├─────────┴─────────┴─────────┴─────────┴─────────┴──────────────┤
│                                                                 │
│  GMV 趋势（近7日）                                               │
│  ┌──────────────────────────────────────────────────┐          │
│  │     ╱╲                                            │          │
│  │   ╱    ╲      ╱╲                                  │          │
│  │ ╱        ╲  ╱    ╲                                │          │
│  │╱            ╲       ╲──╱                          │          │
│  └──────────────────────────────────────────────────┘          │
│                                                                 │
├─────────────────────────────────┬───────────────────────────────┤
│  待处理事项                      │  热门打手 TOP5                │
│  ○ 打手审核 (3)                 │  1. 小明 - 12单/今日          │
│  ○ 纠纷处理 (2)                 │  2. 大壮 - 9单/今日           │
│  ○ 提现审核 (7)                 │  3. 花花 - 8单/今日           │
│                                 │  ...                          │
└─────────────────────────────────┴───────────────────────────────┘
```

---

## 9. 项目目录结构

```
play-mini-grogram/
├── PROJECT.md                # 本文档
│
├── server/                   # 后端 NestJS 项目
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   │
│   │   ├── common/           # 公共模块
│   │   │   ├── decorators/   # 自定义装饰器
│   │   │   ├── filters/      # 异常过滤器
│   │   │   ├── guards/       # 认证/权限守卫
│   │   │   ├── interceptors/ # 拦截器（日志、响应转换）
│   │   │   ├── pipes/        # 管道（参数校验）
│   │   │   └── utils/        # 工具函数
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/         # 认证模块（JWT、微信登录）
│   │   │   ├── user/         # 用户模块
│   │   │   ├── game/         # 游戏模块
│   │   │   ├── player/       # 打手模块
│   │   │   ├── order/        # 订单模块
│   │   │   ├── stats/        # 战绩模块（含 OCR、API 适配器）
│   │   │   ├── payment/      # 支付模块
│   │   │   ├── wallet/       # 钱包与提现
│   │   │   ├── review/       # 评价模块
│   │   │   ├── chat/         # 聊天模块（WebSocket）
│   │   │   ├── notification/ # 通知模块
│   │   │   ├── upload/       # 文件上传（COS）
│   │   │   └── admin/        # 管理后台 API
│   │   │
│   │   └── config/           # 配置文件
│   │       ├── database.ts
│   │       ├── redis.ts
│   │       ├── wechat.ts
│   │       └── cos.ts
│   │
│   ├── test/                 # 测试
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
│
├── miniapp/                  # 小程序前端 uni-app 项目
│   ├── src/
│   │   ├── pages/            # 页面
│   │   ├── components/       # 公共组件
│   │   │   ├── PlayerCard.vue
│   │   │   ├── OrderCard.vue
│   │   │   ├── StatsCard.vue
│   │   │   ├── ChatBubble.vue
│   │   │   └── ...
│   │   │
│   │   ├── stores/           # Pinia 状态管理
│   │   │   ├── user.ts
│   │   │   ├── order.ts
│   │   │   └── chat.ts
│   │   │
│   │   ├── api/              # 接口封装
│   │   │   ├── request.ts    # 请求拦截器
│   │   │   ├── auth.ts
│   │   │   ├── player.ts
│   │   │   ├── order.ts
│   │   │   └── ...
│   │   │
│   │   ├── utils/            # 工具函数
│   │   ├── static/           # 静态资源
│   │   ├── App.vue
│   │   ├── main.ts
│   │   ├── manifest.json
│   │   ├── pages.json
│   │   └── uni.scss
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── admin/                    # 管理后台 Vue3 项目
│   ├── src/
│   │   ├── views/            # 页面
│   │   │   ├── dashboard/
│   │   │   ├── player-audit/
│   │   │   ├── order-manage/
│   │   │   ├── dispute/
│   │   │   ├── withdraw/
│   │   │   ├── game-manage/
│   │   │   ├── level-manage/
│   │   │   ├── user-manage/
│   │   │   └── system-log/
│   │   │
│   │   ├── components/       # 公共组件
│   │   ├── router/           # 路由
│   │   ├── stores/           # Pinia
│   │   ├── api/              # 接口封装
│   │   ├── utils/
│   │   ├── App.vue
│   │   └── main.ts
│   │
│   ├── package.json
│   └── vite.config.ts
│
└── docker-compose.yml        # 本地开发环境（MySQL + Redis）
```

---

## 10. 业务规则清单

### 9.1 打手等级自动升降

- 每日凌晨定时任务，根据打手近 30 天战绩数据重新计算等级
- 等级下降时通知打手，给予 3 天缓冲期（缓冲期内仍按原等级接单）
- 管理员可手动调整打手等级（覆盖自动计算）

### 9.2 订单超时规则

| 场景 | 超时时间 | 处理 |
|---|---|---|
| 打手接单（立即单） | 5 分钟 | 自动取消，全额退款 |
| 打手确认（预约单） | 30 分钟 | 自动取消，全额退款 |
| 老板确认战绩 | 72 小时 | 自动确认为有效 |
| 预约时间已到但未开始 | 预约时间后 30 分钟 | 老板可取消，全额退款 |

### 9.3 资金流转规则

```
老板支付 → 平台托管（order_payment.status = PAID）
    ↓
订单完成 + 战绩确认
    ↓
平台抽成（默认 20%）→ 打手收入 = 总金额 × 80%
    ↓
打手钱包余额增加
    ↓
打手申请提现（≥100元）→ 管理员审核 → 微信打款
```

### 9.4 敏感词过滤

聊天中自动屏蔽以下内容：
- 微信号、QQ号、手机号正则匹配
- 外部链接
- 攻击性词汇

触发敏感词：消息不发送 + 警告提示 + 记录日志。累计 3 次自动禁言 24 小时。

### 9.5 老板信用分机制

| 初始分 | 操作 | 分值变化 |
|---|---|---|
| 100 | 正常完成订单 | +0 |
| - | 无故取消（接单后） | -5 |
| - | 被打手投诉且成立 | -10 |
| - | 恶意差评（管理员判定） | -15 |
| - | 每完成 10 单 | +2（上限 100） |

信用分低于 60 分：下单需全额预付，不可使用"预约"功能。

---

## 11. 开发阶段规划

### Phase 1 — 基础骨架（1-2 周）

- [ ] 后端项目初始化（NestJS + TypeORM + MySQL 5.7 + Redis）
- [ ] 小程序项目初始化（uni-app + 请求封装 + 路由）
- [ ] 管理后台项目初始化（Vue3 + Element Plus + 路由）
- [ ] 用户模块（微信登录、JWT 认证、用户信息）
- [ ] 公共组件（导航栏、卡片、加载状态）
- [ ] Docker Compose 本地开发环境

### Phase 2 — 打手体系（1-2 周）

- [ ] 游戏管理（CRUD）
- [ ] 等级管理（CRUD + 自动计算规则）
- [ ] 打手入驻申请 + 管理员审核
- [ ] 打手列表页（筛选、排序、分页）
- [ ] 打手详情页 + 战绩墙

### Phase 3 — 订单与支付（2 周）

- [ ] 下单流程（立即 / 预约）
- [ ] Mock 支付
- [ ] 订单状态机（含超时自动处理）
- [ ] 订单列表 + 订单详情
- [ ] 打手端接单 / 拒单

### Phase 4 — 战绩系统（1-2 周）

- [ ] 战绩上传（截图 + OCR 解析）
- [ ] PUBG API 数据源适配器
- [ ] 战绩确认 / 异议流程
- [ ] 战绩墙展示
- [ ] 管理后台战绩查看

### Phase 5 — 聊天与评价（1-2 周）

- [ ] WebSocket IM 聊天
- [ ] 文字 + 图片 + 附件消息
- [ ] 敏感词过滤
- [ ] 双方互评系统
- [ ] 好评率计算

### Phase 6 — 钱包与提现（1 周）

- [ ] 钱包系统（余额、冻结、流水）
- [ ] 提现申请 + 管理员审核
- [ ] Mock 微信打款

### Phase 7 — 管理后台完善（1-2 周）

- [ ] Dashboard 经营大盘
- [ ] 纠纷处理流程
- [ ] 用户管理（封禁/解封）
- [ ] 评价管理
- [ ] 操作日志
- [ ] 通知系统

### Phase 8 — 上线准备（1 周）

- [ ] 腾讯云服务器部署
- [ ] 域名 + SSL
- [ ] 微信小程序审核提交
- [ ] 微信支付接入（替换 Mock）
- [ ] 性能测试 + 安全检查

---

## 12. 待确认事项

| # | 事项 | 状态 |
|---|---|---|
| 1 | 平台抽成比例（默认 20%，可配置？） | 待确认 |
| 2 | PUBG API 申请进度 | 待确认 |
| 3 | 腾讯云 OCR 套餐选择 | 待确认 |
| 4 | 打手等级划分几级（默认 5 级） | 待确认 |
| 5 | 评价标签预设列表 | 待确认 |
| 6 | 微信模板消息（订阅消息）具体字段 | 待确认 |
| 7 | 是否需要打手排行榜功能 | 待确认 |
| 8 | 管理员账号是否支持多人同时登录 | 待确认 |
