# Stillmark/1 file exchange

Use UTF-8 JSON for text. Set `format` to `stillmark/1` and include exactly one of `ideas` or `project`. Every idea and shot requires `name`. A project needs `name` and 1–600 `shots`. Scene references must resolve within the project. See the [schema](../kit/schema.json), [ideas](../kit/ideas.json) and [project](../kit/project.json).

For images, put `pack.json` and `images/` at the ZIP root. The reader accepts a renamed root JSON file only when it is the sole manifest. Reference an actual file such as `images/pier.jpg` in an idea’s `image` or a shot’s `images` array (up to three). Use lowercase jpg, png or webp extensions. Limits: 2 MiB JSON, 100 images, 12 MiB per image, 64 MiB each for the archive and expanded contents. The [offline packer](../kit/Pack.html) keeps original image bytes, including any embedded metadata. [Example ZIP](../kit/example.zip).

This is a selection format, not a full backup. The app checks references and media in addition to the schema.
