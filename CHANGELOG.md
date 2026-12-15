# 瞬刻更新记录

## Studio 10 · 归档修正

- 「打包项目」直接保存策划原文、客户、地点、分镜、场景、备注、预算和参考图。分镜包也保留所选分镜原文。向外部工具分享仍使用「导出所选」。
- 回导时仅重名才加后缀，不覆盖原件。旧包若已经清空文字，预览会提醒从原项目重新打包。
- 实拍与对照短评仍使用工作台完整备份。

## Studio 09 · 体验版

- 「打包项目」导出的 ZIP 可从首页或项目管理直接回导。默认脱敏，本人迁移可勾选「保留原文」。
- 在项目中点「从灵感簿选」，搜索、多选后加入分镜或情绪板。取消回到原处，没定日期也能加分镜。
- 客户提案可切换画册留白、电影海报和设计简报。前两款可手选情绪板图片，导出沿用预览选择。

## Studio 08 · 体验版

- 交换包根目录只有一份 JSON 时允许自定义文件名，导出仍使用 `pack.json`。多清单会明确提示，不猜测选哪一个。
- 没有日期时先保留分镜顺序，不把空时间当作冲突。导入预览可选日期，也可稍后在项目中设置。首日会自动安排未定分镜；多日项目保留原有日期。旧项目可用「排入首日」补空缺。
- 项目管理支持跨列拖动、阶段选择和撤销。只读示例和打包模式不移动。
- 通过拍摄地区选择城市，精确坐标按需展开。时间换算在后台处理。

## Studio 07 · 体验版

- 只需打开 `Stillmark.html`。本地入口和静态部署使用同一份构建，旧体验版和覆盖式源码保留在 Git 历史中。
- 首页「导入」与项目管理「导入交换包」共用同一个窗口。`stillmark/1` 供外部工具交换；工作台原生备份和项目归档单独选择。
- 为选集隐私、跨浏览器配置恢复、原生归档入口增加浏览器回归。旧看板测试从创作首页进入项目管理。

## Studio 06 · 本地体验版

- 灵感簿、随拍和正式项目都能导出选集。先看清字段与缩略图，再下载 JSON 或带图 ZIP。
- 「成片对照」新增「准备复盘」。是否附图、是否带短评分开选择。
- 两种提问分别接收分镜计划与新灵感。确认后追加，保留原作。
- 新增《雨停以后》练习、文件接口说明、中英文简介和路线图。

## 此前的 Studio 预览

首页从记录一张画面开始，逐步加入灵感整理、转入项目、现场逐镜拍摄和成片对照。Studio 05 引入 `stillmark/1` 交换格式和离线打包工具。

## 上游工程记录

以下保留原工程版本号，Studio 编号仅用于区分体验包。

## [v11.1.9] - 2026-12-13

修复全局审查发现的两个 P0：默认脱敏泄露客户隐私、跨项目撤销写入错项目。运行时代码有变，升级 SW 缓存让已装设备拿到修复。

- **脱敏改为字段级白名单**：`redactForAgentPack` 只保留结构、排程与图片依赖，清空项目名/客户/工作室/地点坐标/预算/笔记待办清单，以及分镜/场景/日程文字、概念文案、素材标签、情绪板文字。此前黑名单只删顶层几项，客户名/住址/电话/亲密主题会残留在「已脱敏」包中。`targetHint` 去标识化；导出 toast 明确标注 `[已脱敏]` / `[未脱敏·原文]`；设置页与 Agent 指南同步写清清空范围与仍会外发项。
- **修跨项目撤销**：`delNode` 撤销闭包捕获项目 id 并加守卫，切到别的项目后撤销不再把节点写进当前项目（对齐 `delShot`）。
- **版本门禁堵漏**：`verify-version` 从只查中文两文件扩展到 README/overview 中英四文件，英文版本漂移会拦截；修正 overview 中文盲测表述与 CHANGELOG 验证措辞。
- 逻辑测试新增 3 条脱敏隐私回归；E2E 新增 1 条跨项目撤销用例（68→69）。
- SW 缓存升级至 `shotflow-v11-1-9`。

验证：本地 9 项门禁通过（逻辑 156/156、构建/CSP/版本四文件/Schema/能力/部署副本/性能/同步/lint/格式），E2E 仅 `--list` 69 条（未实跑）；三引擎结果以 CI Actions 为准。脱敏反向用例确认姓名/住址/电话/门禁码/亲密主题不进入已脱敏包。

## [v11.1.8] - 2026-12-12

新增两段式 Agent 提示词工作流：先挖掘灵感，再封装资产包。应用内嵌默认提示词与运行时代码不变。

- 新增 `docs/agent-tasks/idea-exploration-prompt.md`：上游创意挖掘提示词（人机通用）。从一句话、片段或一张图出发，做挖掘、适配、展开、收敛，产出创作简报草稿；不调用工具、不产出资产包。
- 新增 `docs/agent-tasks/generate-shoot-plan-v4.md`：合并增强版任务提示词。整合 v3 创作原则、盲测双包交付与权限边界、资产包核心契约，并补全「灵感 → 系列分镜」方法（默认 6–8 条构成小系列），产出可直接复制使用。v3 仍是应用内嵌默认与盲测基准，v1/v2/v3 均未改动。
- 两份文档纳入 `sync-app.mjs` 同步清单，并更新 README（中英）、Agent 指南（中英）、盲测流程（中英）的入口说明。
- 逻辑测试新增 3 条文档契约断言；E2E 用例数不变（68 条）。

验证：本地 9 项门禁通过（逻辑 153/153、构建/CSP/版本/Schema/能力/部署副本/性能/同步/lint/格式），E2E 仅 `--list` 68 条（本机无浏览器二进制，未实跑）；三引擎 E2E 结果以 CI Actions 为准。部署副本 28 文件一致。应用内嵌提示词仍为 v3，SW 缓存无需变更。

## [v11.1.7] - 2026-12-05

修正多日文档合并输出的重复内容，并升级 Service Worker 缓存。

- 「全部一次」输出时，提案中的情绪板、概念、报价以及手册/通告单中的项目级内容只输出一次；拍摄日期安排仍逐日列出。
- 「每天一份」保持每份包含完整项目级内容和报价。
- Service Worker 缓存升级至 `shotflow-v11-1-7`，避免已安装设备继续使用旧的文档生成器。

验证：构建、版本、Schema、能力声明、部署副本、lint、格式与差异空白校验通过；未运行测试套件。

## [v11.1.6] - 2026-12-04

导入、排期与多日文档修复；业务数据契约、Schema 与存储结构不变。

- 导入：词表外的 `position` / `light` 原样保留，在编辑面板标为「自定义」而非空白；导入预览列出非词表值供确认。
- 批量排期：批量栏可直接新建拍摄日，设日期与派生排程在同一步完成，无需先去别处建日期再回来选。
- 多日文档：通告单、提案、执行手册按每个拍摄日生成（不再只出首日），并提供「每天一份 / 全部一次」输出切换。每天一份时，每份包含项目级内容和报价；合并输出时，情绪板、概念、器材/场景等项目级内容与报价只出现一次，各拍摄日的安排仍逐日列出。更换参考图遇到重复图只显示右上角单字提示「重」，不拒绝、不换位。
- 持久化：无日期的历史日程节点回填到首个拍摄日，已有分镜/节点的日期注册进 `shootDates`；超范围时长不再被静默改写，删场景时清除分镜引用。
- 构建：换行形态不再影响产物与契约校验（仓库内 `.gitattributes` 钉 LF）。
- Service Worker 缓存升级至 `shotflow-v11-1-6`，已安装设备更新后立即拿到新版本。

验证：CI 全绿（三引擎 E2E）、本地 Chromium E2E 67/67、逻辑 148、构建/CSP/版本/Schema/能力/部署副本/注入/性能/同步/lint 全绿。

## [v11.1.0] - 2026-12-03

工作台视觉改进（U1–U6 第一轮），业务数据、排程、导入导出与持久化逻辑不变。

- 看板四项统计独立成卡，项目列标题、计数与卡片层次更清楚；统一边框、阴影与间距的数量。
- 项目页、情绪板、分镜、日程、清单与设置页的卡片状态、悬停反馈和窄屏布局保持一致；窄屏下标题、参考图与操作分行呈现，避免横向溢出。
- Safari ZIP 导入问题确认由浏览器缓存引起（浏览器更新后恢复正常），导入器无需改动；路线图已关闭该项。
- 新增 `docs/ui-improvement-roadmap.md`，记录评估依据与已完成项。
- Service Worker 缓存升级至 `shotflow-v11-1`，确保已安装设备更新后立即拿到新样式。

验证：CI 7/7 全绿（三引擎 E2E）、本地 Chromium E2E 63/63、逻辑 146、构建/CSP hash/版本/Schema/部署副本/注入回归/性能/lint 全绿。

## [v11.0.1] - 2026-11-27

外部 Agent 对接补齐（P1–P3）；应用核心行为与 SW 缓存不变（`shotflow-v11-0-prompt-editor`）。

- **能力声明**：新增由 `assetArchiveLimits()`、版本、Schema 清单生成的 `capabilities.json`，由 `capabilities:check` 防漂移，随 `shotflow-app/` 一起发布；CI 构建任务新增该门禁。
- **包契约扩展**：资产包数据 v1 新增可选 `packId` 与 `targetHint`。导入预览按提示预选目标但仍由用户确认；已导入 `packId` 会提示重复，不绕过用户决定。Schema 与公开文件同步更新，逻辑测试覆盖字段接受与未知字段拒绝。
- **只读校验**：看板新增「仅校验包」入口，执行生产导入器的全部文件级检查但不写入，输出可复制 JSON；新增 `npm run pack:validate -- <已解压目录>` CLI 诊断。
- **导入回执**：导入成功后给出可复制 JSON 回执（包 ID、摘要、项目/分镜新 ID、图片 key、时间），便于后续精确引用。
- **文档与提示词**：Agent 指南补充时间语义与脱敏说明；新增英文版指南、ZIP 规范、任务 v3 与盲测流程；提示词编辑器新增 SHA-256 指纹查看与带指纹的 `.md` 导出。
- **默认脱敏**：设置页新增开关，导出给 Agent 的资产包默认移除客户、工作室、地点与坐标、预算、备注、待办；完整备份不受影响。

验证：逻辑测试 146 项、`verify:build`（含 CSP 哈希）、`verify:version`、`schemas:check`、`capabilities:check`、`test:deploy`、perf、`sync:check`、lint、format:check 全绿；示例包 CLI 校验通过。

## [v11.0.0] - 2026-11-26

- 设置页新增独立 Agent 提示词审查与编辑器：查看完整默认提示词、自由修改、保存到本机、复制当前内容或恢复默认；未保存内容关闭时会提醒。
- 提示词修改只写入当前浏览器 `localStorage`，不进入项目数据、项目备份或反馈，不会自动调用模型、读取项目或追加隐藏提示。
- 策划生成任务提示词升级至 v3，明确尊重个人/私密/非传统创作意图，避免擅自假定发布用途；风险提示与场景相称并允许用户调整。
- 新增可复制的独立外部 Agent 盲测指令；应用构建直接嵌入版本化提示词文档，避免默认内容重复维护。
- 增加提示词编辑器保存、复制、重置与未保存关闭的浏览器回归；删除未使用的级联排程函数和旧 AI provider/sessionStorage 配置，保留已有标签建议的手动采纳路径。
- 应用版本升级为 11.0.0；Service Worker 缓存升级至 `shotflow-v11-0-prompt-editor`；IndexedDB schema 保持 v4。

## [v10.9.3] - 2026-11-24

Safari 实机反馈：编辑分镜或日程后提示保存失败。此热修复针对存储失败路径，不把尚未经实机复现的具体根因标记为已确认。

- 保留 IndexedDB 读写请求异常及事务错误，区分已提交后对账与实际写入失败。
- 对失效连接及部分瞬时存储错误重新打开连接，保持原始比较基线；真实冲突仍拒绝覆盖。
- 对象属性顺序不参与等值判断，数组顺序仍有意义。
- 配额/权限等不可直接重试的错误显示持久诊断与备份/重试入口；保存失败时暂停后台图库写入。
- 设置页显示保存状态；新增连接关闭、配额故障注入及真实落盘回归。
- SW 缓存 v10-18，数据库结构保持 v4。

## [v10.9.2] - 2026-11-24

- IndexedDB schema v4：姿势图库元数据独立索引，旧记录在升级事务内迁移，图片与元数据写删同事务。项目、图片和同步记录保留。
- 后台同步不再预热全部图片；重复读取合并，冷缩略图限量/限载荷/超时回收，当前项目引用保护，切换项目仅释放已确认落盘的非活动图片。
- 项目页签、参考图选择和分镜完成状态局部更新；看板键盘操作、参考图原生按钮、可访问名称及状态。
- SW 缓存 v10-17；严格 CSP 在独立分支开发，AI 第 09 批冻结。

## [v10.9.1] - 2026-11-24

SW 缓存 v10-16，数据库 schema 不变。

- 项目级事务三方合并、冲突草稿保护与跨页通知。
- 图库共享索引和统计、写入失效、分页、状态统一。
- 完整项目排序、键盘上下移动、撤销守卫、现场时区、弹窗焦点及基础 CSP。
- 六业务域源码拆分、拼接脚本 lint、补充浏览器回归、中英文 README 与简介。
- 第 09 批 AI 暂停。真实设备及剩余事项见 backlog。

## [v10.9.0] - 2026-11-24

按 PRODUCT.md 分批推进 01–08，保持离线、单文件与现有分镜中枢。

- 01：事务式持久化比较、冲突草稿保留、清空保护。不同项目跨页自动合并仍待优化。
- 02：备份快照与图片依赖校验、图片键重映射、原子导入。
- 03：整体重排预览与确认、撤销、时间锁定、溢出保留原日期。
- 04：拍摄地点 IANA 时区与日照计算、跨午夜边界；修复跨浏览器反馈测试。
- 05：随拍／写真／专业／自定义工作空间，隐藏模块不删除数据。
- 06：剪贴板与拖放导图、连续录入、分镜批量编辑、必拍及跳过/补拍、大图现场模式；暖纸色 UI、操作层级、触控与焦点优化。
- 07：收藏选择打包、素材追加导入、图片和场景依赖迁移，跨项目引用保留关系。
- 08：十项 AI 任务注册、上下文白名单、provider 契约、输出和引用校验、过期候选检查。生产 AI 关闭，尚无真实模型接入。
- SW 缓存更新至 v10-15；数据库 schema 保持 v3，备份 v4 新增独立素材包类型。

验证：新增逻辑与浏览器回归测试；以本版本实际 CI 状态为准。真实 iOS/Android 设备和剩余 P1–P2 项见 docs/backlog.md。

## [v10.8.2] - 2026-11-24

收藏入口位置统一。SW 缓存 `v10-13` → `v10-14`。

### Changed
- 「☆ 打开收藏」从 subbar 移到**每个可收藏页签的主操作行**，共 6 处（情绪板「上传精选图」前 / 分镜「添加分镜」前 / 日程「添加环节」前 / 清单首分区「添加」前 / 预算「添加」前 / 协作「添加」前）；概念页无收藏条目不渲染。清单页三分区共用首个入口（覆盖 scenes + items 两类，避免重复 id）。
- 抽取 `favPickerBtn()` 作为按钮样式与 onclick 的唯一真源（`btn-ghost btn-sm`），消除 6 处字面漂移风险。

### Verification
- E2E 18 项全绿（含按钮位置 DOM 断言）；逻辑 120 项 / perf / verify:version(10.8.2) / verify:build / sync:check / lint / format:check 全绿。

## [v10.8.1] - 2026-11-24

时长与交互微调。SW 缓存 `v10-12` → `v10-13`。

### Changed
- **默认时长统一 10 分钟**：示例分镜（v9 `buildDemoProject` 与 seed 的 20/30/40）与 migrate 的历史兜底 20 全部改为 10；时长下拉保留 15/20/30/45/60/90 供手动选择。
- **错开间隔统一 10 分钟**：`COPY_SHIFT_MIN` 5 → 10，复制分镜 / 引用收藏的时分字段 +10（跨小时取模），日期字段仍不动。
- **复制后延迟重排**：`copyShot` 仍不触发 `applyDay`（避免打断编辑），toast 引导「调整完成后点 ↻ 重新排程」；分镜页工具区新增「↻ 重新排程」按钮 → `rescheduleAllDays()` 对所有拍摄日各跑一次 `applyDay`（含自动跨日），仅在用户主动点击时执行。`toastResched(plan,allDays)` 新增可选参数以显示整体重排文案。
- **打开收藏按钮位置**：分镜页移到「添加分镜」旁、日程页移到「添加环节」旁（同 `btn-ghost btn-sm` 样式、`.row` gap 10px + align-items:center）；其余可收藏页签仍在 subbar 保留入口，concept 页不显示。

### Verification
- 逻辑测试 120 项、E2E 18 项（+2：按钮位置与整体重排）、perf、verify:version(10.8.1) / verify:build / sync:check / lint / format:check 全绿。

## [v10.8.0] - 2026-11-24

交互增强三连：复制分镜、收藏引用浮窗、全局 Esc 返回看板。SW 缓存 `v10-11` → `v10-12`（确保线上用户拿到新 UI），数据 schema 不变。

### Added
- **复制分镜**：分镜列表每条在收藏按钮后新增「⧉复制」——完整复制原分镜（name/date/duration/sceneId/position/light/refIds/note），新 id、`done/fav` 清零、`ord` 紧随原分镜之后（兄弟顺移一位）；时分字段（`slot`）统一 +5 分钟。刻意不触发 `applyDay`：`slot` 是本条排程结果，重排会覆盖 +5 分钟语义；与原分镜的时长重叠是「顺延 5 分钟」的预期结果，时间轴按既有规则标「重叠」。
- **打开收藏浮窗**：6 个可收藏页签（情绪板/分镜/日程/清单/预算/协作）在 subbar 新增「☆ 打开收藏」；浮窗挂 shell（不随页签重绘销毁），按 `favTypesForTab` 只列当前页相关类型（stuff→scenes+items，notes→notes+todos），标注来源项目与「本案」；每条「引用收藏」把源条目深拷贝进当前项目同类数组，id 重置、`fav/done` 清零、时分字段 +5 分钟，列表与浮窗即时刷新，支持连续引用。点遮罩 / 关闭按钮 / Esc 均可关。
- **全局 Esc 返回看板**：优先级链扩为 收藏浮窗 → refViewer → confirm → name → deploy → settings → 行内编辑 → 文档 → 拍摄日 → 返回看板；非看板页 `view=freshView(); renderBoard()`（顺带清筛选/草稿/焦点态），看板页无操作。原 `closeDoc(); closeShootDay()` 的无条件调用改为按 show 判断，避免误触。

### Changed
- `shiftTimeFields(src,minutes)` 纯函数（时分字段 `slot/start/end` +N，跨小时取模 1440，日期字段 `date/due/shootDate/ts` 不动，不改原对象）与 `favTypesForTab(tab)` 在 `02-core.js` 定义，复制与引用共用；MODULE_VERSIONS 的 shell/core/app/output 标 `v10.8.0`。

### Verification
- 逻辑测试 120 项全绿（新增 4 项：时间平移 +5/跨小时/日期不动/不改原对象、无时分字段原样、自定义分钟、页签映射）；E2E 16 项（新增复制/引用/ESC 5 项，含浮窗关闭与看板边界）；verify:version(10.8.0) / verify:build / sync:check / lint / format:check 全绿。
- 顺带修三处测试脆弱点：设置弹窗的 SW 版本断言改为读运行期 `MODULE_VERSIONS.swCache`（不再写死，避免每次 bump SW 误报）；A3「seed 标志缺失」的 `waitForFunction(async…)` 自建 IDB 连接与 `saveP` 200ms 防抖写链交错导致本机稳定误报，改用 `expect.poll` 离散重试等待落盘（产品逻辑未动，PUT 序列已验证数据未丢）；`tests/perf.mjs` 的 vm 沙箱补注入 `COPY_SHIFT_MIN`（否则 `shotListHtml` 里新增的复制按钮提示抛 ReferenceError，perf 脚本崩溃）。

## [v10.7.2] - 2026-11-23

工程化批次：E2E 从单一 Chromium 扩为三引擎矩阵，并统一各文档的版本与门禁口径。**功能行为零变化**，SW 缓存保持 `v10-11`。

### Changed
- **E2E 浏览器矩阵**：`playwright.config.js` 定义 `chromium` / `firefox` / `webkit` 三个 project，按 `E2E_BROWSERS`（逗号分隔）筛选——本地默认只跑 Chromium，CI 跑三引擎。顶层 `use` 不再固定 `devices['Desktop Chrome']`，各 project 使用各自设备描述。
- **CI 的 `e2e` job 改矩阵**：`fail-fast: false`，每个引擎独立安装浏览器与系统依赖、独立上传失败 trace（`playwright-trace-<engine>`），单引擎失败不掩盖其余结果。
- **文档口径统一**：README / CONTRIBUTING 的 CI job 数（5 → 7）与 E2E 安装命令（含 firefox / webkit）；README 文件结构补 `docs/backlog.md`、`src/js/01..06`；CHANGELOG 中 v10.6.0 / v10.7.0 的日期按提交日期校正为 2026-11-23。

### Verification
- `npx playwright test --list`：Chromium / Firefox / WebKit 各 11 条用例、合计 33 条，矩阵配置生效。
- 逻辑测试 116 项、perf 门禁、verify:build / verify:version(10.7.2) / sync:check / lint / format:check 全绿。
- **未实测**：本机无浏览器二进制且 Playwright CDN 不可达，三引擎实跑由 CI 首次执行；WebKit 为 Playwright 的 Safari 内核构建，不等同 macOS Safari 本体。

---

## [v10.7.1] - 2026-11-23

安全与稳定性修复批次（短期路线图 P0/P1）：关闭导入文件的存储型 XSS 注入面、启动不再白屏、消除示例注入覆盖用户数据的路径。SW 缓存不变（`v10-11`）。

### Security
- **导入净化层 `sanitizeProject(p,mkId)`**（`src/js/02-core.js`，纯函数）：备份文件视为不可信输入，导入时先净化再 migrate——实体 id 全部重写为 `mkId()` 新 id（`shots.sceneId` 同步映射，图片 key 原样保留）、`status` 白名单回退「灵感期」、显示字段强转字符串并截断、数值收敛（金额 0~999999999、时长 5~1440）、日期形状 + 月/日范围校验、数组过滤非对象成员、`refIds` 收敛为字符串且不超 3 张。
- **渲染层注入面收口**：`p.id`（项目卡 / 导出按钮 onclick）、`p.status`（阶段标签文本）、`s.id`（分镜 `data-id` / 场景 `<option value>` / 勾选与删除按钮）、`it.id/x.id`（时间轴 / 拍摄日按钮）、`sd-slot` 时间文本、待办 `due`、分镜 / 通告单 / 手册时长——全部改 `jstr()/esc()` 或数值化，与既有转义纪律对齐。

### Fixed
- **启动降级（IndexedDB 不可用不再白屏）**：`initData` 与 boot IIFE 全链 try-catch（失败渲染可见错误 + 刷新入口）；`idb.*` 全部方法加降级守卫（db 未就绪时读类返回 null/[]、写类空转，可用性统一 `idb.ready()`）；`writeProjects` 在存储不可用时不进重试风暴、只提示一次；降级时**不再删除**旧 localStorage 副本（它是当时唯一持久数据）；看板新增降级提示条；存储降级时暂停姿势图库同步（同步了也存不住）。
- **`seed()` 全量覆盖路径**：幂等判定加入内容级 guard（内存已有项目/示例即跳过并补标志）+ 注入改追加（`saveP(existing.concat([demo]))`），修复「localStorage 标志缺失时 `saveP([demo])` 把 IDB 里用户项目整批覆盖」的数据丢失风险。
- **时长兑底漂移**：`dayItems/cascadeShift` 的 `+duration||20` 改 `||SHOT_DEFAULT_MIN`，与 `planDay` 同源（缺 duration 的分镜冲突检测/结束时间不再差 10 分钟）。
- **导出文件名**：新增 `safeFilename()`（只剥跨平台非法字符），替换原 `esc(p.name).replace(...)`（`&` 会变 `&amp;` 混进文件名）。
- **看板统计口径**：「进行中 / 今日拍摄 / 逾期待办 / 总预算」排除只读示例项目，与备份计数 `backupItemCount` 同口径。
- CI / CONTRIBUTING 用例数文案改防漂移表述（不再写死数字）。
- **导入净化补漏（复核发现）**：① 分镜 `slot` 原样保留——它是持久化的排程结果（导出文件带它），此前净化把未列入白名单的字段一律丢弃，导入后的项目时间轴与通告单时间会全部落到 24:00；② 缺 `id` 的成员改为各自生成新 id——原实现把空字符串当映射键，同一批导入里所有缺 id 的分镜/场景共享同一个 id，删除与勾选按 id 命中会一次命中多条。

### Added
- 逻辑测试 105 → 116 项（sanitizeProject 9 项：id 重写 / 白名单 / 垃圾过滤 / 类型收敛 / 拒绝非对象 / refIds 收敛 / 迁移兼容 / 缺 id 各生成独立 id / slot 保留；safeFilename；dayItems 时长兑底）。
- E2E 8 → 11 项：恶意备份 JSON 导入净化（id/status 双注入面）、seed 标志缺失不覆盖已有项目、IndexedDB 不可用优雅降级。

### Verification
- 逻辑测试 116 项全绿；perf 门禁（2000 分镜 < 50ms）；verify:build / verify:version(10.7.1) / sync:check / lint 0 error / format:check 全绿。

---

## [v10.7.0] - 2026-11-23

设置页收尾与反馈通道定稿：反馈改为 **Web3Forms 页面内提交**（取代 v10.6.0 的公开仓库 Issue 跳转与中间过渡的邮件方案）。SW 缓存 `v10-10` → `v10-11`。

### Changed
- **反馈通道（Web3Forms 页面内 POST）**：点「提交反馈」后页面内 `fetch` POST 到 `https://api.web3forms.com/submit`，不跳转、不拉起邮件客户端；表单服务 access key 以 `FB_KEY_A` / `FB_KEY_B` 双层混淆常量存储，`fbDecodeKey()` 仅在提交时运行时还原（源码 / 产物 / 测试 / 文档零明文；日志与 DOM 均不落 key）。
- **纯函数 `buildFeedbackPayload(type,title,body,envText)`**（替换原 URL 构造）：返回 `{access_key,subject,from_name,message}`；`message = 描述 + "\n\n---\n" + 环境信息`，超过 20000 字符截断并追加「…（描述过长已截断）」；key 还原失败返回 `null`，调用方只 toast 不泄露中间值。
- **提交三态与防重**：成功「反馈已提交，感谢！」并清空标题/描述；HTTP 非 2xx 或 `success:false` → 「提交失败，请使用「复制反馈内容」」；网络异常 → 「网络异常，请使用「复制反馈内容」」；提交期间按钮 `disabled` + 文案「提交中…」，结束恢复「提交反馈」。
- **隐私文案**：反馈内容（类型 / 标题 / 描述 + 应用版本与浏览器环境信息）通过第三方表单服务 Web3Forms 发送给维护者，不含项目数据、图片或个人信息。
- 移除 `FB_MAIL_A/B`、`fbDecodeMail()`、`buildFeedbackUrl()` 及 `window.location.href = mailto` 链路。

### Added（本轮同批 UI 增补）
- **设置页「关于与部署」分区** + 「为自己部署」说明弹窗：部署方式（纯静态单文件 / 任意静态托管 / 无后端无数据库）、开源地址、`MIT License © 2026 Stillmark-服雲`、项目用途、三句话介绍；Esc 先关弹窗再关设置页，支持点遮罩关闭。
- **全局页脚**：`#app` 之外新增 `<footer class="app-foot">`（Powered by Stillmark · 瞬刻摄影工作台 · MIT License · 开源地址），1px 分隔线 + 小号灰字居中，桌面贴底、390px 无横向溢出，页签重绘不销毁。

### Verification
- 逻辑测试 105 项全绿（`fbDecodeKey` 长度/UUID/确定性；`buildFeedbackPayload` 字段与截断）；E2E 8 项全绿（反馈 Web3Forms 成功 + 500 失败双路径、部署弹窗、全局页脚）；perf < 50ms；verify:build / verify:version(10.7.0) / sync:check / lint / format:check 全绿。
- 浏览器实测：真实网络提交 1 条内部测试反馈（结果见发布记录），无页面跳转、无 mailto、按钮状态切换正常。

---

## [v10.6.0] - 2026-11-23

首个用户可见的功能版本：新增「设置」弹窗。SW 缓存 `v10-8` → `v10-10`（跳过 `v10-9`——该号曾被已回退的 PW 版本占用，避免版本序列混淆）。

### Added
- **设置弹窗**：看板页「⚙ 设置」入口，四区聚合——①版本信息（应用版本 / SW 缓存 / IndexedDB 数据结构 / 数据规模 / 模块版本表）、②模块配置（姿势图库同步开关、立即同步、清除本机图库、PWA 安装快捷入口）、③数据与备份（导出/导入复用既有链路，导入沿用 askConfirm 覆盖确认；标签词表为项目级数据的说明文案）、④反馈（GitHub Issue 网页跳转 + 复制文本兜底，零依赖零后端，无邮件通道）。新增 `src/js/06-settings.js`（顶层仅 function 声明——拼接位于 05-boot.js 之后，避免顶层 let/const 的 TDZ 冲突；纯函数 `feedbackTypeLabel / buildFeedbackEnv / buildFeedbackUrl` 可被逻辑测试抽取）。
- **版本注入**：新增共享组装模块 `scripts/assemble.mjs`（build.mjs / verify-build.mjs 共用同一份拼接逻辑，消除两份拷贝的漂移风险），构建时把 `src/js/01-data.js` 的 `'__APP_VERSION__'` 占位字面量替换为 package.json 版本号；`verify-version.mjs` 新增 `MODULE_VERSIONS.swCache` 与两个 SW 文件 `CACHE` 的防漂移校验。
- **测试**：逻辑测试抽取反馈纯函数（99 → 104 项）；E2E 新增三用例（设置打开/版本区/Esc/关闭回归、同步开关写 localStorage、反馈 URL 前缀与超长截断）（4 → 7 项）。
- **文档**：`CONTRIBUTING.md` 关键约束补「发版同步 MODULE_VERSIONS」；设置页设计见 `docs/settings-design.md`。

### Verification
- 逻辑测试 104 项全绿；E2E 7 用例全绿；perf 门禁通过；verify:build / verify:version / sync:check / lint / format:check 全绿；设置弹窗浏览器实测（版本区数据、开关切换、confirm 叠层、反馈 URL 与剪贴板、Esc 回归）通过。

---

## [v10.5.1] - 2026-11-23

工程化改造后的性能补强，功能行为对最终用户零变化，SW 缓存保持 `v10-8`（无需触达用户）。本节将 v10.5.0 tag 之后进入 main 的工程改动从 `[Unreleased]` 归入正式版本，避免进度失配。

### Changed
- **分镜列表渲染性能**：`shotListHtml()` 原先逐条分镜调用 `dayItems(p, s.date)` 计算时间冲突，单项目多分镜时为 O(N²)（2000 分镜约 1125ms）。改为按拍摄日一次性预计算、构建 `shotId → conflict` 查表，复杂度降为 O(天数 + N)，2000 分镜约 7ms（本地实测 20–22ms，门禁上限 50ms）。

### Added
- `tests/perf.mjs` 规模压测脚本（100/500/1000/2000 项目与分镜，测看板渲染/分镜列表/排程/导入/序列化耗时与内存），含 2000 分镜 < 50ms 的性能回归门禁；`npm run test:perf`，CI 由 4 job 增至 5 job。
- `ci: 将 release/** 分支纳入 CI 触发范围`。

### Verification
- 逻辑测试 99 项全绿；E2E 4 用例全绿；perf 门禁通过（2000 分镜 20.54ms）；verify:build / verify:version / sync:check 全绿。

---

## [v10.5.0] - 2026-11-22

工程化改造发布。功能行为对最终用户零变化（构建产物与 v10.4.2 逐字节一致），但显著提升数据安全性、可测试性与可维护性。SW 缓存由 `v10-7` 升至 `v10-8`，以触达已安装的 PWA 用户。

本轮在工程资质层面完成四项加固，功能行为对最终用户零变化（构建产物与改造前逐字节一致）。

### Added
- **数据安全（P0）**：`saveP` 改为串行写链 + 固定快照 + 5 次指数退避重试；新增 `bindPersistFlush()` 在页面隐藏/关闭时冲刷未落盘数据，消除关页丢数据窗口。
- **E2E 测试（P1）**：引入 Playwright，新增 4 项浏览器端用例（核心路径 / FB-1 渲染层回归 / P2 注入 / 持久化）；配零依赖静态服务器。
- **CI 门禁（P1/P3）**：GitHub Actions 4 个 job——构建一致性、核心逻辑测试、E2E、部署副本一致性；`refactor/**` 分支推送亦触发。
- **部署副本同步（P1）**：`scripts/sync-app.mjs` 统一真源到 `shotflow-app/`，`--check` 模式逐字节校验，消除手工 `cp` 的两端漂移。
- **安全加固（P2）**：新增 `safeColor()` 白名单校验（hex/rgb/rgba/hsl，其余回退默认色），3 处颜色渲染 + 写入路径统一经它；全部 `img src` 拼接补 `esc()`。
- **源码模块化（P3）**：单文件按连续区间拆为 `src/` 多文件源码（shell + styles + js×5），`scripts/build.mjs` 构建回自包含单文件；`verify-build.mjs` 校验交付物与源码一致。
- **代码规范（P3）**：ESLint flat config + Prettier，`npm run lint` / `npm run format:check`。
- **贡献与变更文档**：`CONTRIBUTING.md`（贡献指引与提交规范）、本 `CHANGELOG.md`。
- **历史归档**：`photo-planner.html`（v1）移入 `legacy/`。

### Changed
- 逻辑测试 88 → 99 项（+P0 6 项、+P2 5 项）；E2E 0 → 4 项。
- `README.md` / `overview.md` / `docs/fix-backlog.md` 更新为当前状态，修正过时表述。

### Verification
- 逻辑测试 99 项全绿；E2E 4 用例全绿（CI 实跑）；构建产物逐字节一致；lint 0 error；format 通过；副本一致性通过。
- 远端 main 各提交 CI 均 4 job 全 success。

---

> 功能版本（v1~v10.3）的演进详见 [README.md §六、迭代记录](README.md#六迭代记录)。
