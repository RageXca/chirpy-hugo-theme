{{- /*
  Service worker — generated at /sw.js.
  Port of `_javascript/pwa/sw.js` + the Jekyll-generated `assets/js/data/swconf.js`.
  Requires `home = ["HTML", "JSON", "SW"]` in the site's [outputs].
*/ -}}
{{- $pwa := site.Params.pwa | default dict -}}
{{- $cache := $pwa.cache | default dict -}}
{{- $enabled := $cache.enabled | default false -}}

{{- $precache := slice -}}
{{- $deny := slice -}}

{{- if $enabled -}}
  {{- with resources.Get "css/chirpy.css" }}{{ $precache = $precache | append (. | minify | fingerprint).RelPermalink }}{{ end -}}
  {{- with resources.Get "css/bootstrap.css" }}{{ $precache = $precache | append (. | minify | fingerprint).RelPermalink }}{{ end -}}
  {{- with resources.Get "js/dist/theme.min.js" }}{{ $precache = $precache | append (. | fingerprint).RelPermalink }}{{ end -}}
  {{- $precache = $precache | append ("/" | relLangURL) -}}
  {{- range site.Menus.main -}}
    {{- $u := .URL -}}
    {{- with .Page }}{{ $u = .RelPermalink }}{{ end -}}
    {{- $precache = $precache | append $u -}}
  {{- end -}}
  {{- $precache = $precache | append ("categories/" | relLangURL) ("tags/" | relLangURL) ("archives/" | relLangURL) -}}
  {{- $precache = uniq $precache -}}

  {{- /* Never cache third-party endpoints used by comments / analytics. */ -}}
  {{- $provider := "" -}}
  {{- with site.Params.comments }}{{ $provider = .provider | default "" }}{{ end -}}
  {{- if eq $provider "disqus" }}{{ $deny = $deny | append `disqus\.com` }}{{ end -}}
  {{- if eq $provider "utterances" }}{{ $deny = $deny | append `utteranc\.es` }}{{ end -}}
  {{- if eq $provider "giscus" }}{{ $deny = $deny | append `giscus\.app` }}{{ end -}}

  {{- $a := site.Params.analytics | default dict -}}
  {{- with $a.google }}{{ with .id }}{{ $deny = $deny | append `googletagmanager\.com` }}{{ end }}{{ end -}}
  {{- with $a.goatcounter }}{{ with .id }}{{ $deny = $deny | append `\.zgo\.at` }}{{ end }}{{ end -}}
  {{- with $a.cloudflare }}{{ with .id }}{{ $deny = $deny | append `\.cloudflareinsights\.com` }}{{ end }}{{ end -}}
  {{- with $a.fathom }}{{ with .id }}{{ $deny = $deny | append `\.usefathom\.com` }}{{ end }}{{ end -}}
  {{- with $a.umami }}{{ if and .id .domain }}{{ $deny = $deny | append (printf `%s` (replace .domain "." `\.`)) }}{{ end }}{{ end -}}
  {{- with $a.matomo }}{{ if and .id .domain }}{{ $deny = $deny | append (printf `%s` (replace .domain "." `\.`)) }}{{ end }}{{ end -}}

  {{- $pv := site.Params.pageviews.provider | default "" -}}
  {{- if eq $pv "goatcounter" }}{{ $deny = $deny | append `\.goatcounter\.com` }}{{ end -}}

  {{- with $cache.deny_paths -}}
    {{- range . -}}
      {{- $u := . | absURL -}}
      {{- $deny = $deny | append (replace (replace $u "." `\.`) "/" `\/`) -}}
    {{- end -}}
  {{- end -}}
{{- end -}}

const swconf = {
{{- if $enabled }}
  cacheName: 'chirpy-{{ now.Unix }}',
  precacheUrls: {{ $precache | jsonify }},
  denyUrls: {{ $deny | jsonify }},
  purge: false
{{- else }}
  purge: true
{{- end }}
};

const purge = swconf.purge;
const denyRegexes = (swconf.denyUrls || []).map((regex) => new RegExp(regex));

function verifyUrl(url) {
  const requestUrl = new URL(url);

  if (requestUrl.protocol !== 'http:' && requestUrl.protocol !== 'https:') {
    return false;
  }

  return !denyRegexes.some((regex) => regex.test(url));
}

self.addEventListener('install', (event) => {
  if (purge) {
    return;
  }

  event.waitUntil(
    caches.open(swconf.cacheName).then((cache) => {
      return cache.addAll(swconf.precacheUrls);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (purge) {
            return caches.delete(key);
          } else if (key !== swconf.cacheName) {
            return caches.delete(key);
          }

          return undefined;
        })
      );
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.headers.has('range')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        return response;
      }

      return fetch(event.request).then((response) => {
        const url = event.request.url;

        if (purge || event.request.method !== 'GET' || !verifyUrl(url)) {
          return response;
        }

        const responseToCache = response.clone();

        caches.open(swconf.cacheName).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      });
    })
  );
});
