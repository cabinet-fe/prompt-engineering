# prompt-engineering

面向 AI Agent 的提示词工程仓库，两大件：

- **技能（`skills/`）** 共 20 个，涵盖工程流程、语言与框架、角色和实用工具。每个技能的入口是 `SKILL.md`。
- **文档库引擎（docs-server）**：企业内部库文档检索系统。中心 Go 服务（`docs-server/`）用 SQLite FTS5 建全文索引，零依赖推送脚本（`scripts/push-docs.mjs`）把库文档整库推上去；配套 `docs-gen`（库维护者：生成、同步、推送文档）与 `docs-search`（库使用者：一个技能检索所有库）两个技能。

门户站点（报刊风）：<https://cabinet-fe.github.io/prompt-engineering/>，源码在 `docs/`。

下文介绍技能的选择、安装和使用。具体执行规则以各技能的 `SKILL.md` 和随附的 `references/` 为准。

## 安装技能

```bash
npx skills add cabinet-fe/prompt-engineering
npx skills add cabinet-fe/prompt-engineering --list          # 列出再挑
npx skills add cabinet-fe/prompt-engineering --skill settle rush
npx skills add cabinet-fe/prompt-engineering --skill docs-search
npx skills add cabinet-fe/prompt-engineering -g              # 装到所有项目
```

`settle` 可单独使用。`rush` 依赖 `settle` 提供的任务状态规范和需求澄清能力，请将两者安装在同一目录下。`rush` 还可按需复用 `review` 和 `git-commit`。`setup` 可选。

## 怎么选

| 情况 | 走法 |
| --- | --- |
| 日常开发、改 Bug | 直接对话，按仓库约定更新受影响的已有文档 |
| 建立项目上下文、校准文档或增加子包地图 | [setup](skills/engineering/setup/SKILL.md)，如 `setup 校准已有文档` |
| 确定需求边界与验收条件 | [settle](skills/engineering/settle/SKILL.md)，结论存为任务状态，可续谈或交给 rush |
| 把开发交给子代理，或从上次进度继续 | [rush](skills/engineering/rush/SKILL.md)，单个功能也能用 |
| 独立审查现有改动 | [review](skills/engineering/review/SKILL.md)，如 `review main`，只读 |

## 用 rush 开发与接手

在支持子代理的宿主中输入 `rush 让订单列表支持状态筛选，清空后恢复全部`。主会话确认目标并给出任务标识；多阶段大需求可列粗粒度里程碑自动连续推进。宿主支持时，子代理从空白对话开始，只接收本次任务所需的决定、范围和验收条件。独立任务可并行，共享文件由一人集成。主会话收取摘要，安排独立评审，在所有写入结束后完成整体验收。

每个任务只在本地保留一份 `.agents/cooking/<feature>/state.md`，由 settle 与 rush 共用：先用 `settle <需求>` 收敛需求，再用 `rush <feature>` 接着开发。例如标识为 `order-filter` 时，在同一工作区的新会话输入 `rush order-filter`。主会话先核对分支、实际代码、已有改动和验证结果，再分配剩余工作。记录不随 Git 同步，也不会自行缩短当前对话。

里程碑评审或整体验收通过且改动归属明确时，主会话默认执行本地提交（不自动推送；存在归属不清的原有改动或用户要求不提交时跳过）。交付后保留本地状态。详见 [子代理交接](skills/engineering/rush/references/delegation.md) 和 [跨会话恢复](skills/engineering/settle/references/state.md)。

## 文档库引擎

部署服务、推送文档、接入检索三步，见 [docs-server/README.md](docs-server/README.md)。

## 目录

```text
skills/     技能源码：engineering / langs / frameworks / roles / tools
docs-server/ docs-server 文档服务（Go）
scripts/    push-docs.mjs 推送脚本（单文件零依赖推送脚本，与 docs-gen 内置脚本一致）
docs/       报刊风门户站点（GitHub Pages）
```

## License

[MIT](LICENSE) © 前端小分队
