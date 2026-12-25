# ACANTHUS

- src/english-scroll.mjs is the router: its opening comment explains the options, and its numbered sections the stages.
  One scroll's anatomy is in scroll-anatomy.mjs, how a shape is read in scroll-plan.mjs.
- Nothing is ever bent, squashed or cut off to fit. Every spiral opens by the golden ratio each half turn
  (`deformed()`, `TRUE`); where one won't fit, something else goes. Leaves end round. A heart's great spirals stay
  inside its border.
- It must run on a potato. The ground is a map of distances, and those tell ahead of time what needn't be tried: how much
  smaller a scroll must be before it could fit (`tightens`), how far along it is certainly clear (`sure`), and when a kind
  can no longer beat the best (`hopeless`). They only skip what is sure to fail or pass, so a change to them must leave
  every drawing byte for byte the same. In what runs millions of times, make no arrays, objects or closures.
- `npm run review` scores the filled shapes and draws them to .cache/scroll-review.png. Look at the picture: the scores
  don't see everything. `test/scroll-review.json` is the score to beat; `npm run review -- --keep` keeps a better one.
- American style isn't ready: keep it out of demos and pictures. The wings wait for her drawing.
- The core has no dependencies; only scroll-files.mjs (clipper2-ts, earcut, delaunator, constrainautor) and
  text-path.mjs (fontkit) do.
- The demos wear pelmeniboiler.github.io's theme: two colours, no motion, its own cursors (demo/theme/), and nothing
  drawn by the browser. Don't alter test/shzh.svg, her mark.
- main is prod: a push to it is tested, and dist/ and docs/ rebuilt and released (.github/workflows/build.yml): the
  version in package.json, or the next patch if that is out already. Don't merge what isn't ready.
- The code came from pelmeniboiler.github.io, history and all.
