# Asset register

The presentation build uses original procedural geometry. The rights holder for each brand retains its own name. The interface contains no operator logos or copied signage.

| Item | Source and use | Rights and cost |
|---|---|---|
| Gulf opening | [Built-in imagegen prompt and source](ARTWORK.md). The poster uses local AVIF and WebP versions. | Generated for this project, no third-party purchase |
| Landmark views | `scripts/bake-silhouettes.mjs` captures this project’s WebGL scenes | Generated locally, no purchase |
| City, ocean, atmosphere, façades, furniture, button mark and sound | Original TypeScript, GLSL, SVG and Web Audio | No external assets |
| Cormorant Garamond, Inter, Alexandria and IBM Plex Sans Arabic | [Fontsource](https://fontsource.org/), bundled locally via next/font | SIL Open Font License, see [licenses](licenses) |
| Local Basis Universal decoder | Three.js distribution in `public/basis`, used only for optional compressed models | [Apache 2.0](../public/basis/LICENSE.txt) |
| Interface glyphs | [Lucide](https://lucide.dev/license) | ISC and MIT notices in the dependency |
| Building selection and seed figures | Supplied brief and [I Love Qatar guide](https://www.iloveqatar.net/guide/places/iconic-skyscrapers-tallest-buildings-landmarks-skyline-doha) | Plain-text credit only, no source photographs or paragraphs reproduced |

All figures are marked unverified. A small number of entries carry provisional location references linked in `sources`. The other coordinates are null. The app never converts a scene position into a geographic claim. The Arabic copy needs native editorial sign-off.

## Future asset intake

Confirm commercial web rights, owner, source link, cost and any required attribution before adding a licensed shell. Reject editorial-only models. Export in metres, Y-up, with transforms applied and floor mapping documented. The optional `assets:models` command wraps glTF Transform and needs the KTX software tools. Verify a replacement against generated plates and check draw and transfer budgets. No licensed model is bundled.
