# Stillmark · Photography Planning Workbench

[简体中文](README.md) · [Technical overview](overview.en.md) · [Product principles (Chinese)](PRODUCT.md) · [Changelog](CHANGELOG.md) · [License](LICENSE)

> Freeze the moment. Leave a mark.

Stillmark is a local-first photography planning and shoot-day workbench for independent photographers and small teams. It keeps ideas, references, shot lists, schedules and client documents in one chain, so you can plan with minimal overhead and still know exactly what to do on set — without giving up creative judgment.

- **Local-first**: projects and images stay in your browser; the core workflow needs no account, network or model service.
- **One chain end to end**: the shot list is the hub; schedules, call sheets, proposals and field manuals all come from the same data.
- **Portable**: hand off work with user-selected ZIP asset packs; no cloud sync required.
- **AI-friendly**: task prompts are there for you to review and copy, and external agents work through public file contracts. The app itself never calls a model automatically.

**v11.1.9** (current) | Released 2026-12-13. Works in desktop, tablet and mobile browsers. See the [changelog](CHANGELOG.md) for every change and the [technical overview](overview.en.md) for current status and acceptance boundaries.

## Quick start

- **Desktop**: download [shotflow.html](shotflow.html) and open it in a modern browser. No installation.
- **Mobile**: deploy [shotflow-app/](shotflow-app/) to an HTTPS static host. On iOS Safari use Share → Add to Home Screen; on Android Chrome use Install app. Offline access works after the first successful online load.
- **Data and backups**: export a backup under Settings → Data & backups before switching devices or clearing site data.

## What it solves

Planning usually scatters ideas, references, shot lists, schedules and client documents across tools, so the shoot day becomes a search exercise. Stillmark keeps one local record:

1. Start from ideas and references; build the concept, moodboard and scenes.
2. Plan shots with duration, position, light and on-set notes.
3. Let the scheduling engine derive a timeline, flag conflicts and replan with confirmation; multi-day projects are managed day by day.
4. Export client proposals, call sheets and field manuals — per day or all at once.
5. Use the dark fullscreen shoot-day view to complete, skip or flag shots for revisiting.

Casual, Portrait, Professional and Custom presets only change which modules are visible. Your data is never deleted when switching.

## Documentation

- [Technical overview](overview.en.md) — workflow, data model, current status and acceptance boundaries
- [Product principles (Chinese)](PRODUCT.md) — scope and design decisions
- [Asset-pack specification](docs/asset-pack-format.md) — ZIP container, fields and limits
- [Agent guide](docs/agent-guide.md) — how external agents generate packs and import them
- [Changelog](CHANGELOG.md) — release-by-release history
- [Contributing](CONTRIBUTING.md) — build, test and contribution workflow

## For AI and automation

Stillmark does not work through built-in models or hidden interfaces. External agents have exactly three public entry points:

- a copyable task prompt, reviewable and editable in Settings, versioned as [generate-shoot-plan-v3.md](docs/agent-tasks/generate-shoot-plan-v3.md); plus an optional [v4 bundle](docs/agent-tasks/generate-shoot-plan-v4.md) that expands an idea into a 6–8 shot series and an upstream [idea-exploration prompt](docs/agent-tasks/idea-exploration-prompt.md), both manual-copy;
- machine-readable [capabilities.json](capabilities.json) and public [schemas](schemas/);
- a standard ZIP asset pack and the normal import UI, which previews and confirms before writing.

That file contract is the "headless" surface: the agent produces a pack, the app validates and imports it. There is no production model service or HTTP API, and the app never reads projects or uploads data on its own. See the [agent guide](docs/agent-guide.md) and [AI task contract](docs/ai-contract.md).

## Scope and license

Stillmark is not a film production scheduler, real-time collaboration tool, billing system or photo editor. Sunrise and sunset times are approximations. Sample projects are read-only and can be copied into your own. MIT License © 2026 Stillmark-服雲.
