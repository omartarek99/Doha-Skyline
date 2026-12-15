# Doha Skyline

An interactive bilingual tour of 13 sites along a compressed Doha and Lusail waterfront. Run the app from this directory.

![Opening view](docs/frames/hero.webp)

## Run locally

Use Node.js 22.12 or newer and npm. The authoring environment used Node 24.

```sh
npm ci
npm run build
npm start -- --hostname 127.0.0.1 -p 3200
```

Open [Doha Skyline](http://127.0.0.1:3200). For development, stop the production server first and run `npm run dev -- -p 3200`. No API key, paid model, remote texture or database is needed. For a new deployment, set `NEXT_PUBLIC_SITE_URL` to its actual origin before building, so that canonical, sitemap and sharing URLs use the correct host.

## Explore

- Scroll or swipe along the waterfront, play the National Day film, or jump to the night finale. **About National Day** opens the bilingual history and flag notes.
- Select a tower in the scene, directory or search to reveal its facts and architecture story. Drag to orbit, or choose **Signature view**.
- Choose **Fly a tribute**, enter a name and select a preset or write a message. A 3D plane trails the banner above the skyline. The tribute is displayed in the current browser session. Reduced motion presents a still view.
- Use the light control to change the time of day. Sound is optional. **Compare** places landmarks on a common height scale. The mobile menu includes language, settings and comparison.

| Shortcut | Action |
| --- | --- |
| Ctrl K or ⌘ K | Search landmarks and districts |
| Arrow keys | Move between city views |
| Space | Play or pause the city film |
| T | Change light |
| C | Compare |
| Esc | Exit the tribute, close a panel or return to the city |
| ? | Keyboard reference |

See [model and lighting notes](docs/LANDMARKS.md) and the [preview gallery](docs/frames/landmarks.webp).

## Content and review

- Site parameters and draft bilingual copy live under `data/buildings`. Architecture stories and their references are in `data/landmark-stories.ts`. Legacy interior links open the selected exterior.
- The reference is the [I Love Qatar skyscraper guide](https://www.iloveqatar.net/guide/places/iconic-skyscrapers-tallest-buildings-landmarks-skyline-doha). Building and operator names are informational. This visualization is independent. No editorial approval or affiliation is implied.
- [Design decisions](docs/DECISIONS.md) explain the opening illustration, local coordinate system and rendering choices. [Asset register](docs/ASSETS.md) covers licensing. [Review notes](docs/gates/STATUS.md) distinguish checks that ran locally from work requiring release hardware and sign-off.
- Open the [presentation](docs/presentation.html) locally for a video walkthrough and release notes, or use the [live demo guide](docs/PRESENTATION.md).

## Quality checks

| Command | Scope |
| --- | --- |
| `npm run ci` | Data, texture formats, ESLint, TypeScript and Vitest |
| `npm run data:expand` | Export derived level and room data into ignored .generated files |
| `npm run build` | Production build, static English and Arabic routes, share cards and chunk budget |
| `npm run test:e2e` | Playwright interaction, fallback, comparison scale and axe checks against the production build |
| `npm run assets:stills` | Bake procedural fallback AVIF and WebP views from the running site |
| `node tests/visual/profile.mjs --native` | Observe Chrome D3D11 readiness, frame callback spacing and WebGL counters on Windows |
| `node tests/visual/cycle.mjs` | Exercise repeated building visits and record WebGL resource counts |
| `node tests/visual/landmarks.mjs` | Render the seven detailed exteriors |
| `npm run capture -- city` | Record the experience through a local Playwright context and encode an MP4 |
| `node tests/visual/screening.mjs` | Verify playback, resolution and responsive layout in the offline presentation |
| `.\scripts\package.ps1` | Create and verify a project archive in PowerShell with the recorded clips and source files |

For browser tests on a new machine install Chromium and the Playwright media tool with `npx playwright install chromium ffmpeg`. Tests prefer a standard Chrome installation on Windows. Set `TEST_URL` to target another local port.

## Source map

- `app/[lang]` contains the persistent layout, static content and route metadata.
- `components/canvas` owns the camera, site geometry, water reflections, ceremonial lighting and the tribute flight.
- `lib/procedural` generates landmark geometry in a worker and builds roads, vehicles, planting and water.
- `lib/data` validates and expands the catalog, indexes destinations and provides the adapter interface.
- `lib/store`, `lib/url` and `lib/transitions` handle history, preference persistence, flight timing and search sequences.
- `components/ui` and `theme` hold the English and Arabic controls and responsive layouts.

The checked-in build targets WebGL 2. The WebGPU flag and external live data are reserved for future integration. Local JSON is the active catalog. The analytics callback has no default receiver and sends nothing.
