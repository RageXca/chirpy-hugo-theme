# Chirpy Hugo

A Hugo port of [**jekyll-theme-chirpy**](https://github.com/cotes2020/jekyll-theme-chirpy) v7.6.0 — the text-focused, sidebar-layout theme for technical writing.

The upstream Sass is compiled unchanged, the upstream JavaScript modules are reused as-is, and every template reproduces Chirpy's markup so the original design tokens apply verbatim. See **[PORTING.md](PORTING.md)** for the complete work log, config/front-matter mapping tables and the list of deviations.

![layout](docs/preview.png)

## Features

- Sidebar + sticky top bar + content column + right panel (recently updated, trending tags, TOC)
- Home cards with pinned posts, categories, dates, LQIP images, pagination
- Post pages with TOC (desktop panel **and** mobile dialog), heading anchors, read time, pageviews, license, share buttons
- Chroma code blocks in Chirpy's exact frame: language label, copy button, line-number gutter
- Client-side search over a generated JSON index
- Tags, hierarchical categories (2 levels), archives timeline, term pages
- Dark / light / system mode with persistence
- Comments (Disqus, Utterances, Giscus), analytics (Google, GoatCounter, Umami, Matomo, Cloudflare, Fathom), GoatCounter pageviews
- MathJax, Mermaid, GLightbox image popup, lazy loading
- i18n: `en`, `fr`
- **No Hugo extended build required** — CSS and JS are pre-built and shipped

## Quick start

```bash
# preview the demo site (theme in this repo, demo content in exampleSite/)
cd exampleSite
hugo server --themesDir ../..
```

The themes directory resolves to the parent of this folder, so the theme folder must be named `chirpy`.

To use it in your own site:

```bash
cd your-site
git submodule add https://github.com/<you>/chirpy-hugo themes/chirpy
```

```toml
# hugo.toml
theme = "chirpy"

[pagination]
  pagerSize = 10

[taxonomies]
  tag = "tags"
  category = "categories"

[permalinks]
  posts = "/posts/:slug/"

[outputs]
  home = ["HTML", "JSON"]

[markup]
  [markup.goldmark.renderer]
    unsafe = true
  [markup.highlight]
    noClasses = false
```

Copy the `[params]` block from [`exampleSite/hugo.toml`](exampleSite/hugo.toml) — every key is documented inline and mirrors a Jekyll `_config.yml` key.

## Content

```yaml
---
title: My post
date: 2024-01-01 10:00:00 +0000
description: Optional summary used in cards and SEO.
categories: [Top, Sub]
tags: [hugo, theming]
pin: false        # pin to the top of the home page
hidden: false     # hide from the home list
toc: true
comments: true
math: false
mermaid: false
image:
  path: /images/cover.png
  alt: Cover
  lqip: data:image/webp;base64,...
---
```

Jekyll-only syntax needs small rewrites:

| Jekyll | Hugo |
| --- | --- |
| `> text` + `{: .prompt-tip }` | `{{</* prompt tip */>}}text{{</* /prompt */>}}` |
| `` `/path`{: .filepath} `` | `{{</* filepath */>}}/path{{</* /filepath */>}}` |
| ```` ```sass … ```{: file='x' } ```` | ```` ```scss {file="x"} ```` |
| `{% include embed/youtube.html id='…' %}` | `{{</* youtube … */>}}` |

## Development

Only needed if you change the styles or scripts:

```bash
npm install
npm run build        # CSS (dart-sass) + JS (Rollup)
npm run serve        # hugo server on exampleSite
```

```
assets/scss/         upstream Sass sources (+ chirpy.scss entry point and Hugo shim)
assets/css/          compiled output: chirpy.css, bootstrap.css
assets/js/src/       upstream ES modules
assets/js/dist/      per-layout bundles (theme, commons, home, post, page, categories, misc)
layouts/             Go templates, partials, shortcodes, render hooks
i18n/                en, fr
exampleSite/         demo content and fully commented config
```

## Credits & licence

- Original theme: [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy) © Cotes Chung, MIT.
- Bootstrap 5.3.8 (MIT), Font Awesome (CC BY 4.0 / SIL OFL / MIT), tocbot, dayjs, GLightbox, clipboard.js, simple-jekyll-search, Mermaid, MathJax — all loaded from jsDelivr.
- This port: MIT, see [LICENSE](LICENSE).
