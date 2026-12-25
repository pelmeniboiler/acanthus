// The demos, each one page with everything it needs in it: npm run demo writes them all to demo/out/.
// window     a window dragged through a panel of scroll, the scroll making way for it (live() in src/english-scroll.mjs)
// draw       a shape drawn by hand, or read from an SVG or DXF, filled, and saved as SVG, DXF or STL
// article    a page of text with scroll for its border and its ornaments
// automaton  scroll that grows by itself, cell by cell (src/scroll-automaton.mjs)
// node demo/build.mjs draw   makes one of them.
import { build } from 'esbuild';
import { openSync } from 'fontkit';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = f => fileURLToPath(new URL(f, import.meta.url));
const worker = `
  import { live, scrollwork } from './english-scroll.mjs';
  import { readDrawing, flatten, writeSvg, writeDxf, writeStl, reliefOf, zipped } from './scroll-files.mjs';
  let engine = null, set = 0;
  onmessage = ({ data: d }) => {
    if (d.read !== undefined) { try { return postMessage({ drawing: readDrawing(d.read) }); } catch (e) { return postMessage({ error: e.message }); } }
    if (d.save) {
      try {
        const { kind, fill, k, o, from, more, inches, tool, plate, name, bare } = d.save, put = ([x, y]) => [(x - o[0]) / k, (y - o[1]) / k];
        const design = scrollwork(fill.rings, { composed: fill.composed, symmetry: fill.symmetry, bloom: fill.bloom, arms: fill.arms, border: fill.border, seed: fill.seed, size: fill.size, detail: Math.max(fill.size / 42, fill.least ?? 0.6), ink: '#000', paper: '#fff' });
        const flat = flatten(design, { put, tool: kind === 'stl' ? 0 : tool }), rings = from?.rings ?? design.plan.rings.map(r => r.map(put)), dxf = () => writeDxf(flat, { from, rings, more: more.map(r => r.map(put)), inches });
        const data = kind === 'svg' ? writeSvg(flat, { from, rings, more: more.map(r => r.map(put)) }) : kind === 'stl' ? writeStl(reliefOf(flat, plate)) : bare ? dxf() : zipped(name + '.dxf', dxf());
        return postMessage({ data, name: name + '.' + (kind === 'dxf' && !bare ? 'zip' : kind) });
      } catch (e) { return postMessage({ error: e.message }); }
    }
    if (d.fill) {
      // What has grown so far, a few times a second: only if it takes long enough to be worth showing.
      let told = performance.now() + 100, fresh = true, bodies = [];
      const grown = f => {
        if (!f) { fresh = true; bodies = []; return; }
        const line = r => 'M' + r.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'z';
        bodies.push(f.pieces ? f : { body: line(f.body) + (f.hole ? line(f.hole) : ''), marks: f.marks?.map(list => list.map(line).join('')) });
        if (performance.now() - told < 150) return;
        postMessage({ n: d.n, grown: bodies, fresh }); told = performance.now(); fresh = false; bodies = [];
      };
      const t = performance.now(), { rings, seed, size, least = 0.6, composed, symmetry, bloom, arms, border, holes, axis } = d.fill;
      try { const { pieces, plan, frame } = scrollwork(rings, { ...(d.show && { grown }), composed, symmetry, bloom, arms, border, ...(holes && { holes }), ...(axis && { axis }), seed, size, detail: Math.max(size / 42, least), ink: 'var(--ink)', paper: 'var(--paper)' }); return postMessage({ n: d.n, frame, bloom: plan.bloom, pieces, unit: plan.size / 2500, from: [0, 1].map(k => Math.min(...plan.rings.flat().map(p => p[k]))), rings: plan.rings, ms: performance.now() - t }); }
      catch (e) { return postMessage({ n: d.n, error: e.message }); }
    }
    if (d.start) {
      const { W, H, seed } = d.start, size = Math.sqrt((W * H) / 83);
      engine = live([[0, 0], [W, 0], [W, H], [0, H]], { seed, size, detail: size / 42, holes: 'plain', ink: 'var(--ink)', paper: 'var(--paper)' });
      set = d.set; const u = engine.home.plan.size / 2500;
      return postMessage({ set, home: engine.home.pieces, outlines: engine.outlines, kin: engine.home.forms.map(f => (f.kind === 'scroll' || !f.parent ? -1 : f.parent.id)), view: [0, 0, W / u, H / u].join(' ') });
    }
    const t = performance.now(), { gone, pieces, outlines } = d.set === set ? engine.around(d.ring) : { gone: [], pieces: [], outlines: [] };
    postMessage({ set: d.set, n: d.n, gone, pieces, outlines, ms: performance.now() - t });
  };`;
const engine = async name => (await build({ stdin: { contents: name === 'automaton' ? `export * from './scroll-automaton.mjs';` : worker, resolveDir: here('../src') }, bundle: true, format: 'iife', globalName: 'automaton', target: 'es2022', write: false })).outputFiles[0].text;
const cursors = readFileSync(here('theme/cursors.css'), 'utf8').trim();
const font = `data:font/woff2;base64,${readFileSync(here('theme/FrankRuhl-latin.woff2')).toString('base64')}`;
const heading = `data:font/woff2;base64,${readFileSync(here('theme/Selyodka.woff2')).toString('base64')}`;
// The letter the article opens with, as an outline, at its heaviest: scroll is grown round it.
const initial = () => {
  const { path, bbox: b } = openSync(here('../test/fonts/FrankRuhl.ttf')).getVariation({ wght: 900 }).glyphForCodePoint('L'.codePointAt(0)), k = 1 / Math.max(b.maxX - b.minX, b.maxY - b.minY);
  return path.commands.map(({ command, args }) => ({ moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' })[command] + args.map((v, i) => +((i % 2 ? (b.maxY + b.minY) / 2 - v : v - (b.maxX + b.minX) / 2) * k).toFixed(4)).join(' ')).join('');
};
mkdirSync(here('out'), { recursive: true });
for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['window', 'draw', 'article', 'automaton']) {
  const text = await engine(name);
  const page = readFileSync(here(`${name}.html`), 'utf8').replace('HEADING', () => heading).replace('INITIAL', initial).replace('FONT', () => font).replace('CURSORS', () => cursors).replace('ENGINE', () => text.replace(/<\/script/g, '<\\/script'));
  writeFileSync(here(`out/${name}.html`), page);
  console.log(`demo/out/${name}.html, ${(page.length / 1024).toFixed(0)} KB`);
}
