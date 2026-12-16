# Stillmark · A photography workbench

**v12.0.0** (current) · Studio 12 AI collaboration release

Stillmark is a local-first photography workbench for the full path from idea to review: capture ideas, organize shots, schedule a session, execute on location, and compare the final photographs with the original plan.

## Core capabilities

- **Idea book**: save text, tags, and reference images; search, filter, and organize in batches.
- **Casual shoot**: turn loose ideas into a temporary shooting order without creating a full project.
- **Projects and shots**: manage concepts, scenes, framing, light, must-shoot items, references, and notes.
- **Workbench**: view projects across six stages and drag projects between stages.
- **Schedule and supplies**: plan dates, scenes, time slots, equipment, wardrobe, props, and budgets.
- **Review**: place finished photographs beside the original shots and record what to try next time.
- **Import and export**: use project archives, native backups, or the `stillmark/1` exchange format for external tools.
- **AI collaboration**: authorize AI per module, review its proposal, and confirm changes manually.

## AI collaboration

AI is optional and does not take over the project. Invite it into one step at a time: develop shots, expand ideas, write mood notes, associate references, plan a schedule, or prepare a supplies list.

Two integration paths are supported:

- **Chat AI**: open **AI 协作**, choose a module, copy the task, paste the returned JSON, review the preview, and confirm.
- **Browser Agent**: use the `window.Stillmark` command interface to open a module, read authorized content, and submit a proposal without screenshot recognition.

The command interface proposes changes; it does not provide automatic saving, ordering, or payment. See the [AI command guide](docs/commands.md) and the machine-readable [`kit/commands.json`](kit/commands.json). Shortcut: `Ctrl / ⌘ + Shift + K`.

## Install and start

1. Download or clone the repository, or obtain a release package.
2. Open [Stillmark.html](Stillmark.html) in a desktop browser. No server or model service is required.
3. Use **导入 → 选择 JSON 或 ZIP** to import examples or existing assets.
4. Follow the [quick start](docs/quick-start.md) for a complete workflow.

## Data and privacy

Projects and images are stored in the current browser's local storage by default. Copying the HTML file does not copy browser data. Export a backup before changing browsers, clearing site data, or upgrading. Review the export scope before sharing with an external tool.

See [storage and sharing](docs/privacy.md) and the [asset-pack format](docs/asset-pack-format.en.md).

## Documentation

- [Project overview](overview.en.md)
- [AI command guide](docs/commands.md)
- [External tool integration](docs/agent-guide.en.md)
- [Asset-pack format](docs/asset-pack-format.en.md)
- [Quick start](docs/quick-start.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Product design](PRODUCT.md)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE)

[中文 README](README.md)
