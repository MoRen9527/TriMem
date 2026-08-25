# TriMem Agent Rules

## Module Role

- TriMem 预留为用户系统模块。
- 当商业模式涉及用户体系、身份绑定、区块链身份关联、数据库设计时，需要考虑本模块。

## Current Status

- Phase 1 L0 已交付（2026-07-17）：auth + wallet REST API，16 tests passing。
- 见 `docs/engineering/STATE.md`、`docs/registry/code-state.md`。

## Strategy Delegation

- 总商业模式、当前商业实验、TriMem 是否进入当前路径，先咨询 `TriMetaverse/BusinessStrategy`。

## Current Registries

- `TriMemBusinessStrategyRegistry`
- `TriMemProductRegistry`
- `TriMemCodeRegistry`

当前 registry agent canonical discovery 位于 `TriMem/.github/agents/`。同名中央 discovery 文件不应在 `TriMetaverse/.github/agents/` 并行保留；中央只通过 manifest 和 registry closeout 工作流路由本模块 registry。

## Update Discipline

- 禁止虚构数据库结构、身份流程或进度状态。
