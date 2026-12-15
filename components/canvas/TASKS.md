# Showcase MVP — Shared Task List

Maintained by the team lead. **How to use:**
- Pick the lowest-numbered task in your lane whose dependencies are all `done`.
- Claim it by changing its status to `in-progress (<your name>)`; set it to `done` only when its tests pass.
- Only edit the status cell of **your own** tasks. Need a new task or a change? Message the lead.
- Statuses: `todo` · `in-progress (name)` · `blocked (reason)` · `done`

Environment notes: Node 24, npm 11, Windows. **No local MongoDB** — use `mongodb-memory-server` for tests and as the dev fallback when `MONGODB_URI` is unset.

## Phase 1 — Plan (architect). Nobody else starts until A3 is done and architect messages everyone.

| ID | Task | Owner | Depends on | Status |
|---|---|---|---|---|
| A1 | `docs/architecture.md`: folder layout, data models (User, Site, Submission), auth flow, i18n/RTL strategy, mock-AI interface, key decisions | architect | — | in-progress (architect) |
| A2 | `shared/types.ts`: User, Site, Section (typed union: hero/about/projects/services/testimonials/contact), Theme, Template, API request/response + error types | architect | — | in-progress (architect) |
| A3 | `docs/api.md`: every endpoint (auth, sites, templates, publish, public site, contact submissions, generate) with body/response/errors | architect | A2 | in-progress (architect) |
| A4 | Monorepo skeleton: root `package.json` (npm workspaces: client, server, shared), `client/` Vite+React+TS+Tailwind+Vitest, `server/` Express+TS+Jest+Supertest, tsconfig paths to `shared/`, root scripts `dev`, `test`, `build`, `.gitignore`, `.env.example` stubs | architect | — | in-progress (architect) |
| A5 | `docs/backlog.md`: "later" ideas, ranked, top 5 first | architect | A1 | todo |
| A6 | Answer contract questions during Phase 2; message frontend+backend on every change | architect | A3 | todo |

## Phase 2 — Build

### backend (`server/`)
| ID | Task | Depends on | Status |
|---|---|---|---|
| B1 | App setup: Express app factory (exported for Supertest), Mongo connection (memory-server fallback), zod validation helper, consistent error JSON, `server/.env.example` | A3, A4 | todo |
| B2 | Auth: register/login/logout/me, bcrypt, JWT httpOnly cookie, `requireAuth` middleware | B1 | todo |
| B3 | Templates API: list/read the 4 premade template definitions (ids agreed with designer via contract) | B1 | todo |
| B4 | Sites CRUD (owner-scoped): create from template, list, get, update (sections/theme/order), delete | B2, B3 | todo |
| B5 | Publish + public: publish/unpublish with unique slug, `GET` public site by slug, contact form submission (validated, rate-limited) + owner can list submissions | B4 | todo |
| B6 | `POST /api/generate`: AI provider interface + deterministic mock (picks template, fills sections from description, handles Arabic input) | B3 | todo |

### designer (`client/src/templates/`, `client/src/styles/`)
| ID | Task | Depends on | Status |
|---|---|---|---|
| D1 | Design tokens (colors, type scale incl. Arabic font, spacing, radius) + Tailwind integration notes for frontend | A2, A4 | todo |
| D2 | Shared section primitives + template registry (`templateId → components`), driven only by site JSON, RTL-safe (logical properties) | D1 | todo |
| D3 | Template 1: Minimal | D2 | todo |
| D4 | Template 2: Bold Creative | D2 | todo |
| D5 | Template 3: Teacher / Educator | D2 | todo |
| D6 | Template 4: Developer | D2 | todo |

### frontend (`client/` except templates/styles)
| ID | Task | Depends on | Status |
|---|---|---|---|
| F1 | App shell: router, API client (cookies), i18n (en/ar) with RTL `dir` switching, language toggle | A3, A4 | todo |
| F2 | Auth pages (sign up / log in / log out) + protected routes | F1, B2 | todo |
| F3 | Dashboard: list sites, create from template picker, delete | F2, B4, D2 | todo |
| F4 | Visual editor: section list w/ reorder, edit text/images/colors, live preview via template registry, save | F3 | todo |
| F5 | Prompt-to-site screen: description → `/api/generate` → create site → open in editor | F4, B6 | todo |
| F6 | Publish flow + public page `/s/:slug` with working contact form | F4, B5 | todo |

## Phase 3 — Verify

### qa (`**/*.test.*`, `e2e/`)
| ID | Task | Depends on | Status |
|---|---|---|---|
| Q1 | Test infra check: `npm test` runs client (Vitest) + server (Jest) suites; memory-server wiring | A4 | todo |
| Q2 | API tests: auth + templates (happy, errors, unauth, long/Arabic input) | B2, B3 | todo |
| Q3 | API tests: sites CRUD + ownership isolation | B4 | todo |
| Q4 | API tests: publish/public/contact + generate | B5, B6 | todo |
| Q5 | Component tests: auth forms, editor (reorder, edit, preview), templates render in RTL | F2, F4, D3–D6 | todo |
| Q6 | Playwright e2e: sign up → pick template → edit → publish → view public page → submit contact form | F6, F5 | todo |

### reviewer (read-only)
| ID | Task | Depends on | Status |
|---|---|---|---|
| R1 | Review contract (types + api.md) for gaps/security before build starts | A3 | todo |
| R2 | Review backend auth + sites (authz, cookies, validation) | B4 | todo |
| R3 | Review publish/public/contact/generate (XSS, spam, slug collisions) | B5, B6 | todo |
| R4 | Review templates + editor (XSS in user content, RTL/i18n, a11y) | D6, F4 | todo |
| R5 | Final review of whole MVP; list remaining blocking issues (must be zero) | Q6, R2–R4 | todo |
