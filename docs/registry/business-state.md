# TriMem Business State

## Registry Role

- 本文件是 `TriMem` 的 business registry 工作层。
- `TriMem` 的 `product-state.md` 与 `code-state.md` 默认应以本文件作为业务上游约束。

## Module Business Role

- `TriMem` 预留为用户系统模块，负责未来用户体系、身份绑定、数据库设计与账户关系承接。

## Current Default Business Position

- 当前默认定位是用户系统与身份层的结构预留模块。
- 在未来跨端复用用户凭证这一方向上，`TriMem` 更适合作为凭证目录与授权关系中枢的候选模块，而不是现在就被写成现役原始密钥托管仓。

## Boundary Notes

- 当前仓库仍是占位状态；在真实 schema、README 或实现出现前，所有能力都应保持 `待初始化`。
- 涉及用户凭证复用、身份流程和数据库结构时，仍需先回到中央 `BusinessStrategy` 确认是否进入当前主线。

## Sources

- `../../AGENTS.md`
- `./product-state.md`