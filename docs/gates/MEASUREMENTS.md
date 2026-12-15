# Review evidence

The [consolidated status](STATUS.md) covers phases P0 through P12. Evidence is indexed here to avoid duplicating recordings and to keep incomplete release gates explicit.

| Area | Evidence |
| --- | --- |
| Data and navigation | [Checks](../../lib/data/check.ts) · [unit tests](../../tests/unit/data.test.ts) · [browser tests](../../tests/e2e/tour.spec.ts) · [route checks](../../tests/e2e/static.spec.ts) |
| Landmark geometry | [Outline hashes](../../tests/unit/__snapshots__/data.test.ts.snap) · [all 13 rendered landmarks](../../public/img/fallback) |
| City | [Film](../film/city.mp4) · [4K film](../film/city-4k.mp4) · [opening](../frames/hero.webp) · [skyline](../frames/choose.webp) |
| Visits | [Torch](../film/torch.mp4) · [Tornado](../film/tornado.mp4) · [elevator and restaurant](../film/lift.mp4) |
| Interface | [Arabic walkthrough](../film/arabic.mp4) · [portrait viewport](../film/portrait.mp4) · [comparison](../frames/compare.webp) · [floor stack](../frames/stack.webp) |
| WebGL | [Measurements and limitations](../perf/README.md) |
| Release | [Presentation](../presentation.html) · [credits and rights](../ASSETS.md) |
