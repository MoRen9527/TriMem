# TriMem Code State

> 最后更新：2026-07-17 | 对应 Phase 1 L0 | 更新人：CTO 小狄

## Repository Map

| 目录/文件 | 状态 | 说明 |
|---|---|---|
| `src/index.ts` | ✅ 已创建 | Express 入口，组装 middleware + routes |
| `src/config.ts` | ✅ 已创建 | 环境变量加载 |
| `src/types/index.ts` | ✅ 已创建 | User / UserResponse / WalletBinding |
| `src/db/knex.ts` | ✅ 已创建 | Knex 实例（SQLite） |
| `src/db/migrations/` | ✅ 2 个迁移 | 001_create_users + 002_create_wallet_bindings |
| `src/middleware/auth.ts` | ✅ 已创建 | JWT 验证中间件 |
| `src/middleware/error-handler.ts` | ✅ 已创建 | 统一错误处理 |
| `src/modules/auth/` | ✅ 3 文件 | schema + service + routes |
| `src/modules/wallet/` | ✅ 3 文件 | schema + service + routes |
| `tests/` | ✅ 3 文件 | auth / wallet / integration |
| `package.json` | ✅ | 依赖声明 |
| `tsconfig.json` | ✅ | TypeScript 严格模式 |
| `knexfile.ts` | ✅ | Knex 配置 |
| `jest.config.ts` | ✅ | Jest 配置 |
| `.env` / `.env.example` | ✅ | 本地开发配置 |
data/ = 开发期本地库目录，不入版本控制、不进 release；生产库在 DB_PATH（J8：/var/lib/tri/trimem/）——CR TriMEM 件① 2026-12-13
| `docs/engineering/DESIGN.md` | ✅ | 技术设计真源 |
| `docs/engineering/STATE.md` | ✅ | 技术状态 |
| `docs/engineering/ROADMAP.md` | ✅ | 技术路线图 |

## Current Code Health

- **测试**：16/16 全量通过（auth 9 + wallet 7 + integration 1）
- **编译**：TypeScript 无类型错误
- **迁移**：2 个 migration 已在 development 环境成功执行
- **API 端点**：
  - `GET /api/health` — 健康检查
  - `POST /api/auth/register` — 注册
  - `POST /api/auth/login` — 登录
  - `POST /api/auth/forgot-password` — 密码找回（Phase 1 不实际发邮件）
  - `POST /api/wallet/bind` — 钱包绑定（需 JWT）
- **已知限制**：SQLite（Phase 1）→ PostgreSQL（Phase 2）；wallet.get 路由未暴露；wallet.verified 未实现链上验证

## Change Tracking Baseline

- 初始化事件：2026-07-17，CTO 小狄完成 Phase 1 L0 工程骨架，从零代码占位到可运行 REST API
- 后续变更应在 `docs/engineering/STATE.md` 和本文件同步更新

## Git Health

- 所有新文件尚未提交（untracked）
- 建议提交：`feat: TriMem Phase 1 L0 init — auth + wallet API, 16 tests passing`

## Quality Risks

- SQLite 与 PostgreSQL 的 SQL 差异（迁移语法兼容性）
- jsonwebtoken v10 类型变更（已适配 `as unknown as` 和秒级 expiresIn）
- Phase 1 无 CI/CD、无 Docker、无 rate limiting
- wallet 路由仅暴露 POST /bind，GET 路由待补充

## Sources

- `../../AGENTS.md`
- `docs/engineering/DESIGN.md`
- `docs/engineering/STATE.md`
- ET-20260717-001 工程任务单
