// dist/: the router as single files for a web page, with nothing to install; and docs/, the README's pictures.
// The same sources make the same bytes.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { scrollwork } from '../src/index.mjs';

const here = f => fileURLToPath(new URL(f, import.meta.url));
mkdirSync(here('../dist'), { recursive: true });
mkdirSync(here('../docs'), { recursive: true });

const own = readFileSync(here('../LICENSE'), 'utf8');
const banner = { js: '/*! ACANTHUS, https://github.com/pelmeniboiler/acanthus, MIT. See LICENSE.txt beside this file. */' };
for (const [name, from] of [['acanthus', 'index'], ['acanthus-files', 'scroll-files'], ['acanthus-automaton', 'scroll-automaton']])
  await build({ entryPoints: [here(`../src/${from}.mjs`)], outfile: here(`../dist/${name}.mjs`), bundle: true, minify: true, format: 'esm', target: 'es2022', banner, legalComments: 'none' });
const others = ['clipper2-ts', 'earcut', 'delaunator', '@kninnug/constrainautor', 'robust-predicates'];
writeFileSync(here('../dist/LICENSE.txt'), `${own}\n\nacanthus-files.mjs also has these in it:\n${others.map(n => `\n---- ${n} ----\n\n${readFileSync(here(`../node_modules/${n}/LICENSE`), 'utf8').trim()}\n`).join('')}`);

const ring = (r, n = 120, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
const star = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI - Math.PI / 2, r = i % 2 ? 150 : 310; return [r * Math.cos(a), r * Math.sin(a)]; });
const heart = Array.from({ length: 160 }, (_, i) => { const t = (i / 160) * 2 * Math.PI; return [17 * 16 * Math.sin(t) ** 3, -17 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
const pictures = {
  panel: [[[[0, 0], [1000, 0], [1000, 300], [0, 300]]], { seed: 2 }],
  circle: [[ring(290)], {}],
  star: [[star], {}],
  heart: [[heart], { border: 'vine' }],
  holes: [[[[0, -330], [320, 230], [-320, 230]], ring(38, 60, 0, -190), ring(38, 60, 205, 165), ring(38, 60, -205, 165)], {}],
};
for (const [name, [rings, options]] of Object.entries(pictures)) writeFileSync(here(`../docs/${name}.svg`), scrollwork(rings, { composed: true, seed: 1, ink: '#000', paper: '#fff', ...options }).svg + '\n');
