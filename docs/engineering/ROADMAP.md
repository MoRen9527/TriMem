# TriMem 技术路线图

> 最后更新：2026-07-17
> Owner：ChiefTechnologyOfficer（小狄）

## Phase 1 L0: 核心身份 API (W29, due 2026-07-18)

- 技术栈选型 + 工程骨架初始化
- 数据库建表：users, wallet_bindings
- REST API：注册/登录/密码找回 + 钱包绑定
- 测试：单元 + 集成 + smoke
- 交付物：可本地运行的身份 API

## Phase 1 L1: 用户画像 + 社区晋级 (W30, 规划中)

- 用户资料编辑 API（display_name, avatar_url）
- social_bindings 建表
- 社区成员自动升级逻辑（首次收币触发）
- TriStaciss 代币发放 → TriMem 回调对接

## Phase 1 L2: OPC + 社交 + 工具关联 (W31-W32, 规划中)

- 营业执照上传 + OPC 审核流程
- social_bindings CRUD API
- code_tool_links 代码工具可选关联
- TriOPC 审核回调接口对接

## Phase 2: TriChain 链上迁移 (待定)

- SQLite → PostgreSQL 生产切换
- 代币/股权/NFT 从 DB 记账迁移至 TriChain
- JWT → TriGateway OAuth 鉴权升级
- NFT 身份铸造

## Sources

- `DESIGN.md`
- `docs/registry/product-state.md` (CPO)
