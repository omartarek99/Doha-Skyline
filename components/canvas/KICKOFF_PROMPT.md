# Kickoff prompt — paste this into Claude Code

Read CLAUDE.md first. You are the team lead. Create an agent team to build the MVP of Showcase.

Spawn these teammates using the agent types in .claude/agents/ and give them exactly these names:
- "architect" (architect agent type)
- "frontend" (frontend agent type)
- "backend" (backend agent type)
- "designer" (designer agent type)
- "qa" (qa agent type)
- "reviewer" (reviewer agent type)

How we work:
1. Phase 1 — Plan: architect writes docs/architecture.md, docs/api.md and shared/types.ts, and sets up the monorepo skeleton (client/, server/, shared/). Nobody else starts until architect messages everyone that the contract is ready.
2. Phase 2 — Build in parallel: backend builds auth + sites + templates + publish + /api/generate (mock AI). designer builds design tokens and 4 templates. frontend builds auth, dashboard, the visual editor, the prompt-to-site screen, and the public site page.
3. Phase 3 — Verify: qa writes and runs tests for every finished piece and messages owners about failures. reviewer reviews each feature and messages owners with blocking issues.
4. Teammates message each other directly on every handoff, contract question or disagreement. Each teammate only edits the folders CLAUDE.md gives them.

Break the work into small tasks on the shared task list (about 5–6 per teammate) with dependencies, so teammates can self-claim the next unblocked task.

As lead: don't write product code yourself — coordinate, unblock, and wait for teammates to finish. When everything passes qa and reviewer, give me a summary: what was built, how to run it (npm commands), what's mocked, and the top 5 next steps from docs/backlog.md.

MVP scope:
- Sign up / log in
- Choose one of 4 premade templates
- Edit text, images, colors and section order visually with live preview
- Generate a first draft site from a short description ("I'm a grade 5 math teacher in Qatar who…")
- Publish to a public URL (/s/:slug) with a working contact form
- Arabic (RTL) and English
