瞬刻 · 随拍体验版 01（基于 Stillmark v11.1.9）
解压后用桌面 Edge 或 Chrome 双击打开 Stillmark.html。无需安装。手机浏览器请用独立 HTTPS 静态站点，不要在聊天软件中预览。未包含 PWA 更新包。
首次可点「试拍这组」，或写一句回车、粘贴 / 拖入参考图。选择一个或多个画面 → 组成随拍 → 开始拍摄。可退出、续拍、补拍。确认安排拍摄日后转到专业工作台。原版看板在项目管理里。
仅本地体验，使用独立 IndexedDB，不自动读取旧项目。灵感簿作为特殊归档项目保存，项目管理里的清空也会删除它。请不要把唯一一份资料放在试用版。图片会缩小为参考图。不要移动文件或清除浏览器数据来保存项目。跨版本恢复未验收。
开发者：基于 https://github.com/NopantsNobra/shotflow-planner/commit/2a949dca3d7590ddd044d9324869969577d5c081 ，把 overlay/ 内文件覆盖到该提交的独立副本，运行 npm ci、npm run build、node tests/studio.mjs（默认 Edge）。原有看板优先的端到端脚本需适配新首页。未合入上游。
代码协议见 LICENSE，第三方 ZIP 库见附带许可。示例街景照片来自 Unsplash（不适用 MIT）：https://images.unsplash.com/photo-1519608487953-e999c86e7455 ，https://unsplash.com/license 。
