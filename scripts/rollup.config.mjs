import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import fs from 'fs';

const SRC = 'assets/js/src';
const DIST = 'assets/js/dist';

const banner = `/*!
 * chirpy-hugo v1.0.0 | port of jekyll-theme-chirpy | MIT Licensed
 */`;

const isProd = process.env.BUILD !== 'development';

fs.rmSync(DIST, { recursive: true, force: true });
console.log(`> Directory "${DIST}" has been cleaned.`);

let hasWatched = false;

function build(filename, { src = SRC, outputName = null, file = null } = {}) {
  const shouldWatch = hasWatched ? false : true;

  if (!hasWatched) {
    hasWatched = true;
  }

  return {
    input: `${src}/${filename}.js`,
    output: {
      file: file || `${DIST}/${filename}.min.js`,
      format: 'iife',
      ...(outputName !== null && { name: outputName }),
      banner,
      sourcemap: !isProd
    },
    ...(shouldWatch && { watch: { include: `${SRC}/**/*.js` } }),
    plugins: [
      babel({
        babelHelpers: 'bundled',
        presets: ['@babel/env'],
        plugins: [
          '@babel/plugin-transform-class-properties',
          '@babel/plugin-transform-private-methods'
        ]
      }),
      nodeResolve(),
      isProd && terser()
    ]
  };
}

export default [
  build('commons'),
  build('home'),
  build('categories'),
  build('page'),
  build('post'),
  build('misc'),
  build('theme', { outputName: 'Theme' }),
  build('app', { src: `${SRC}/pwa` })
];
