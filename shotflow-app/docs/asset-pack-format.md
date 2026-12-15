# Stillmark/1 交换格式

**纯文字用 UTF-8 JSON，带图片用 ZIP。** 一份文件只放一个项目，或一组灵感。它用来交换内容，完整迁移请用工作台备份。

```json
{"format":"stillmark/1","ideas":[{"name":"风吹动白帘","tags":["窗口"]}]}
```

```json
{"format":"stillmark/1","project":{"name":"风","scenes":[{"id":"s1","name":"窗边"}],"shots":[{"name":"帘子扬起","scene":"s1","minutes":10}]}}
```

- `format` 区分大小写。`ideas` 和 `project` 二选一。灵感和分镜各为 1–600 项，至少写 `name`。项目还需要 `name` 和 `shots`。不用的字段直接省略。
- 每个场景 `id` 在项目内唯一；分镜 `scene` 引用该标识。日期格式 `YYYY-MM-DD`，日程需要项目日期。字段、长度、可选器材和日程见 [Schema](../kit/schema.json) 与[转换说明](../kit/AI-CONVERT.txt)。
- ZIP 根目录放 `pack.json` 和 `images/`，不套外层文件夹。导入时唯一的根目录 JSON 可以改名，存在多份 JSON 则会拒绝。灵感用 `image`，分镜用 `images` 数组，最多 3 张。路径例如 `images/window-1.jpg`，文件名主体限英文字母、数字、短横线和下划线，扩展名 `.jpg`、`.png`、`.webp`。大小写一致，只放用到的文件。
- JSON 上限 2 MiB，图片最多 100 张、单张 12 MiB；ZIP 文件和解压内容分别不超过 64 MiB。不要填远程网址或 Base64。

## 自己打一个包

把 [pack.json](../kit/pack.json) 和 [pier.jpg](../kit/pier.jpg) 存在本机，打开 [Pack.html](../kit/Pack.html)，选入清单和对应图片，校验后生成 ZIP。也可直接试[成品包](../kit/example.zip)。打包工具按原文件写入，请先检查图片元数据。

## 导入不成功时

先核对版本和根字段，再查场景引用、日期和图片文件名。旧资料可在外部按[提示词](../kit/AI-CONVERT.txt)转换。先导入一个小项目核对，再分批处理；保留原件直到确认完整。
