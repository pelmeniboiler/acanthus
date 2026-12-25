# ACANTHUS

**Automated Curve And Node Toolpath Handler for Undulating Scrolls**: give it any shape, and it fills it with
engravers' scroll.

![A long panel of English scroll, two great spirals either side of a flower](docs/panel.svg)

| ![A circle](docs/circle.svg) | ![A star](docs/star.svg) | ![A heart with a vine border](docs/heart.svg) | ![A triangle with a hole near each corner](docs/holes.svg) |
| --- | --- | --- | --- |

It reads the shape first. A heart gets two great spirals, one mirroring the other; a triangle or a star turns about its
middle; holes become the eyes of scrolls or the hearts of flowers. Smaller scrolls spring from the backs of larger ones,
and leaves fill what is left. Every spiral keeps to its curve: if one won't fit, something else goes there.

## Use it

```bash
npm install github:pelmeniboiler/acanthus
```

```js
import { scrollwork } from 'acanthus';

const { svg } = scrollwork([[[0, 0], [600, 0], [600, 400], [0, 400]]], { composed: true, border: 'vine' });
```

The first ring of points is the outline; any others are holes or separate islands. From the command line, a shape can be
an SVG or a list of rings in JSON:

```bash
npx acanthus shape.svg out.svg --composed yes --border laurel --seed 3
```

On a web page, with nothing to install:

```html
<script type="module">
  import { scrollwork } from 'https://cdn.jsdelivr.net/gh/pelmeniboiler/acanthus@0.1/dist/acanthus.mjs';
</script>
```

| Option | What it does |
| --- | --- |
| `composed` | `true` to design for the shape, as in the pictures above. Left out, it simply fills. |
| `border` | `vine`, `laurel`, `rope`, `wave`, `braid`, `leaves`, `beads` or `teeth` |
| `size`, `detail` | the radius of a full scroll, and the finest mark your tool can make, in the shape's units |
| `seed` | another number, another design |
| `symmetry`, `bloom` | which way it is composed, if you'd rather say |
| `inner` | a logo to grow round |

The rest are described at the top of [src/english-scroll.mjs](src/english-scroll.mjs).

`acanthus/files` reads SVG and DXF at their true size, and writes SVG, DXF and STL, the STL carved with rounded or
chamfered edges. `acanthus/automaton` grows scroll by itself, a cell at a time. `acanthus/text` turns words in a font
into something to grow round.

The American style (`style: 'american'`) and the `wings` motif are in here but unfinished.

## Change it

```bash
npm ci
npm test
npm run demo     # the live demos, into demo/out/
npm run build    # dist/ and the pictures above
```

Open a pull request against `src/`; you needn't commit `dist/` or `docs/`. Once it's merged, CI rebuilds them and
publishes a release.

## License

[MIT](LICENSE). The fonts in `test/fonts/` and Frank Ruhl in `demo/theme/` are under the SIL Open Font License, and
Selyodka is CC0. `test/shzh.svg` is pelmeniboiler's own mark, here only to test with, and isn't under the MIT license.
