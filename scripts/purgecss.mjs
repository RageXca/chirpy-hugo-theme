/**
 * Optional: shrink Bootstrap by removing the classes this theme never emits.
 * Run AFTER a site build has produced templates (`npm run build:css:purge`).
 * Mirrors upstream `purgecss.js` incl. its safelist.
 */
import { PurgeCSS } from 'purgecss';
import fs from 'node:fs';

const config = {
  content: ['layouts/**/*.html', 'assets/js/src/**/*.js'],
  css: ['node_modules/bootstrap/dist/css/bootstrap.min.css'],
  keyframes: true,
  variables: true,
  safelist: {
    standard: [/^collaps/, /^w-/, 'shadow', 'border', 'kbd'],
    greedy: [/^col-/, /tooltip/]
  }
};

const result = await new PurgeCSS().purge(config);
fs.writeFileSync('assets/css/bootstrap.css', result[0].css);
console.log(`> assets/css/bootstrap.css: ${(result[0].css.length / 1024).toFixed(1)} KB (purged)`);
