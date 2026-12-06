---
title: Getting Started
description: Build the site locally, understand the folder layout, and switch the theme to your own content.
date: 2019-08-09 18:55:00 +0800
categories: [Blogging, Tutorial]
tags: [getting started, hugo]
---

## Requirements

- Hugo **extended is not needed** — the theme ships pre-compiled CSS (dart-sass output) and ES-module bundles.
- Node.js only if you want to rebuild the assets from source.

## Build

The theme and its demo site are in the same repository:

```bash
cd exampleSite
hugo server --themesDir ../..
```

`--themesDir ../..` tells Hugo that `chirpy-hugo/` is the themes directory and `chirpy` (the folder name) is the theme.

## Folder layout

```text
chirpy-hugo/
├── assets/
│   ├── css/            # compiled CSS shipped with the theme
│   ├── js/src/         # ES modules (ported 1:1 from upstream)
│   └── scss/           # the original Sass sources
├── exampleSite/        # demo content + config
├── i18n/               # en, fr
├── layouts/            # Go templates
└── scripts/            # css + js build scripts
```

## Use it as your site's theme

1. Copy `chirpy-hugo/` to `themes/chirpy/` in your site (or add it as a Git submodule).
2. Set `theme = "chirpy"` in `hugo.toml`.
3. Copy `exampleSite/hugo.toml` and trim the parts you do not need — every key is documented inline.

{{< prompt info >}}
The `params` block is a 1:1 mapping of the Jekyll `_config.yml` keys. See `PORTING.md` for the full table.
{{< /prompt >}}

## Deploy

Any static host works (`hugo` writes to `public/`). On GitHub Pages use the official Hugo action:

```yaml
- uses: peaceiris/actions-hugo@v3
  with:
    hugo-version: "0.171.0"
- run: hugo --minify
```
