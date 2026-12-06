# Porting Chirpy from Jekyll to Hugo — complete work log

Upstream analysed: [`cotes2020/jekyll-theme-chirpy`](https://github.com/cotes2020/jekyll-theme-chirpy) **v7.6.0** (MIT).
Result: a standalone Hugo theme in this directory, plus `exampleSite/` with the upstream demo posts adapted.

Verified on **Hugo 0.171.0** (standard, *non-extended*) — `hugo` dev build and `hugo --minify -e production` both exit 0 with no warnings.

---

## 1. What the source theme is made of

| Layer | Upstream | Size |
| --- | --- | --- |
| Layouts | `_layouts/` | 10 files — `default`, `home`, `post`, `page`, `archives`, `categories`, `category`, `tags`, `tag`, `compress` |
| Includes | `_includes/` | 40 files — sidebar, topbar, head, post-summary, paginator, TOC, related posts, trends, search, 3 comment providers, 6 analytics, 4 embeds |
| Content post-processor | `_includes/refactor-content.html` | 287 lines of string surgery (tables, code headers, heading anchors, image wrappers, checkbox icons) |
| Styles | `_sass/` | 31 SCSS files, 3,980 lines — `abstracts` (tokens/breakpoints/mixins/placeholders), `base`, `components`, `layout`, `pages`, `themes/{light,dark}` |
| Scripts | `_javascript/` | 27 ES modules, 886 lines — theme mode manager, TOC (desktop + mobile dialog), search UI, clipboard, LQIP, GLightbox, category collapse, Mermaid |
| Data | `_data/` | 34 locale files, `contact.yml`, `share.yml`, `authors.yml`, `origin/{basic,cors}.yml` |
| Plugins | `_plugins/` | last-modified hook, jekyll-archives, jekyll-paginate, jekyll-seo-tag |
| Third-party | `assets/lib/` submodule | tocbot, dayjs, GLightbox, clipboard.js, simple-jekyll-search, Mermaid, MathJax, Font Awesome, loading-attribute-polyfill |
| Framework | Bootstrap 5.3.8 | purged at build time by `purgecss.js` |

Design tokens worth preserving (all present in the compiled CSS):

- sidebar `260px` / `300px` ≥1650px, topbar `3rem`, content max `1250px`, radii `6px`/`10px`
- fonts: headings **Lato**, body **Source Sans Pro**
- `data-bs-theme="light|dark"` on `<html>`, ~150 CSS custom properties per theme
- Bootstrap grid utilities (`col-12 col-lg-11 col-xl-9`, `d-flex`, `card`) used directly in markup

---

## 2. Strategy

1. **Do not fork another Hugo theme.** Chirpy's skeleton (sidebar + topbar + content column + right panel + tail) has no close match upstream, and forks inherit foreign licences. The theme was scaffolded from scratch, borrowing only the *structure*.
2. **Compile the upstream Sass verbatim.** Re-deriving ~150 design tokens by eye guarantees drift, so `_sass/**` was copied into `assets/scss/` and compiled with dart-sass. Only a small `chirpy.scss` entry point and a ~50-line shim layer were added.
3. **Reuse the upstream JavaScript.** The modules are framework-agnostic DOM code; they were copied 1:1 and re-bundled with Rollup, so all interaction behaviour (theme persistence, TOC, search, clipboard, lightbox) is the original implementation, not a rewrite.
4. **Translate markup, not design.** Every Go template reproduces the upstream class names and nesting, so the compiled CSS applies unchanged.

---

## 3. File-by-file mapping

| Jekyll | Hugo | Notes |
| --- | --- | --- |
| `_layouts/default.html` | `layouts/_default/baseof.html` | converted to `block` slots: `main`, `panel`, `panel-extra`, `tail`, `scripts` |
| `_layouts/home.html` | `layouts/index.html` | pinned-first ordering + pagination rewritten (see §7) |
| `_layouts/post.html` | `layouts/posts/single.html` | fills the `panel-extra` (TOC), `tail` (related + prev/next) and `scripts` (comments) blocks |
| `_layouts/page.html` | `layouts/_default/single.html` | |
| `_layouts/archives.html` | `layouts/_default/archives.html` | `site.posts` → `.GroupByDate "2006"` |
| `_layouts/categories.html` | `layouts/_default/categories.html` | hierarchy rebuilt from front matter, see §8 |
| `_layouts/tags.html` | `layouts/_default/tags.html` | `site.Taxonomies.tags` |
| `_layouts/category.html`, `tag.html` | `layouts/_default/term.html` | one template, `page-tag` / `page-category` id chosen from `.Data.Plural` |
| `assets/404.html` | `layouts/404.html` | |
| `assets/js/data/search.json` | `layouts/index.json` + `[outputs] home = ["HTML","JSON"]` | search index |
| `_includes/head.html` | `layouts/partials/head.html` + `seo.html` + `favicons.html` | jekyll-seo-tag replaced by hand-written OG/Twitter/JSON-LD |
| `_includes/sidebar.html` | `layouts/partials/sidebar.html` | `site.tabs` → `site.Menus.main`, `_data/contact.yml` → `params.contact` |
| `_includes/topbar.html` | `layouts/partials/topbar.html` | breadcrumb logic simplified but structurally identical |
| `_includes/post-summary.html` | `layouts/partials/func/summary.html` | `description` else stripped `Summary`, truncated to 200 chars |
| `_includes/post-paginator.html` | `layouts/partials/post-paginator.html` | `.Paginator` / `.Pagers` |
| `_includes/post-nav.html` | `layouts/partials/post-nav.html` | `.Prev`/`.Next` + date comparison for Older/Newer |
| `_includes/related-posts.html` | `layouts/partials/related-posts.html` | scoring re-implemented, see §7 |
| `_includes/trending-tags.html` | `layouts/partials/trending-tags.html` | `site.Taxonomies.tags.ByCount` |
| `_includes/update-list.html` | `layouts/partials/update-list.html` | 5 most recently modified posts |
| `_includes/toc.html`, `toc-status.html` | `layouts/partials/toc.html` + `func/toc-enabled.html` | |
| `_includes/search-results.html`, `search-loader.html` | same names | simple-jekyll-search kept, pointed at `/index.json` |
| `_includes/post-sharing.html` | `layouts/partials/post-sharing.html` | `params.share.platforms` |
| `_includes/post-edit.html` | `layouts/partials/post-edit.html` | |
| `_includes/read-time.html` | `layouts/partials/read-time.html` | `.WordCount / 180` (upstream's 180 wpm) |
| `_includes/datetime.html` | `layouts/partials/datetime.html` | `data-df` hand-off to dayjs preserved |
| `_includes/comments/*` | `layouts/partials/comments/*` | Disqus, Utterances, Giscus — theme-switch messaging preserved |
| `_includes/analytics/*`, `pageviews/*` | `layouts/partials/analytics/*`, `pageviews/*` | Google, GoatCounter, Umami, Matomo, Cloudflare, Fathom |
| `_includes/refactor-content.html` | `layouts/_markup/render-{codeblock,image,table,heading}.html` + `partials/func/content.html` | see §9 |
| `_includes/language-alias.html` | `layouts/partials/func/lang-alias.html` | 60-entry language label map |
| `_includes/media-url.html` | `layouts/partials/func/media-url.html` | CDN + `media_subpath` handling |
| `_data/locales/en.yml` | `i18n/en.toml` (+ `fr.toml`) | flat keys, `df.*` split into Go layouts |
| `_data/contact.yml` | `params.contact` array | |
| `_data/share.yml` | `params.share.platforms` array | |
| `_data/authors.yml` | post front matter `author` / `authors` | |
| `_data/origin/cors.yml` | CDN URLs inside `head.html` / `js-selector.html` | |
| `_tabs/*.md` | `content/about.md`, `content/archives.md`, `content/categories/_index.md`, `content/tags/_index.md` + `[[menus.main]]` | |
| `_posts/*.md` | `content/posts/*.md` | |
| `_plugins/posts-lastmod-hook.rb` | Hugo `lastmod` / `enableGitInfo` | |
| `_layouts/compress.html` | `hugo --minify` | |
| `_javascript/**` | `assets/js/src/**` (bundled to `assets/js/dist/*.min.js`) | |
| `_sass/**` | `assets/scss/**` (compiled to `assets/css/chirpy.css`) | |
| — | `assets/css/bootstrap.css` | Bootstrap 5.3.8 dist |

---

## 4. Configuration mapping (`_config.yml` → `hugo.toml`)

| Jekyll | Hugo |
| --- | --- |
| `title` | `title` |
| `lang` | `defaultContentLanguage` + `locale` |
| `timezone` | `timeZone` |
| `description` | `params.description` |
| `tagline` | `params.tagline` |
| `url`, `baseurl` | `baseURL` |
| `theme_mode` | `params.theme_mode` (`""` = system + toggle) |
| `avatar` | `params.avatar` |
| `cdn` | `params.cdn` |
| `social_preview_image` | `params.social_preview_image` |
| `toc` | `params.toc` (per-post override `toc:` in front matter) |
| `github.username`, `twitter.username` | `params.github.username`, `params.twitter.username` |
| `social.name/email/fediverse_handle/links` | `params.social.*` |
| `webmaster_verifications.*` | `params.webmaster_verifications.*` |
| `analytics.*` (6 providers) | `params.analytics.*` |
| `pageviews.provider` | `params.pageviews.provider` |
| `comments.provider` + sub-tables | `params.comments.*` |
| `actions.edit_post.*` | `params.actions.edit_post.*` |
| `pwa.*` | `params.pwa.enabled` (declared, not implemented — see §11) |
| `paginate: 10` | `[pagination] pagerSize = 10` |
| `collections.tabs` | `content/*.md` pages + `[[menus.main]]` |
| `defaults` (posts permalink) | `[permalinks] posts = "/posts/:slug/"` |
| `jekyll-archives.permalinks` | Hugo defaults (`/tags/<term>/`, `/categories/<term>/`) |
| `kramdown.syntax_highlighter: rouge` | Chroma (`[markup.highlight] noClasses = false`) |
| `kramdown.footnote_backlink` | Goldmark default footnote rendering |
| `sass.style: compressed` | dart-sass `--style=compressed` |
| `exclude` | n/a (Hugo ignores non-content files) |

`params.contact` and `params.share.platforms` are arrays of tables in `exampleSite/hugo.toml`, matching `_data/*.yml` one-to-one.

---

## 5. Front matter mapping

| Jekyll | Hugo | Handling |
| --- | --- | --- |
| `title`, `date`, `description` | same | |
| `categories: [Top, Sub]` | same | hierarchy recomputed in the categories page (§8) |
| `tags: [a, b]` | same | |
| `pin: true` | same | floats to the top of the home list |
| `hidden: true` | same | excluded from the home list, kept in archives/search |
| `toc: true/false` | same | default `true` (upstream's `defaults` scope) |
| `comments: true/false` | same | default `true` |
| `math: true` | same | loads MathJax v4 with a small config |
| `mermaid: true` | same | loads Mermaid 11 |
| `image: {path, alt, lqip, no_bg}` or `image: string` | same | both shapes supported by `partials/func/image.html` |
| `media_subpath` | same | prefixed to image paths |
| `author: cotes` (authors.yml key) | `author: "Name"` / `authors: [...]` | plain strings now |
| `permalink` | `[permalinks]` in site config | |
| `layout: post/page/archives/categories/tags` | `layout:` in front matter | Hugo layout lookup |

---

## 6. Liquid → Go template translations

| Liquid | Go template |
| --- | --- |
| `{% include x.html a=b %}` | `{{ partial "x.html" (dict "a" b) }}` |
| `{% include_cached %}` | `partial` (Hugo caches per render) |
| `{{ site.data.locales[lang].post.posted }}` | `{{ i18n "posted" }}` |
| `{% assign %}` / `{% capture %}` | `{{ $x := ... }}` |
| `{% for p in site.posts %}` | `{{ range where site.RegularPages "Section" "posts" }}` |
| `where_exp: 'i', 'i.pin != true'` | `where $pages "Params.pin" "!=" true` |
| `{{ x \| relative_url }}` | `{{ x \| relURL }}` / `relLangURL` |
| `{{ x \| absolute_url }}` | `{{ absURL }}` |
| `{{ x \| slugify \| url_encode }}` | `{{ x \| urlize }}` |
| `{{ d \| date: '%b %e, %Y' }}` | `{{ $d.Format "Jan 2, 2006" }}` (per-locale via `i18n "date_format"`) |
| `{{ x \| jsonify }}` | same |
| `{{ x \| markdownify }}` | `{{ .Inner \| markdownify }}` in shortcodes |
| `paginator.page/total_pages` | `.Paginator.PageNumber/.TotalPages/.Pagers` |
| `page.previous` / `page.next` | `.Prev` / `.Next` (renamed in Hugo 0.123; the old names no longer exist) |
| `site.categories` (hierarchical arrays) | flat `site.Taxonomies.categories` + manual grouping |
| `{% case %}` | `if / else if` |
| `{% continue %}` | not available — guards used instead |
| `assets/lib` submodule files | CDN via `cdn.jsdelivr.net/combine/...` (one request) |

Hugo-specific traps hit during the port (all fixed):

- `keys` is **not** a Hugo function — map keys are collected by ranging.
- `.Params.toc` is `nil` when absent; Jekyll's `defaults` do not carry over, so "undefined means true" logic is explicit in `func/toc-enabled.html`.
- `render-table` hook: rows are iterable cells (`.Cells` and `.TFoot` do not exist in the `hooks.TableRow` type on 0.171).
- `transform.HighlightCodeBlock` wants the **codeblock context**, not a hand-built dict.
- A `javascript:` href is sanitised to `#ZgotmplZ` — needs `| safeURL` (the email contact icon).
- Hugo title-cases taxonomy terms; author tags in human case in front matter to keep exact labels.

---

## 7. Behaviour that had to be re-implemented

### Home page: pinned posts

Jekyll slices the pinned array per paginator page. Hugo paginates one page collection, so the theme builds the ordered slice explicitly:

```
pinned (pin: true)  →  everything else (pin != true, hidden != true)  →  .Paginate
```

Effect: a pinned post is always first on page 1, and paging continues through the normal posts. (Upstream's per-page splice can repeat/miss posts when pins cross a page boundary; the Hugo version is deterministic.)

### Related posts

Upstream: 3 posts scored `+1` per shared tag, `+0.5` per shared category, newest wins ties.
Hugo: same candidates from `site.Taxonomies.{tags,categories}`, integer score `+2` per tag / `+1` per category (same ordering), sorted with `sort $list "score" "desc"`, first 3. Self excluded by permalink.

### Categories page

Hugo taxonomies are flat, so the two-level tree is rebuilt from front matter:

```
range posts → categories[0] = top-level, categories[1] = sub-level
newScratch maps: counts{top→posts}, subs{top→{sub→posts}}
```

Rendered exactly like upstream: `.card.categories` header with folder icon, `N categories, M posts`, Bootstrap collapse target `#l_<i>` / trigger `#h_<i>`, matching `category-collapse.js`'s `l_`/`h_` prefixes.

### Post navigation

`.Prev`/`.Next` are positional, not chronological. The theme compares `.Date.Unix` and assigns Older/Newer explicitly, so labels stay correct under any ordering.

---

## 8. Content pipeline (`refactor-content.html` → Hugo)

| Upstream transformation | Hugo equivalent |
| --- | --- |
| `<table>` → `<div class="table-wrapper">` | `layouts/_markup/render-table.html` |
| Rouge `<pre>` → code header + `<div class="highlight"><code>` | `layouts/_markup/render-codeblock.html` builds Chirpy's exact structure: header with language label (`data-label-text`) and copy button, `<table class="rouge-table">` with `td.rouge-gutter > pre.lineno` + `td.rouge-code > pre` |
| language label aliases | `partials/func/lang-alias.html` |
| `<h2 id>` → anchor + `<span class="me-2">` | `layouts/_markup/render-heading.html` |
| `<img>` → lazy/LQIP/popup wrapper | `layouts/_markup/render-image.html` (`a.popup.img-link.shimmer` + `loading="lazy"`) |
| task-list `<input>` → Font Awesome icons | `partials/func/content.html` rewrites the inputs and tags the `<ul>` with `class="task-list"` |
| `include_cached` post lists | n/a |

Code blocks use **Chroma** where upstream used **Rouge**; Chroma is a Pygments port, so the short token classes (`.k`, `.nf`, `.s2`, …) in `_sass/base/_syntax.scss` and `_sass/themes/_dark.scss` apply directly. A ~50-line shim in `assets/scss/chirpy.scss` normalises the remaining gutter/`pre` differences.

Shortcodes replace kramdown attribute lists:

| kramdown | Hugo |
| --- | --- |
| `> text` + `{: .prompt-tip }` | `{{</* prompt tip */>}}text{{</* /prompt */>}}` (tip, info, warning, danger) |
| `` `/path`{: .filepath} `` | `{{</* filepath */>}}/path{{</* /filepath */>}}` |
| ```` ```sass ... ```{: file='x' } ```` | ```` ```scss {file="x"} ```` |
| — | `{{</* details summary="…" */>}}` (drop-in for other themes' shortcode) |
| `{% include embed/youtube.html id='…' %}` | built-in `{{</* youtube … */>}}` |

---

## 9. Asset pipeline

**CSS** (`npm run build:css`)

```
assets/scss/**.scss  --dart-sass-->  assets/css/chirpy.css      (69 KB, compressed)
node_modules/bootstrap/dist/css/bootstrap.min.css --> assets/css/bootstrap.css (232 KB)
```

Both are fingerprinted and minified by Hugo Pipes. No Hugo **extended** build is required, and no Node.js is needed to *use* the theme.

**JS** (`npm run build:js`) — Rollup + Babel + terser, same shape as upstream (`iife`, per-layout bundles):

| bundle | contents |
| --- | --- |
| `theme.min.js` | theme mode manager (global `Theme`), loaded blocking in `<head>` |
| `commons.min.js` | `basic()` + sidebar + topbar, fallback bundle |
| `home.min.js` | lazy images, dayjs dates, sidebar, topbar |
| `post.min.js` | + clipboard, GLightbox, tocbot desktop/mobile, Mermaid |
| `page.min.js` | + clipboard, GLightbox, Mermaid |
| `categories.min.js` | + Bootstrap collapse for the category tree |
| `misc.min.js` | archives / term pages: dayjs dates |

Third-party libraries stay on jsDelivr and are combined into a single deferred request (`cdn.jsdelivr.net/combine/...`) exactly as upstream does: tocbot, dayjs (+locale +plugins), GLightbox, clipboard.js, simple-jekyll-search, loading-attribute-polyfill, Mermaid (conditionally).

---

## 10. Feature matrix

| Feature | Status |
| --- | --- |
| Sidebar layout, avatar, site title/subtitle | ported |
| Top bar: breadcrumb, mobile search bar, hamburger | ported |
| Home post cards (image, summary, date, categories, pin badge) | ported |
| Pagination | ported |
| Post page: meta, hero image + LQIP, author, read time, pageviews | ported |
| Table of contents — desktop panel + mobile dialog | ported (tocbot) |
| Heading anchors | ported |
| Code blocks: header, language label, copy button, line numbers | ported (Chroma) |
| Image popup (GLightbox) + lazy loading + shimmer | ported |
| Tables with horizontal scroll wrapper | ported |
| Task lists, footnotes, description lists | ported |
| Prompt callouts (tip/info/warning/danger) | ported via shortcode |
| Tags page, tag term pages | ported |
| Categories page (2-level tree + collapse) | ported |
| Archives page (year timeline) | ported |
| Search (client-side, JSON index) | ported |
| Recently-updated panel, trending tags | ported |
| Related posts, prev/next navigation | ported |
| Dark / light / system mode + persistence | ported |
| Share buttons + copy link | ported |
| Comments: Disqus, Utterances, Giscus | ported |
| Analytics: Google, GoatCounter, Umami, Matomo, Cloudflare, Fathom | ported |
| Pageviews (GoatCounter) | ported |
| "Edit this post" link | ported |
| MathJax, Mermaid | ported |
| SEO: OG, Twitter card, canonical, JSON-LD, verification meta | ported (JSON-LD is new; jekyll-seo-tag had none) |
| RSS / sitemap / robots | Hugo built-ins |
| i18n | all 34 upstream locales (`i18n/<code>.toml`, plus bare-subtag aliases) |
| PWA: installable, offline cache, update toast | ported (`/sw.js` generated, `/site.webmanifest`, `app.min.js`) |
| Shortcodes for the Jekyll embeds | `youtube`, `bilibili`, `spotify`, `twitch`, `video`, `audio` |
| Image alignment / size / LQIP / caption classes | ported via the `img` shortcode |
| Author profiles from `_data/authors.yml` | ported (`data/authors.yml`, id → name + link) |
| Self-hosted third-party assets (`assets.self_host`) | ported (`data/origin/{cors,basic}.yml`, `static/lib/`) |
| Mastodon share (web component) | ported, including `instances` |
| Atom/RSS at `/feed.xml` | ported (`[outputFormats.RSS] baseName = "feed"`) |
| Web app manifest | ported (`/site.webmanifest` output) |
| PurgeCSS pass over Bootstrap | opt-in script (not part of `npm run build`) |

---

## 11. Deviations from upstream (and why)

1. **Bootstrap is a separate, un-purged file.** Upstream runs PurgeCSS over `bootstrap.min.css` using the rendered HTML. The theme ships the full 232 KB file (≈30 KB gzipped) so the CSS never breaks when a user adds a Bootstrap class in their own content. `npm run build:css:purge` reproduces the upstream reduction — measured **39.1 KB** with the same safelist.
2. **Sass is pre-compiled.** Hugo's non-extended builds cannot compile SCSS, and Hugo's bundled libsass does not support `@use`. `npm run build:css` reproduces the CSS byte-for-byte from the upstream sources.
3. **`include_cached` → plain partials.** Hugo caches partial results itself; `include_cached` has no equivalent and no benefit here.
4. **Kramdown attribute lists have no Hugo counterpart.** Hence the `prompt` / `filepath` shortcodes and fenced-code attributes. A Chirpy site migrating to Hugo must rewrite those markers (mechanical; documented above).
5. **PWA is regenerated, not copied.** Upstream's `swconf.js` was a Jekyll template and `app.js` read `register`/`baseurl` from URL parameters. Here the worker is emitted by Hugo (`layouts/index.sw.js` → `/sw.js`, JSON-encoded precache + deny lists) and `app.js` reads `data-register` / `data-sw` attributes. Behaviour is the same: precache on install, network-first with cache fill, `SKIP_WAITING` update flow, toast prompt, unregister when caching is disabled.
6. **Locales:** all 34 upstream locales are generated by `scripts/import-locales.mjs` (YAML → TOML, `:LICENSE_NAME`/`:PLATFORM` placeholders rewritten to Go template args, `strftime` → Go layout). Missing keys fall back to English per message. `fr.toml` and `en.toml` are hand-written and kept as the fallback pair.
7. **Search index content** is truncated to 4,000 characters per post (upstream embeds full text). Titles, categories and tags are always indexed.
8. **Manifest path.** Upstream serves `/assets/img/favicons/site.webmanifest`; Hugo emits `/site.webmanifest` (output format), linked from `<head>` when PWA is on.
9. **Pagination URLs** are Hugo's `/page/N/` instead of `/pageN/`.
10. **RSS URL** is `/feed.xml` (matching upstream); Hugo's default `/index.xml` is replaced by the output-format override.
11. **Related posts weighting** is `2/1` instead of `1/0.5` — same ordering, integer arithmetic.
12. **Pinned pagination** is deterministic across pages (see §7) rather than per-page spliced.
13. **Breadcrumb** covers home / term / page; upstream's multi-segment builder for arbitrary URL depth was simplified because Hugo pages are shallow.
14. **`math: true`** loads MathJax 4 with an inline-math config; upstream wrote a generated `mathjax.js` file from `_data/origin`.
15. **Self-hosting caveat:** MathJax (20 MB) and Mermaid (3.2 MB) are always loaded from the CDN, even with `params.assets.self_host.enabled`; every other library, the web fonts and Font Awesome are served from `static/lib/` (2.4 MB).

---

## 12. Migrating an existing Chirpy site

1. Copy `content/posts/*.md` into your Hugo site's `content/posts/`. Front matter is compatible except `author: <authors.yml key>` → a plain name string.
2. Set `theme = "chirpy"`, `[permalinks] posts = "/posts/:slug/"`, `[taxonomies]` with `tag`/`category`, `[outputs] home = ["HTML","JSON"]`, `[markup.goldmark.renderer] unsafe = true`, `[markup.highlight] noClasses = false`.
3. Rewrite the four kramdown markers: `{: .prompt-* }` → `prompt` shortcode, `{: .filepath }` → `filepath` shortcode, `{: file='…' }` → `{file="…"}` on the fence, `width=`/`height=` image attributes are dropped by the image hook.
4. Move `_tabs/*.md` to `content/about.md` etc. and declare them in `[[menus.main]]` with `params.icon`.
5. Re-run `npm run build` if you change anything under `assets/scss` or `assets/js/src`; otherwise nothing else is required.

---

## 13. Verification performed

| Check | Result |
| --- | --- |
| `hugo` (dev) on `exampleSite` | exit 0, 0 errors |
| `hugo --minify -e production` | exit 0, 0 errors, 1.2 MB output |
| Home cards + pinned badge + pagination | screenshot @1440 / @780 / @390 |
| Post page, TOC panel | 29 tocbot links populated; mobile dialog 29 links |
| Code blocks | header, label (`Shell`), copy button, gutter, Chroma tokens |
| Tables, prompts, task lists, footnotes, images | markup inspected in built HTML |
| Categories page | `Blogging → Demo, Tutorial` tree with counts and collapse ids |
| Tags / archives | rendered, active nav state correct |
| Search | "hugo" → 3 result cards, categories/tags filled from JSON index |
| Dark mode | `data-bs-theme=dark` applied, sidebar/cards/toggle icon follow |
| 404 | served with the themed layout |
| Console errors | none on home, post, categories, tags, archives |
| Comments — giscus | iframe loads in-page (live network), theme-switch messaging wired |
| Comments — utterances / disqus | script + config emitted; disqus lazy-load observer present |
| Comments off | no provider markup when `params.comments.provider` is empty or `comments: false` |
| PWA | service worker `activated` on first load; page served **offline** with the network disabled |
| Analytics | all 6 providers + GoatCounter pageviews injected in production |
| Locales | `de` and `ja` builds render translated UI (`Startseite`, `ホーム`, …) |
| Self-hosted assets | `/lib/**` URLs emitted, MathJax/Mermaid still CDN |
| Embeds | video/audio sources with MIME lookup, YouTube/Spotify/Twitch/Bilibili iframes |
| Image layouts | `w-75 normal` centred, `w-50 left` floated with text wrap, popup wrapper |

---

## 14. Known gaps / next steps

- PurgeCSS pass to shrink Bootstrap 5.9× (script works, not wired into `npm run build`).
- MathJax/Mermaid stay on the CDN even in self-host mode (size).
- Per-page `lang:` front matter from Jekyll has no equivalent; use Hugo's multilingual content instead.
- Git-based `lastmod` in the demo (`enableGitInfo` is off; the "Recently Updated" panel orders by `date`).
- No automated visual regression test — the screenshots were checked by hand.
