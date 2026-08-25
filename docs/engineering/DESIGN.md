# TriMem 技术设计

> 最后更新：2026-07-17
> Owner：ChiefTechnologyOfficer（小狄）
> 版本：v0.1.0 — Phase 1 L0 初始化
> 产品真源：`docs/registry/product-state.md`（CPO 小乔，2026-07-16）

## 1. 模块定位

TriMem 是 TriMetaverse 生态的**统一用户中枢（身份数据 SSOT）**。所有身份变更必须由 TriMem 仲裁，其他模块通过 API 读写。

## 2. 技术栈选型

| 层面 | 选型 | 理由 |
|------|------|------|
| 运行时 | Node.js 20 LTS | 与 TriPilot/TriLC 技术栈一致；快速迭代 |
| 语言 | TypeScript 5.x | 类型安全，降低接口契约出错率 |
| Web 框架 | Express 4.x | 成熟稳定，生态丰富，L0 够用 |
| ORM / Migration | Knex.js | 轻量，原生 SQL 可控，SQLite→PostgreSQL 零摩擦迁移 |
| 数据库 (Phase 1) | SQLite 3 | 零部署依赖，MVP 快速起步 |
| 数据库 (Phase 2) | PostgreSQL 16 | 生产环境；Knex.js 切换仅改 connection config |
| 鉴权 | JWT (jsonwebtoken) + bcrypt | 无状态鉴权，Phase 2 可平滑升级到 TriGateway OAuth |
| 密码哈希 | bcrypt (12 rounds) | 行业标准 |
| 测试 | Jest + supertest | 单元 + 集成测试同一框架 |
| API 风格 | RESTful JSON | 标准接口，模块间低耦合 |

## 3. 项目结构

```
TriMem/
├── src/
│   ├── index.ts              # Express app 入口
│   ├── config.ts             # 环境变量 / DB 连接配置
│   ├── db/
│   │   ├── knex.ts           # Knex 实例
│   │   └── migrations/       # Knex migration 文件
│   │       ├── 001_create_users.ts
│   │       └── 002_create_wallet_bindings.ts
│   ├── middleware/
│   │   ├── auth.ts           # JWT 验证中间件
│   │   └── error-handler.ts  # 统一错误处理
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts    # Zod validation schemas
│   │   └── wallet/
│   │       ├── wallet.routes.ts
│   │       ├── wallet.service.ts
│   │       └── wallet.schema.ts
│   └── types/
│       └── index.ts          # 共享类型定义
├── tests/
│   ├── auth.test.ts
│   ├── wallet.test.ts
│   └── integration.test.ts
├── knexfile.ts               # Knex 配置
├── package.json
├── tsconfig.json
└── docs/
    ├── engineering/
    │   ├── DESIGN.md         # 本文件
    │   ├── STATE.md
    │   └── ROADMAP.md
    └── registry/
        ├── product-state.md  # CPO 产品真源
        └── code-state.md     # CTO 代码真源
```

## 4. 数据库设计 (Phase 1 L0)

### 4.1 users

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 用户 ID |
| username | VARCHAR(64) | UNIQUE, NOT NULL | 用户名 |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 邮箱 |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt 哈希 |
| display_name | VARCHAR(128) | NULL | 显示名称 |
| avatar_url | TEXT | NULL | 头像 URL |
| identity_level | VARCHAR(20) | NOT NULL, DEFAULT 'user' | 身份级别: user/community/opc/shareholder |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | |

唯一约束：username、email 各自唯一。

### 4.2 wallet_bindings

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | |
| user_id | INTEGER | FK→users(id), NOT NULL | |
| chain_type | VARCHAR(32) | NOT NULL | 链类型: ethereum/solana/... |
| wallet_address | VARCHAR(255) | NOT NULL | 钱包地址 |
| verified | BOOLEAN | NOT NULL, DEFAULT 0 | Phase 1 格式校验通过即标记 1 |
| verified_at | DATETIME | NULL | 验证时间 |

唯一约束：(user_id, chain_type, wallet_address) 联合唯一，防重复绑定。

### 4.3 Migration 策略

- Knex.js migration 文件按序号命名，up/down 必须成对实现
- Phase 1 用 SQLite；切换 PostgreSQL 时仅需修改 knexfile.ts 中 client 和 connection
- 每次 migration 在本地执行 `npx knex migrate:latest`

## 5. API 设计

### 5.1 基础约定

- Base path: `/api`
- Content-Type: `application/json`
- 鉴权 header: `Authorization: Bearer <token>`（需要鉴权的端点）
- 错误响应格式: `{ "error": { "code": "...", "message": "..." } }`

### 5.2 端点清单 (Phase 1 L0)

| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | /api/auth/register | 无 | 注册 |
| POST | /api/auth/login | 无 | 登录，返回 JWT |
| POST | /api/auth/forgot-password | 无 | 密码找回（Phase 1: 返回重置提示） |
| POST | /api/wallet/bind | Bearer | 绑定钱包地址 |

### 5.3 详细契约

#### POST /api/auth/register

Request:
```json
{
  "username": "string (3-64 chars, alphanumeric + underscore)",
  "email": "string (valid email)",
  "password": "string (8-128 chars)"
}
```

Response 201:
```json
{
  "user": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com",
    "display_name": null,
    "avatar_url": null,
    "identity_level": "user",
    "created_at": "2026-07-17T00:00:00Z"
  },
  "token": "eyJhbGciOiJI..."
}
```

Errors: 409 (username/email 重复), 400 (参数校验失败)

#### POST /api/auth/login

Request:
```json
{
  "email": "string",
  "password": "string"
}
```

Response 200:
```json
{
  "user": { "id": 1, "username": "alice", "email": "alice@example.com", "identity_level": "user" },
  "token": "eyJhbGciOiJI..."
}
```

Errors: 401 (邮箱或密码错误)

#### POST /api/auth/forgot-password

Request:
```json
{
  "email": "string"
}
```

Response 200:
```json
{
  "message": "如果该邮箱已注册，重置指引已发送。"
}
```

> Phase 1 不实际发送邮件，返回固定提示防用户枚举。

#### POST /api/wallet/bind

Headers: `Authorization: Bearer <token>`

Request:
```json
{
  "chain_type": "ethereum",
  "wallet_address": "0x..."
}
```

Response 201:
```json
{
  "id": 1,
  "user_id": 1,
  "chain_type": "ethereum",
  "wallet_address": "0x...",
  "verified": false,
  "verified_at": null
}
```

Errors: 401 (未登录), 409 (已绑定相同地址), 400 (地址格式无效)

### 5.4 钱包地址校验规则 (Phase 1)

- Ethereum: 匹配 `/^0x[a-fA-F0-9]{40}$/`
- Solana: 匹配 `/^[1-9A-HJ-NP-Za-km-z]{32,44}$/`
- 不做链上验证（TriChain 未上线）

## 6. 鉴权方案

### Phase 1 L0: JWT 自包含

- 签发：login/register 成功时返回 JWT，payload 含 `{ sub: user.id, iat, exp }`
- 过期：24 小时
- Secret：环境变量 `JWT_SECRET`（Phase 1 本地开发用 .env，生产用 K8s Secret）
- 验证中间件：`auth.ts` 解析 Bearer token → 注入 `req.userId`

### Phase 2 演进路径

- 引入 TriGateway 作为统一 Auth Gateway（OAuth 2.0 / OIDC）
- TriMem JWT → TriGateway-issued access token
- 支持社交登录（微信/抖音/X/Discord）→ TriMem 关联 social_bindings

## 7. 安全基线

| 措施 | 实现 |
|------|------|
| 密码哈希 | bcrypt, 12 rounds，不可逆 |
| SQL 注入防护 | Knex.js 参数化查询（禁止字符串拼接 SQL） |
| JWT 安全 | 签名验证 + 过期检查；secret 不入库 |
| 输入校验 | Zod schema 验证所有请求体 |
| 用户枚举防护 | forgot-password 返回统一提示，不泄露邮箱是否注册 |
| 密码长度 | 最小 8 字符，最大 128 字符 |

## 8. 技术风险与缓解

| 风险 | 缓解 |
|------|------|
| SQLite → PostgreSQL 迁移 | Knex.js 统一 migration 层；Phase 2 仅改 connection config + 重跑 migration |
| JWT 无状态无法主动失效 | Phase 1 24h 短过期；Phase 2 引入 refresh token + 黑名单 |
| 钱包地址无链上验证 | 明确标记 verified=false，仅格式校验；Phase 2 TriChain 上线后补链上验证 |
| 单点身份 SSOT 故障 | Phase 2 引入 TriGateway 做路由层 + TriMem 读写副本 |

## 9. 依赖模块接口约定

| 依赖方 | 接口 | 方向 |
|--------|------|------|
| TriOPC | 审核结果回调 TriMem API（用户升级） | TriOPC → TriMem |
| TriGateway | 社交账户绑定写 TriMem DB | 待定（Phase 2） |
| TriPilot | 注册/登录/设置页面 | TriPilot → TriMem API |
| TriCompany | 员工 NFT 桥接 | Phase 2 |

## 10. Sources

- `docs/registry/product-state.md` — CPO 产品真源 (2026-07-16)
- `ET-20260717-001.trimem-activate.json` — W29 CTO 工程任务单
- `TriMetaverse/docs/三元宇宙架构与模块说明.md`
