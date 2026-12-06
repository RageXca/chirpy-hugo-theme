# Feature reference

Everything the Jekyll theme does, and the exact knob that turns it on in the Hugo
port. Every key maps 1:1 to a `_config.yml` / front matter key of
[jekyll-theme-chirpy](https://github.com/cotes2020/jekyll-theme-chirpy) — the
rationale is documented in [PORTING.md](PORTING.md).

## Required site config

```toml
[outputs]
  home = ["HTML", "JSON", "SW", "Manifest", "RSS"]   # search, service worker, manifest, feed
  section = ["HTML"]

[outputFormats.JSON]
  mediaType = "application/json"
  baseName = "index"          # → /index.json, consumed by the search loader

[outputFormats.RSS]
  mediaType = "application/rss+xml"
  baseName = "feed"           # → /feed.xml, like upstream

[taxonomies]
  tag = "tags"
  category = "categories"

[permalinks]
  posts = "/posts/:slug/"
```

Dropping a format from `outputs.home` silently disables the matching feature
(no `index.json` → no search, no `sw.js` → no PWA, no `feed.xml` → no RSS).

## `[params]`

| Key | Default | Meaning |
|---|---|---|
| `description` | – | Site description: meta, Open Graph, JSON-LD |
| `tagline` | – | Extra line under the site title in the sidebar |
| `theme_mode` | `""` | `light` / `dark` pins the scheme; empty = system + toggle |
| `cdn` | `""` | Prefix for local media (`avatar`, post images, shortcode assets) |
| `avatar` | – | Sidebar avatar path; falls back to `https://github.com/<github.username>.png` |
| `social_preview_image` | – | Overrides the generated `og:image` |
| `toc` | `true` | Global TOC switch; posts override with `toc: false` |
| `custom_head` | `""` | Raw HTML inserted before `</head>` |
| `theme_version` | – | Cache-busting suffix for the theme assets |

### Social / identity

```toml
[params.social]
  name = "Your Name"
  email = "you@example.com"
  fediverse_handle = "@you@instance.social"
  links = ["https://twitter.com/you", "https://github.com/you"]

[params.github]
  username = "you"        # sidebar link + avatar fallback
[params.twitter]
  username = "you"

[[params.contact]]        # sidebar icon row (`_data/contact.yml`)
  type = "github"
  icon = "fab fa-github"
[[params.contact]]
  type = "email"
  icon = "fas fa-envelope"
  noblank = true          # no target=_blank / rel=noopener
```

`type = "rss"` resolves to `/feed.xml`; `type = "mastodon"` adds `rel="me"`.

### Verification, analytics, pageviews

```toml
[params.webmaster_verifications]
  google = ""             # bing, yandex, baidu

[params.analytics]
  [params.analytics.google]
    id = "G-XXXX"
  [params.analytics.goatcounter]
    id = "yoursite"
  [params.analytics.umami]
    id = "uuid"
    domain = "analytics.example.com"
  [params.analytics.matomo]
    id = "1"
    domain = "matomo.example.com"
  [params.analytics.cloudflare]
    id = "token"
  [params.analytics.fathom]
    id = "ABCDEF"

[params.pageviews]
  provider = "goatcounter"  # shows a view counter on posts
```

Analytics only render in `hugo -e production` builds.

### Comments

```toml
[params.comments]
  provider = "giscus"       # disqus | utterances | giscus | "" (off)

[params.comments.giscus]
  repo = "user/repo"
  repo_id = "R_kgDO..."
  category = "Announcements"
  category_id = "DIC_kwDO..."
  mapping = "pathname"
  strict = "0"
  input_position = "bottom"
  lang = ""                 # empty = site language
  reactions_enabled = "1"

[params.comments.utterances]
  repo = "user/repo"
  issue_term = "pathname"

[params.comments.disqus]
  shortname = "yoursite"
```

Posts can opt out with `comments: false`. Pages never load comments (upstream
parity).

### Share buttons

```toml
[[params.share.platforms]]
  type = "Twitter"
  icon = "fa-brands fa-square-x-twitter"
  link = "https://twitter.com/intent/tweet?text=TITLE&url=URL"

[[params.share.platforms]]
  type = "Mastodon"
  icon = "fa-brands fa-mastodon"
  link = "https://example.social/"     # your instance, enables the share component
```

`TITLE` and `URL` are substituted at render time. A copy-link button is always
appended. `[params.share.mastodon] instances = [...]` adds a server picker to the
Mastodon dialog.

### Editing, PWA, assets

```toml
[params.actions.edit_post]
  enabled = true
  url = "https://github.com/you/repo/edit/main"
  static_url = false        # true = link the static file instead of the post

[params.pwa]
  enabled = true
  [params.pwa.cache]
    enabled = true
    deny_paths = ["/admin"]  # never cached by the service worker

[params.assets.self_host]
  enabled = false
  # env = "production"
```

PWA emits `/sw.js` (precache of hashed CSS/JS + pages, network-first with cache
fill, `SKIP_WAITING` update flow and a toast) and `/site.webmanifest`.
`self_host` switches Font Awesome, fonts, tocbot, dayjs, GLightbox, clipboard,
the search loader and the lazy-load polyfill to `static/lib/`; MathJax and
Mermaid stay on the CDN.

## Front matter

### Posts

| Key | Type | Effect |
|---|---|---|
| `title` | string | required |
| `date` | datetime | required (`+0800`-style offsets are honoured) |
| `categories` | list | first entry = primary, second = sub-category (nested `/categories/a/b/`) |
| `tags` | list | chips + tag pages |
| `author` / `authors` | string / list | ids resolved through `data/authors.yml`, otherwise literal |
| `description` | string | meta description, card summary, OG |
| `image` | string or map | card/OG image. Map form: `path:`, `lqip:`, `alt:`, `no_bg:` |
| `pin` | bool | pinned post (home page, feeds, archives) |
| `toc` | bool | default `true` |
| `comments` | bool | default `true` |
| `math` | bool | loads MathJax 4 |
| `mermaid` | bool | loads Mermaid 11 |
| `media_subpath` | string | prefix for every local asset on the page |
| `render_with_liquid` | – | ignore (n/a) |

### Pages

Only `title` is required; `url` overrides the output path. A page reaches the
sidebar by being referenced from a menu entry — the icon lives on the menu, not
on the page:

```toml
[[menus.main]]
  name = "About"
  pageRef = "/about"
  weight = 40
  [menus.main.params]
    icon = "fas fa-info-circle"
```

## Shortcodes

| Shortcode | Example |
|---|---|
| `prompt` | `{{</* prompt tip */>}}…{{</* /prompt */>}}` — `info`, `tip`, `warning`, `danger` |
| `filepath` | `{{</* filepath _sass/main.scss */>}}` |
| `details` | `{{</* details summary="More" */>}}…{{</* /details */>}}` |
| `img` | `{{</* img src="x.png" class="w-50 left" width=600 lqip="data:…" caption="…" */>}}` |
| `video` | `{{</* video src="/media/a.mp4" title="…" types="webm\|ogv" poster="…" muted=true */>}}` |
| `audio` | `{{</* audio src="/media/a.mp3" title="…" types="ogg" */>}}` |
| `youtube` | `{{</* youtube Balreaj8Yqs */>}}` (overrides the built-in for `.embed-video`) |
| `bilibili` | `{{</* bilibili BV1J441137HQ */>}}` |
| `spotify` | `{{</* spotify id="4cOdK2wGLETKBW3PvgPWqT" compact=true dark=true */>}}` |
| `twitch` | `{{</* twitch 123456789 */>}}` |

Local paths go through `media_subpath` + `cdn`. MIME types come from
`data/media.yml` (upstream `_data/media.yml`).

Markdown equivalents of the Jekyll attribute lists:

| Jekyll | Hugo |
|---|---|
| `{: .prompt-tip }` | `{{</* prompt tip */>}}` |
| `{: filepath }` | `{{</* filepath … */>}}` |
| `![a](x){: .shadow .rounded-10 w="600" }` | `{{</* img src="x" class="shadow rounded-10" width=600 */>}}` |

## Data files

| File | Purpose |
|---|---|
| `data/authors.yml` | author id → `name`, `twitter`, `url` |
| `data/media.yml` | file extension → MIME type for `video`/`audio` |
| `data/origin/cors.yml` | CDN URLs for every third-party library |
| `data/origin/basic.yml` | self-hosted `/lib/**` equivalents |

## Bundles and build

```bash
npm install
npm run build          # sass (dart-sass) + rollup → assets/css, assets/js/dist
npm run build:css:purge  # optional: Bootstrap 232 KB → 39 KB
npm run locales        # re-import locales from a Jekyll checkout
npm run serve          # exampleSite on :1313
```

Hugo's extended edition is **not** required: the CSS is pre-compiled and the JS
bundles are committed.

## Not available

- `render_with_liquid`, Jekyll plugins (`jekyll-archives`, `jekyll-seo-tag`,
  `jekyll-paginate`, `jekyll-feed`) — replaced by Hugo natives.
- Per-page `lang:` / `alt_lang` — use Hugo's multilingual content.
- `compress_html` — use `hugo --minify`.
