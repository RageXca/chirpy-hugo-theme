/**
 * Convert the upstream Jekyll locale files (`_data/locales/*.yml`) into Hugo
 * i18n files (`i18n/<code>.toml`).
 *
 *   node scripts/import-locales.mjs /path/to/jekyll-theme-chirpy/_data/locales
 *
 * Existing hand-written locales (en, fr) are left untouched unless --force.
 */
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const srcDir = process.argv[2];
const force = process.argv.includes('--force');
const outDir = 'i18n';

if (!srcDir) {
  console.error('usage: node scripts/import-locales.mjs <locales-dir> [--force]');
  process.exit(1);
}

// upstream path → theme i18n key
const MAP = [
  [['layout', 'post'], 'layout_post'],
  [['layout', 'category'], 'layout_category'],
  [['layout', 'tag'], 'layout_tag'],
  [['tabs', 'home'], 'home'],
  [['tabs', 'categories'], 'categories'],
  [['tabs', 'tags'], 'tags'],
  [['tabs', 'archives'], 'archives'],
  [['tabs', 'about'], 'about'],
  [['search', 'hint'], 'search_hint'],
  [['search', 'cancel'], 'cancel'],
  [['search', 'no_results'], 'no_results'],
  [['panel', 'lastmod'], 'lastmod'],
  [['panel', 'trending_tags'], 'trending_tags'],
  [['panel', 'toc'], 'toc'],
  [['copyright', 'license', 'template'], 'license_template'],
  [['copyright', 'license', 'name'], 'license_name'],
  [['copyright', 'license', 'link'], 'license_link'],
  [['copyright', 'brief'], 'copyright_brief'],
  [['copyright', 'verbose'], 'copyright_verbose'],
  [['meta'], 'meta_template'],
  [['not_found', 'statement'], 'not_found_statement'],
  [['notification', 'update_found'], 'update_found'],
  [['notification', 'update'], 'update'],
  [['theme', 'light'], 'theme_light'],
  [['theme', 'dark'], 'theme_dark'],
  [['theme', 'system'], 'theme_system'],
  [['post', 'written_by'], 'written_by'],
  [['post', 'posted'], 'posted'],
  [['post', 'updated'], 'updated'],
  [['post', 'words'], 'words'],
  [['post', 'pageview_measure'], 'pageview_measure'],
  [['post', 'read_time', 'unit'], 'read_time_unit'],
  [['post', 'read_time', 'prompt'], 'read_time_prompt'],
  [['post', 'edit'], 'edit_post'],
  [['post', 'relate_posts'], 'further_reading'],
  [['post', 'share'], 'share'],
  [['post', 'pin_prompt'], 'pinned'],
  [['post', 'button', 'next'], 'newer'],
  [['post', 'button', 'previous'], 'older'],
  [['post', 'button', 'copy_code', 'succeed'], 'copied'],
  [['post', 'button', 'share_link', 'title'], 'share_link_title'],
  [['post', 'button', 'share_link', 'succeed'], 'share_link_succeed'],
  [['categories', 'category_measure', 'singular'], 'category_singular'],
  [['categories', 'category_measure', 'plural'], 'category_plural'],
  [['categories', 'post_measure', 'singular'], 'post_singular'],
  [['categories', 'post_measure', 'plural'], 'post_plural'],
  [['df', 'post', 'dayjs'], 'date_format_dayjs'],
  [['df', 'archives', 'dayjs'], 'date_format_dayjs_archives']
];

const STRFTIME = [
  ['%Y', '2006'], ['%y', '06'], ['%B', 'January'], ['%b', 'Jan'],
  ['%m', '01'], ['%d', '02'], ['%e', '2'], ['%A', 'Monday'], ['%a', 'Mon'],
  ['%H', '15'], ['%M', '04'], ['%S', '05'], ['%I', '03'], ['%p', 'PM']
];

const get = (obj, keys) =>
  keys.reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);

function toToml(value) {
  // JSON strings are valid TOML basic strings once we keep unicode escapes out.
  return JSON.stringify(String(value));
}

function placeholders(value) {
  return value
    .replace(/:LICENSE_NAME/g, '{{ .license }}')
    .replace(/:PLATFORM/g, '{{ .platform }}')
    .replace(/:THEME/g, '{{ .theme }}');
}

const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.yml'));
let written = 0;

for (const file of files) {
  const code = file.replace(/\.yml$/, '').replace(/\u2011/g, '-').toLowerCase();
  if (!force && ['en', 'fr'].includes(code)) {
    console.log(`skip ${code} (hand-written)`);
    continue;
  }

  const data = yaml.load(fs.readFileSync(path.join(srcDir, file), 'utf8'));
  const lines = [`# Generated from upstream _data/locales/${file}`, ''];

  for (const [keys, name] of MAP) {
    const raw = get(data, keys);
    if (raw == null || raw === '') continue;
    lines.push(`[${name}]`, `other = ${toToml(placeholders(String(raw)))}`, '');
  }

  const strftime = get(data, ['df', 'post', 'strftime']);
  if (strftime) {
    let layout = String(strftime);
    for (const [from, to] of STRFTIME) layout = layout.split(from).join(to);
    if (!/%/.test(layout)) {
      lines.push('[date_format]', `other = ${toToml(layout)}`, '');
    }
  }

  const arch = get(data, ['df', 'archives', 'strftime']);
  if (arch) {
    let layout = String(arch);
    for (const [from, to] of STRFTIME) layout = layout.split(from).join(to);
    if (!/%/.test(layout)) {
      lines.push('[date_format_archives]', `other = ${toToml(layout)}`, '');
    }
  }

  fs.writeFileSync(path.join(outDir, `${code}.toml`), lines.join('\n'));

  // Also expose the bare language subtag (`ja-jp` → `ja`) so sites that declare
  // `defaultContentLanguage = "ja"` find the translations too. Never overwrite a
  // hand-written locale (en/fr).
  const primary = code.split('-')[0];
  if (primary !== code) {
    const aliasPath = path.join(outDir, `${primary}.toml`);
    if (!fs.existsSync(aliasPath)) {
      fs.writeFileSync(aliasPath, lines.join('\n'));
    }
  }

  written += 1;
}

console.log(`wrote ${written} locale files to ${outDir}/`);
