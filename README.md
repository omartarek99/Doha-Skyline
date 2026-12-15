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

- **Play film** runs the 60-second city tour. Scroll, swipe or choose a timeline mark to change chapters. **Explore the city** jumps to the interactive carousel. Use **Buildings** for the complete directory.
- Drag across a building to orbit. Scroll through its exterior, signature orbit, X-ray and separated floors. Pick a floor, enter a room, turn toward its windows or select another floor from the elevator. The schematic plan and list are also keyboard-accessible.
- Use the light control to move between daylight, sunset, blue hour and night. The optional sound button plays synthesized surf and music. Audio starts off.
- **Compare** places all landmarks on a common vertical scale. Select any two to see the height difference. Selecting a name below the chart opens its building.
- **Settings** includes quality, motion, marker visibility, keyboard help and the credits page. On small screens open the menu. Change language from the header or the mobile menu.

| Shortcut | Action |
| --- | --- |
| Ctrl K or ⌘ K | Search buildings, districts, floors and rooms |
| ↑ ↓ | Change chapter or floor |
| ← → | Change chapter or room |
| E | Elevator |
| V | Window view |
| T | Change light |
| C | Compare |
| Esc | Close the current layer or go up a level |
| ? | Keyboard reference |

Try [the Torch restaurant](http://127.0.0.1:3200/b/torch/47?room=revolving), [Katara Towers at night](http://127.0.0.1:3200/b/katara-towers?t=night), [Palm Tower B](http://127.0.0.1:3200/b/palm-towers/40?tower=b) or [Doha Tower in Arabic](http://127.0.0.1:3200/ar/b/doha-tower).

## Content and review

- Site parameters and draft bilingual copy live under `data/buildings`. The building facts are unverified seed data. The 940 modeled levels across 18 towers include basements, guest spaces and service areas. Room names, floor programs and layouts illustrate a possible visit. They are not an as-built survey.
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
| `npm run capture -- city` | Record the experience through a local Playwright context and encode an MP4 |
| `node tests/visual/screening.mjs` | Verify playback, resolution and responsive layout in the offline presentation |
| `.\scripts\package.ps1` | Create and verify a project archive in PowerShell with all seven clips and source files |

For browser tests on a new machine install Chromium and the Playwright media tool with `npx playwright install chromium ffmpeg`. Tests prefer a standard Chrome installation on Windows. Set `TEST_URL` to target another local port.

## Source map

- `app/[lang]` contains the persistent layout, static content and route metadata.
- `components/canvas` owns the camera, site geometry, water reflection, interiors and entrance doors.
- `lib/procedural` generates shell geometry in a worker and builds the furniture kit.
- `lib/data` validates and expands the catalog, indexes destinations and provides the adapter interface.
- `lib/store`, `lib/url` and `lib/transitions` handle history, preference persistence, flight timing and search sequences.
- `components/ui` and `theme` hold the English and Arabic controls and responsive layouts.

The checked-in build targets WebGL 2. The WebGPU flag and external live data are reserved for future integration. Local JSON is the active catalog. The analytics callback has no default receiver and sends nothing.
