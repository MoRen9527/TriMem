# TriMem Product State

> 最后更新：2026-07-16（CPO 路由包 15 项裁决回填）
> Owner：ChiefProductOfficer（小乔）
> 裁决来源：`TriMetaverse/docs/workflow/operating-records/2026-W29/cpo-product-routing-package.md`

## Module Overview

`TriMem` 是 TriMetaverse 生态的**统一用户中枢**，承载全平台用户身份、账户、资产和权限数据。一账户贯通以下全部模块：

| 模块 | 用户场景 | 身份层 |
|------|---------|--------|
| TriPilot / vscodium | PC 端 AI 助手 + 插件开发 | 同一用户 |
| TriMobile | 移动端入口 | 同一用户 |
| TriTraining | AI 培训学习晋级、获取奖励 | 同一用户 |
| TriAvatar | 数字形象 | 同一用户 |
| TriStaciss | Token Key 发放 | 同一用户 |
| TriMC | 云端 Agent 调度 | 同一用户 |
| TriLC | 本地 CLI 执行 | 同一用户 |
| TriOPC | OPC 商户系统 | 同一用户（含营业执照验证） |
| TriGateway | 社交账户绑定 | 同一用户可绑定多社交账户 |
| TriCompany | 赛博公司 CEO 身份 | 同一用户 + NFT 身份锚定 |
| TriChain / TriWeb4 | 钱包 / 区块链账户绑定 | 同一用户绑定私钥/钱包地址 |

**唯一例外**：TriCode glue 层下的代码工具（opencode / claude code / codex / zcode / copilot 等）允许用户使用各自工具独立账户登录，不与 TriMem 主账户强制绑定。

## Current Product Scope（CPO 裁决 #1-#6, #8）

### 用户四层晋级模型

```
注册用户 → 社区成员 → OPC → 股东
  │          │         │       │
  │          │         │       └── 持有 TriMetaverse 项目/主体公司股权或数字货币
  │          │         │
  │          │         └── 提交营业执照，可开发并发布 AI 应用到 PC/Web/Mobile
  │          │
  │          └── 获得 TriMetaverse 平台数字货币，拥有投票治理权
  │
  └── 注册即获得 TriMem 账户
```

晋级逐级不可跳跃。注册用户和社区成员获得的数字货币和股权归属于 TriMetaverse 项目及其关联主体公司。

### 晋级触发条件（裁决 #2）

| 晋级 | 触发方式 | 条件 | Phase |
|-------|---------|------|-------|
| 注册用户 → 社区成员 | **自动** | 首次收到平台奖励（完成培训/任务奖励/空投等任一来源） | Phase 1 |
| 社区成员 → OPC | **手动** | 提交营业执照 + 平台审核通过 | Phase 1 |
| OPC → 股东 | **阈值自动** | 持有 TriMetaverse 平台代币达最低股权门槛 | Phase 2 |

### 数据存储边界：DB vs 链上（裁决 #1）

| 数据类别 | Phase 1（当前） | Phase 2（TriChain 上线后） |
|----------|----------------|--------------------------|
| 用户基础信息（用户名/邮箱/密码/注册时间） | TriMem DB | 不变 |
| 钱包地址绑定 | TriMem DB（记录绑定关系） | DB + 链上验证 |
| NFT 元数据 | 链下（IPFS/DB），DB 存引用哈希 | 链上 NFT + 链下扩展元数据 |
| 身份级别（user/community/opc/shareholder） | TriMem DB + 审计日志 | 不变（DB 为主，链上为辅） |
| 营业执照数据 | TriMem DB（加密存储） | 不变 |
| 代币/Token 余额 | DB 记账（内部账本） | 迁移至 TriChain，DB 保留缓存 |
| 股权记录 | DB 记账（内部账本） | 迁移至 TriChain，DB 保留缓存 |

### 数据库 Schema 首版范围（裁决 #6）

**Phase 1 L0-L1 建表清单：**

```
users
  id, username, email, password_hash, display_name, avatar_url,
  identity_level(enum: user/community/opc/shareholder),
  created_at, updated_at

wallet_bindings
  id, user_id(FK→users), chain_type, wallet_address, verified, verified_at

social_bindings
  id, user_id(FK→users), platform, platform_user_id, platform_username, bound_at
```

**Phase 1 L2 追加：**

```
business_licenses
  id, user_id(FK→users), license_number, company_name, document_url,
  status(pending/approved/rejected), reviewed_by, reviewed_at, created_at

code_tool_links
  id, user_id(FK→users), tool_name, tool_account_id, linked_at

token_ledger（Phase 2 前 DB 记账过渡）
  id, user_id(FK→users), token_type, amount, transaction_type, description, created_at
```

### TriCode 多工具独立登录策略（裁决 #3）

```
TriMem 账户 ←──可选关联──→ opencode 账户
            ←──可选关联──→ Claude Code 账户
            ←──可选关联──→ Codex 账户
            ←──可选关联──→ zcode 账户
            ←──可选关联──→ Copilot 账户
```

- 各工具维护自身认证，TriMem **不作为**工具侧的 Auth Provider
- TriMem 提供"关联工具账户"功能：用户主动在 TriPilot 设置中绑定
- 关联行为**非强制**——不关联不影响工具正常使用
- 关联后解锁：跨工具用量统计面板、统一 Token 消耗视图

### TriGateway 社交账户绑定模式（裁决 #4）

- 一个 TriMem 账户可绑定多个社交平台账户（微信/抖音/X/Discord/Telegram 等）
- 同一社交平台内，一个社交账户只能绑定一个 TriMem 账户（防刷）
- 绑定后支持：社交登录、社交渠道用户来源追踪、跨平台统一用户画像

### TriOPC 与 TriMem 用户模型对接（裁决 #8）

OPC 升级流程嵌入 TriMem 晋级体系：

```
用户 → TriPilot 点击"申请 OPC" → TriMem 校验当前级别=community
     → 上传营业执照 → TriMem 存储 + 创建 business_license 记录(status=pending)
     → TriOPC 审核服务轮询 pending → OCR 校验 → 人工复核
     → TriOPC 返回审核结果 → TriMem 更新：
         - 通过：identity_level → opc, business_license.status → approved
         - 拒绝：business_license.status → rejected, 附拒绝原因
     → 通知用户结果 + 解锁 OPC 面板（通过时）
```

接口约定：TriOPC 审核结果回调 TriMem API，TriMem 负责写回身份级别。**TriOPC 不直接写 TriMem 数据库**——TriMem 是身份数据 SSOT。

### TriCompany 员工 NFT 桥接（裁决背景）

两个独立域，双向 NFT 锚定：

| | TriCompany 域（内部） | TriMem 域（平台） |
|---|---|---|
| **主体** | 赛博公司岗位员工（CPO/CTO/CEO/小贾等） | 平台参与者（用户/社区成员/OPC/股东） |
| **身份来源** | 岗位职责 + 授权矩阵 | 注册 + 晋级 + 持有资产 |
| **NFT 身份** | ✅ 员工有私钥+钱包+NFT身份 | ✅ 用户绑定钱包+NFT身份 |
| **权限逻辑** | 岗位权限（公司治理） | 资产权限（平台参与） |

两个域**不可复用同一数据模型**，但双方通过 TriChain NFT 做身份锚定构成桥接层。

### MVP 用户故事优先级（裁决 #5）

| 优先级 | 用户故事 | 所属 Phase |
|--------|---------|-----------|
| **P0** | 注册/登录（含密码找回） | Phase 1 L0 |
| **P0** | 钱包地址绑定（记录绑定关系） | Phase 1 L0 |
| **P1** | 基础用户资料（昵称/头像/简介） | Phase 1 L1 |
| **P1** | 社区成员自动升级（首次收币触发） | Phase 1 L1 |
| **P2** | 营业执照上传 + OPC 升级审核 | Phase 1 L2 |
| **P2** | 社交账户绑定（1:N） | Phase 1 L2 |
| **P2** | 代码工具账户可选关联 | Phase 1 L2 |
| **P3** | 股东身份跟踪 | Phase 2 |
| **P3** | NFT 身份铸造 | Phase 2 |

## Current Progress

- 模块仓库已建立（`TriMem/`），含根级 `AGENTS.md` 和 registry 工作文档
- CPO 产品设计已完成（2026-07-16），含完整四层晋级模型、DB schema 首版范围、跨模块对接接口
- **待 CTO 接手**：数据库建表（6 张 L0-L1 表）、模块初始化（README.md / 工程骨架）

## Bug And Gap State

- Phase 1 TriChain 未运行，代币/股权/NFT 以内部账本起步，Phase 2 迁移
- 营业执照审核流程中的人工复核环节待设计（依赖 TriOPC 源码吸收）
- 社交登录 OAuth 集成未开始
- 员工 NFT 与用户 NFT 的桥接协议 Phase 2 才启动

## Cross-Module Dependencies

| 依赖模块 | 关系 | 状态 |
|----------|------|------|
| TriOPC | 营业执照审核回调 TriMem API | FREEZE（待源码） |
| TriGateway | 社交账户绑定写 TriMem DB | 待初始化 |
| TriPilot | 注册/登录/设置入口 | 已有基础 |
| TriChain | Phase 2 链上迁移 | 待启动 |
| TriCompany | 员工 NFT 桥接 | Phase 2 |
| TriStaciss | 代币发放触发社区成员升级 | 已有基础 |

## Architecture State

- 当前为关系型数据库（PostgreSQL 候选）+ REST API 形态
- TriMem 是身份数据 SSOT——所有身份变更必须由 TriMem 仲裁，其他模块通过 API 读写
- 未来 Phase 2 引入 TriChain 作为链上资产真源，DB 保留为缓存层

## Sources

- `CPO 路由包裁决 #1-#6, #8` — `TriMetaverse/docs/workflow/operating-records/2026-W29/cpo-product-routing-package.md`
- `../../AGENTS.md`
- `TriMetaverse/docs/三元宇宙架构与模块说明.md`
