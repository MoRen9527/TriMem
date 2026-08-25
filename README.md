# TriMem

TriMem 是 TriMetaverse 生态的**统一用户中枢**，承载全平台用户身份、账户、资产和权限数据。一账户贯通全部模块。

- **模块定位**：用户系统模块（身份数据 SSOT）
- **当前状态**：Phase 1 L0 工程落地中 (2026-07-17)
- **技术栈**：Node.js + TypeScript + Express + Knex.js + SQLite → PostgreSQL
- **CPO 产品真源**：`docs/registry/product-state.md`
- **CTO 技术设计**：`docs/engineering/DESIGN.md`

## 快速开始 (Phase 1 L0)

```bash
npm install
cp .env.example .env    # 编辑 JWT_SECRET
npx knex migrate:latest  # 建表
npm run dev              # 启动开发服务器 (http://localhost:3000)
npm test                 # 运行测试
```

## 文档索引

| 文档 | 说明 |
|------|------|
| `docs/registry/product-state.md` | CPO 产品设计真源 |
| `docs/registry/code-state.md` | CTO 代码状态跟踪 |
| `docs/registry/business-state.md` | 商业模式状态 |
| `docs/engineering/DESIGN.md` | 技术设计 |
| `docs/engineering/STATE.md` | 工程进度 |
| `docs/engineering/ROADMAP.md` | 技术路线图 |
