# Stillmark · A photography workbench

**v12.0.0** (current) · Studio 12 AI collaboration release

Write down the picture you want to take. A date and a location can wait.

Open [Stillmark.html](Stillmark.html) in a desktop browser after extracting the Studio 12 release package. The interface is in Chinese. Type a line and press **记下** to save it. Select frames in order and choose **组成随拍** to make a shot list, or **加入项目** to add them to a project.

![Select two ideas, inspect the export and preview a returned plan](docs/images/workflow.jpg)

Try **导入 → 选择 JSON 或 ZIP** with [three ideas](kit/night-ideas.json). Pick two and use **导出所选** to inspect the exact text you will share. Download the file and copy the question separately. An editor, script or external AI can return a [plan like this](kit/night-plan.json). Confirming adds a new copy. After a shoot, pair a photo with the original shot in **成片对照**.

Data lives in the current browser. Use **导出备份** before moving files or clearing storage. Backups can contain private photos. Share a selection instead.

[中文](README.md) · [Overview](overview.en.md) · [Tool integration](docs/agent-guide.en.md) · [File format](docs/asset-pack-format.en.md) · [Roadmap in Chinese](ROADMAP.md)

## Invite AI into one step

Ask for a closing shot without moving the schedule. In **AI 协作**, pick a module, review its scope and share the task with a chat assistant. Paste its JSON back, inspect the changes and decide whether to apply them. A trusted browser adapter can use `window.Stillmark` to open that same dialog, read an authorized task and propose edits without screenshots. No model is required. [Command guide (Chinese)](docs/commands.md) · [Catalog](kit/commands.json)
