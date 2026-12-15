# Production review

This report records observed local results, not a public launch. A working feature can still have an open acceptance gate. The code, tests, still frames and clips are colocated so reviewers can repeat the checks.

| Phase | Evidence | Remaining release criteria |
| --- | --- | --- |
| P0 · Foundations | Next 15 and React 19 production build. English and Arabic routes, schema validation and same-canvas browser history test. | Reproduce the install on a clean release machine. |
| P1 · World | Seeded districts, Corniche, instanced blocks, palms and boats. Sky, sea and four lighting states. | Verify sustained frame time on the full device matrix. |
| P2 · Landmark forms | Stable geometry and SVG outline hashes. Bounded distant meshes for all sites. | Human silhouette review and seamless detail changes at every distance. |
| P3 · Night lighting | Thirteen sites, 18 towers, site-specific night effects. | Air quality lighting is simulated. Confirm artistic direction. |
| P4 · Film | Seven chapters, 60-second playback and reversible scroll. Rail clearance sampled at 2,001 points. | Verify frame pacing with a hardware trace. The artwork-to-render transition uses a dissolve. |
| P5 · Buildings | Direct URLs, signature orbits, sky portal, X-ray and exploded levels. Automated navigation and history checks. | Hand-authored Theatre tracks and a fully directed signature sequence for every site remain open. |
| P6 · Interiors | Geometric checks cover 940 modeled levels, 5,568 room destinations and 72 highlighted levels. Floor geometry uses an eight-entry cache. | Interior generation runs locally on the main thread. Detailed area, interior path clearance and worker timing sign-off remain open. |
| P7 · Movements | Sliding entrance, elevator overlay, room approach, window and rotating dining view. | The elevator, room paths and floor isolation are stylized transitions. No fully navigable physical lift shaft or A* corridor network. |
| P8 · Interface | Search chains, time slider, menus, comparison, Arabic RTL, touch layouts, keyboard controls and fallback images. | Confirm touch and screen reader behavior on physical devices. |
| P9 · Finishing | Analytic materials, generated reflections, quality settings, sound toggle and reduced-motion mode. | The more expensive cinematic post-processing stack, WebGPU and an HDRI pipeline are outside this build. |
| P10 · Performance | Route budget and native Chrome scene samples. See [measurement notes](../perf/README.md). | No release-wide frame, thermal, peak memory, leak or network certification. |
| P11 · Accessibility and sharing | axe smoke tests on the opening and directory. Static metadata, share images, sitemap, semantic lists, provider-neutral events. | Full keyboard and assistive technology audit across all states, Safari, Lighthouse and analytics sign-off. |
| P12 · Presentation | [Screening room](../presentation.html), [presenter notes](../PRESENTATION.md), local production server and generated clips. | Approval of facts, Arabic copy, brand, physical phone capture, hosting destination and public deployment. |

## Automated coverage

- `npm run ci` validates schemas, locale parity, geometric checks, texture formats, strict TypeScript, lint and six Vitest cases. The geometry check tests vertex containment and door location. It is not a full navigation or code-compliance solver.
- `npm run build` creates 155 static outputs. The synchronous route script budget is checked by gzip size. Lazy 3D and playback chunks are separate.
- Nine Chrome checks cover static English and Arabic content, all 13 share cards and fallback images, a direct link to the second Palm tower, canvas retention, back navigation, a portal, comparison including rendered height scale, a search through to the restaurant, a change of level, room plans, reduced motion, Arabic mobile controls, WebGL-disabled fallback and the opening plus directory axe checks.
- The reproducible commands live in the [project README](../../README.md). The [recorded views](../frames) are for human review. The snapshot test checks parametric outlines, not full pixel diffs of the live shaders.
