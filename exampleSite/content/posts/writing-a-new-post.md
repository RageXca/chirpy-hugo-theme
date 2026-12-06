---
title: Writing a New Post
description: How to create a post with the Hugo port of Chirpy — front matter, heads, images, and the migration rules from Jekyll.
date: 2019-08-08 14:10:00 +0800
categories: [Blogging, Tutorial]
tags: [writing, hugo]
---

## Naming and location

Posts live in `content/posts/` as `YYYY-MM-DD-title.md` (or any name — Hugo sorts by the `date` in front matter). The permalink is set by `permalinks.posts = "/posts/:slug/"` in `hugo.toml`, which reproduces the Jekyll `permalink: /posts/:title/` default.

## Front matter

```yaml
---
title: Title of the post
date: 2019-08-08 14:10:00 +0800
description: An optional description shown under the title and in the post card.
categories: [Top Category, Sub Category]
tags: [tag-a, tag-b]
pin: false          # pin the post to the top of the home page
hidden: false       # hide from the home page list (still reachable)
toc: true           # per-post TOC switch (site-wide switch: params.toc)
comments: true      # per-post comments switch
math: false         # load MathJax on this page
mermaid: false      # load Mermaid on this page
image:
  path: /posts/20190808/mockup.png
  alt: Alternative text
  lqip: data:image/webp;base64,...
media_subpath: /assets/img/posts/
---
```

Two Jekyll-only keys need translation:

| Jekyll | Hugo |
| --- | --- |
| `permalink: /posts/:title/` | `[permalinks] posts = "/posts/:slug/"` in the site config |
| `author: cotes` (key into `_data/authors.yml`) | `author: "Cotes Chung"` (a plain string) or `authors: ["A", "B"]` |

## Heads

All headings get an `id` (Goldmark `autoHeadingID`) and a `#` anchor, exactly like the Jekyll build. Use `params.toc = true` to keep the right-hand table of contents.

## Code blocks

Fenced blocks are wrapped by `layouts/_markup/render-codeblock.html` into Chirpy's markup: a header with the language label, a copy button, and a line-number gutter.

```
A block with no language still gets a header and a copy button.
```

Add a file name instead of a language label with an attribute:

```yaml {file="config/_default/params.toml"}
params:
  toc: true
```

Disable the gutter for one block:

```text {linenos=false}
$ hugo --minify
```

## Images

`![alt](src)` goes through `layouts/_markup/render-image.html`, which adds the `popup img-link shimmer` wrapper used by GLightbox and the lazy-loading script.

![Desktop View](/posts/20190808/mockup.png)

## Tables

| Feature | Jekyll | Hugo |
| --- | --- | --- |
| Templating | Liquid | Go templates |
| Sass | jekyll-sass-converter | dart-sass (build step) |
| Highlighting | Rouge | Chroma |
| Pagination | jekyll-paginate | `pagination.pagerSize` |

## Prompts und shortcodes

{{< prompt tip >}}
The Jekyll `{: .prompt-tip }` attribute is replaced by the `prompt` shortcode: `{{</* prompt tip */>}}…{{</* /prompt */>}}`.
{{< /prompt >}}

{{< prompt warning >}}
Inline file paths use `{{</* filepath */>}}…{{</* /filepath */>}}` instead of `{: .filepath }`.
{{< /prompt >}}

Collapsible blocks are available too:

{{< details summary="A collapsible block" >}}
Content rendered from Markdown, hidden until expanded.
{{< /details >}}
