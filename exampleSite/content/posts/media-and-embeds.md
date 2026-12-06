---
title: Media, Embeds and Image Layouts
description: Every media feature of the Jekyll theme, expressed as Hugo shortcodes — video, audio, YouTube, Bilibili, Spotify, Twitch, aligned images and LQIP.
date: 2019-08-10 09:15:00 +0800
categories: [Blogging, Demo]
tags: [media, embeds]
---

## Video and audio

The `video` and `audio` shortcodes accept a local path (resolved through `media_subpath` + `cdn`) or a full URL, plus alternative source types and a caption:

```text
{{</* video src="/media/sample.mp4" title="A caption" types="webm|ogv" poster="/media/cover.png" muted=true */>}}
{{</* audio src="https://example.com/track.mp3" title="A track" types="ogg" */>}}
```

{{< video src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" title="A video served from a URL" muted=true >}}

{{< audio src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3" title="A short audio clip" >}}

## Third-party embeds

{{< prompt info >}}
Hugo's built-in `youtube` shortcode is shadowed by the theme so the iframe keeps Chirpy's `.embed-video` class and `loading="lazy"`.
{{< /prompt >}}

{{< youtube Balreaj8Yqs >}}

```text
{{</* bilibili BV1J441137HQ */>}}
{{</* spotify id="4cOdK2wGLETKBW3PvgPWqT" compact=true dark=true */>}}
{{</* twitch 123456789 */>}}
```

{{< spotify id="4cOdK2wGLETKBW3PvgPWqT" compact=true >}}

## Image layouts

`img` reproduces the kramdown attribute classes: `normal`, `left`, `right`, `light`, `dark`, `w-*`, `shadow`, `rounded-10`, plus `width`/`height`, `lqip` and `caption`.

```text
{{</* img src="/posts/20190808/mockup.png" class="w-75 normal" width=972 height=589 caption="Full width, centred" */>}}
{{</* img src="/posts/20190808/mockup.png" class="w-50 left" */>}}
```

{{< img src="/posts/20190808/mockup.png" class="w-75 normal" alt="Desktop view" width=972 height=589 caption="Full width, centred" >}}

{{< img src="/posts/20190808/mockup.png" class="w-50 left" alt="Floated left" >}}

Praesent maximus aliquam sapien. Sed vel neque in dolor pulvinar auctor. Maecenas pharetra, sem sit amet interdum posuere, tellus lacus eleifend magna, ac lobortis felis ipsum id sapien. Proin ornare rutrum metus, ac convallis diam volutpat sit amet. Phasellus volutpat, elit sit amet tincidunt mollis, felis mi scelerisque mauris, ut facilisis leo magna accumsan sapien.

A plain Markdown image goes through the render hook (popup + lazy loading + `media_subpath` + `cdn`):

![Desktop View](/posts/20190808/mockup.png)
