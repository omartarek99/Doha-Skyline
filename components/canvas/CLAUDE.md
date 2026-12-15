# Showcase — Team Rules

Showcase is a creative portfolio / landing-page builder: a mix of Canva (visual, template-based editing) and WordPress (real publishable sites). Users pick a premade design, edit it visually, or generate a site from a prompt.

## Stack
- **Frontend:** React (Vite) + TypeScript, Tailwind CSS — lives in `client/`
- **Backend:** Node.js + Express + TypeScript — lives in `server/`
- **Database:** MongoDB with Mongoose
- **Auth:** JWT in httpOnly cookies
- **Tests:** Vitest (client), Jest + Supertest (server)

## The team
| Teammate | Owns (only edits these) |
|---|---|
| `architect` | `docs/`, `shared/` (types & API contracts) |
| `frontend` | `client/` |
| `backend` | `server/` |
| `designer` | `client/src/templates/`, `client/src/styles/` |
| `qa` | `**/*.test.*`, `e2e/` |
| `reviewer` | read-only — reports issues, never edits |

## Rules every teammate follows
1. **Stay in your folders.** Need a change in someone else's area? Send them a message — don't edit it yourself.
2. **The contract comes first.** `shared/types.ts` and `docs/api.md` are the source of truth. If you need a new endpoint or field, message `architect` before building it.
3. **Message on handoff.** When you finish something another teammate depends on, message them by name: what's done, where it is, how to use it.
4. **Small tasks.** Each task produces one clear deliverable (a component, an endpoint, a test file). Mark tasks complete only when tests pass.
5. **Disagree in messages.** If you think another teammate's approach is wrong, message them with the reason and a suggested fix.
6. **No secrets in code.** Use `.env` (never committed) and `.env.example`.
7. **Commit often, never push.** Commit with clear messages; the human pushes.
8. **Arabic + English ready.** All UI text goes through i18n and layouts must support RTL.

## Definition of done (MVP feature)
- Works end-to-end (UI → API → DB)
- Has tests written by `qa` that pass
- Passed `reviewer` check with no blocking issues
