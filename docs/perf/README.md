# Measurement notes

## Browser and scope

[Native sample results](native.json) were collected in a single Chrome session on Windows with ANGLE D3D11 on Intel UHD Graphics 630. The viewport was 1280 × 800. The first visit used a fresh browser context and later visits shared the asset cache. The site ran from a local production server. These measurements do not predict mobile network times.

| View | WebGL readiness | Main draw calls | Main triangles | p95 callback interval |
| --- | ---: | ---: | ---: | ---: |
| Doha Tower | 1,900 ms | 28 | 172,028 | 17 ms |
| Katara Towers, blue hour | 1,000 ms | 26 | 144,266 | 18 ms |
| Tornado, level 30 | 1,460 ms | 53 | 161,114 | 17 ms |
| The Torch, revolving restaurant | 873 ms | 47 | 112,986 | 17 ms |

- The first-ready value is observed at the app’s WebGL ready signal. It can differ from the first fully painted detailed frame.
- The browser callback sample takes 120 requestAnimationFrame intervals per view and rounds the 95th percentile to milliseconds. The renderer draws on demand with scheduled updates at rest. Callback spacing alone cannot establish a sustained 60 rendered frames per second.
- Draw calls and triangle counts come from the preceding main pass, exposed on the canvas when opened with `?metrics=1`. The numbers exclude additional shadow or reflection passes.
- The route gzip check counted 133 KiB in seven synchronous JavaScript files against a 220 KiB limit. It does not include the lazy 3D runtime, fonts or the opening image.
- A separate [software-rendered smoke sample](desktop.json) from an earlier build showed stalls of hundreds of milliseconds on SwiftShader. Software renderers now default to the lowest tier. Use native acceleration for the presentation.

## Repeated visits

A [separate navigation test](cycle.json) before the final room entrance adjustment made 15 building visits in three groups of five. After every group the WebGL renderer reported 187 geometries and two textures. Chrome reported no uncaught page errors. Across four chapter transitions the 192 browser callback intervals had a 95th percentile of 18 ms and a maximum of 21 ms. These counters do not measure heap size, GPU bytes or long-term memory retention.

## Reproduction

Run `node tests/visual/profile.mjs --native` with the production app on port 3200 for the Windows graphics path. Omit the flag for the software path. Use `node tests/visual/cycle.mjs` for the chapter and navigation sample. After collecting fresh values, run `node scripts/summary.mjs` to refresh the offline screening page. Update the review table when reporting a new build.

## Release work

The device matrix requires physical tests on Safari, modern and older phones, and discrete GPUs. Collect full frame and memory traces through portal, lift, cutaway and interior sequences. Include offscreen rendering costs, long tasks, cache behavior, layout shift, bundle waterfall, network throttling, assistive technology review and Lighthouse. The checks here do not certify those budgets.
