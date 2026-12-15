# Showcase Team Kit for Claude Code

A ready-made team of 6 Claude Code agents that build Showcase together and message each other.

## What's inside
```
CLAUDE.md                 → team rules, stack, who owns which folder
KICKOFF_PROMPT.md         → the prompt you paste to start the team
.claude/settings.json     → turns on agent teams + pre-approves safe commands
.claude/agents/
   architect.md           → plans, owns API contract & shared types
   frontend.md            → React editor & dashboard
   backend.md             → Express + MongoDB API
   designer.md            → templates & design tokens
   qa.md                  → tests, reports bugs to owners
   reviewer.md            → read-only security/code review
docs/                     → architect fills this in
```

## Setup (5 minutes)
1. Install Node.js 20+ and Claude Code, and have MongoDB available (local or a free MongoDB Atlas cluster).
2. Create an empty folder, e.g. `showcase/`, and unzip this kit into it (make sure the hidden `.claude` folder comes along).
3. In that folder run:
   ```bash
   git init
   claude
   ```
4. Open `KICKOFF_PROMPT.md`, copy everything below the title, and paste it into Claude Code.

## Watching and steering the team
- The teammates show in the agent panel under the prompt. **↑/↓** selects one, **Enter** opens its conversation so you can message it directly, **Ctrl+T** shows the shared task list.
- Permission prompts from teammates appear in the lead's session, so approve them there.
- If the lead starts coding itself, tell it: *"Wait for your teammates to complete their tasks before proceeding."*
- If a task seems stuck, ask the lead to check whether it's really done and nudge that teammate.

## Good to know
- Agent teams are **experimental** and use **many more tokens** than one session (each teammate is a full Claude instance). Workers are set to Sonnet to keep that down. Change `model:` in `.claude/agents/*.md` if you like.
- `/resume` doesn't bring teammates back. If you resume, ask the lead to spawn the team again.
- `git push` and `rm -rf` are blocked in settings on purpose. You push when you're happy.
- Turn teams off any time by setting `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` to `"0"` in `.claude/settings.json`.
