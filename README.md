# 瞬刻摄影工作台 · Stillmark

[English](README.en.md) · [功能与技术简介](overview.md) · [产品总纲](PRODUCT.md) · [更新日志](CHANGELOG.md) · [开源协议](LICENSE)

> 定格一瞬，刻下永恒。Freeze the moment. Leave a mark.

Stillmark 是一款面向独立摄影师与小团队的本地优先摄影策划与现场执行工作台。它把灵感、参考图、分镜、日程和客户文档放在同一条工作链上，让你用最低的策划成本获得现场执行确定性，同时保留创作自由。

- **本地优先**：项目与图片保存在浏览器本机，核心流程无需账户、联网或模型服务。
- **一条链走到底**：分镜是中枢，排程、通告单、提案与执行手册都从同一份数据生成。
- **可迁移**：以用户主动传输的 ZIP 资产包在设备间交接；不依赖云同步。
- **AI 友好**：任务提示词可由你审查和复制，外部 Agent 通过公开文件契约生成可导入内容；应用本身不自动调用模型。

**v11.1.9**（当前）｜2026-12-13 发布。桌面、平板与手机浏览器可用；完整变更见 [更新日志](CHANGELOG.md)，当前状态与验收边界见 [功能与技术简介](overview.md)。

## 快速开始

- **电脑**：下载 [shotflow.html](shotflow.html)，用现代浏览器打开即可，无需安装。
- **手机**：将 [shotflow-app/](shotflow-app/) 部署到 HTTPS 静态托管；iOS Safari 用「添加到主屏幕」，Android Chrome 用「安装应用」。首次联网加载后可离线使用。
- **数据与备份**：设置 → 数据与备份可导出备份；换设备或清除站点数据前请先备份。

## 它解决什么

策划阶段常见的问题是：灵感、参考图、镜头清单、拍摄日程和客户文档散落在不同工具里，现场还要重复查找和确认。Stillmark 用一份本地数据把这些环节串起来：

1. 从灵感和参考图出发，整理概念、情绪板与场景。
2. 以分镜为核心安排镜头、时长、机位、光线与执行备注。
3. 由排程引擎派生时间表，标记冲突并可整体重排；多日项目按天管理。
4. 输出客户提案、拍摄通告单和执行手册；多日文档可按天打印或一次出完。
5. 现场用深色全屏模式逐项完成、跳过或标记补拍。

随拍、写真、专业与自定义模式只控制模块显示，不改动数据；切换不会丢失内容。

## 文档入口

- [功能与技术简介](overview.md) — 产品流程、数据模型、当前状态与验收边界
- [产品总纲](PRODUCT.md) — 产品范围与设计原则
- [资产包规范](docs/asset-pack-format.md) — ZIP 容器、字段与容量边界
- [Agent 操作指南](docs/agent-guide.md) — 外部 Agent 如何生成资产包并完成导入
- [更新日志](CHANGELOG.md) — 逐版本变更记录
- [开发者说明](CONTRIBUTING.md) — 构建、测试与贡献流程

## 面向 AI 与自动化

Stillmark 不以内置模型或隐藏接口方式工作。给外部 Agent 的入口只有三样公开材料：

- 可复制的任务提示词（设置页可查看、编辑，正文版本化于 [generate-shoot-plan-v3.md](docs/agent-tasks/generate-shoot-plan-v3.md)）；另有把灵感展开成 6–8 条分镜系列的 [v4 增强版](docs/agent-tasks/generate-shoot-plan-v4.md) 和上游的 [创意挖掘提示词](docs/agent-tasks/idea-exploration-prompt.md)，均为可选、需手动复制；
- 机器可读的 [capabilities.json](capabilities.json) 与公开 [Schema](schemas/)；
- 标准 ZIP 资产包与正常导入界面（预览、确认后写入）。

所谓「无头」能力即这套文件契约：Agent 产出包，应用负责校验与导入。应用没有生产模型服务、没有 HTTP API，也不会自动读取项目或上传数据。详见 [Agent 指南](docs/agent-guide.md) 与 [AI 任务契约](docs/ai-contract.md)。

## 边界与许可

Stillmark 不是影视排产、实时协作、合同收款或后期编辑平台；日照为近似值，仅供参考。示例项目只读，可复制为自己的项目。MIT License © 2026 Stillmark-服雲。
