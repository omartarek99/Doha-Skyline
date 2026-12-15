# Implementation to review

## Context

The local production build and recordings are for review. The site and gallery can be evaluated independently. This project has no connection to a public production account.

## Delivered

- Bilingual catalog, routes, procedural renderer, representative interiors, comparison, search, time controls and fallback views.
- Local test and capture commands in [README](../../README.md).
- Editorial status, performance scope and open work in the [gate report](../gates/STATUS.md).

## Interfaces

Use `data/buildings` for facts, geometry and highlights. Update both language files together. Rebuild the fallback images after changing model geometry or lighting.

## Open issues

The target device matrix, client review and real-device captures remain outstanding. The shader view and the opening artwork use different scene compositions.

## Next review

Confirm heights, counts, site names and Arabic text with the editors. Review visual continuity and performance on the actual presentation hardware before public release.
