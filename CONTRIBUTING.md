# 参与瞬刻

## 报告一个不顺手的地方

告诉我们你本来想拍什么、点了哪里、预期发生什么、实际发生什么。附浏览器、版本、屏幕尺寸和打开方式。请用示例或虚构数据复现，截图前遮住私人内容。

## 从源码运行

体验包可直接打开 HTML。修改代码请用源码包，在项目根目录安装 Node.js 和 npm，然后运行：

```sh
npm ci
npm run build
npm run capabilities:export
npm run sync
npm run verify:build
npm run sync:check
npm run lint
npm run test:logic
npm run test:studio
```

跨引擎测试：`npx playwright install chromium firefox webkit`，再在 Bash 中运行 `E2E_BROWSERS=chromium,firefox,webkit npm run test:e2e`。`Stillmark.html` 是唯一应用入口，`shotflow-app/` 是部署副本。开发分支为 `studio-experience`。

Studio 回归使用 Playwright，默认需要本机 Edge。修改 `src/` 后重新构建，避免直接编辑生成的 HTML。部署副本由 `scripts/sync-app.mjs` 同步。源码内旧工程的归档示例和测试保留用于维护；新的选集接口以 [Stillmark/1](docs/asset-pack-format.md) 和 `kit/` 为准。

## 提交前核对

用一条未选中的测试记录检查导出文件。分别尝试不带图、带参考图和成片复盘。把实际下载文件交回导入器，检查追加顺序、场景关联与原始记录。再试一次无效引用，确认没有半份数据写入。修改接口时同步更新 Schema、提示词、正反例与说明。
