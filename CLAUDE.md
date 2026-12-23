# Instructions for Claude

## Working rules

1. **Do not test the UI.** Don't start the dev server, take screenshots, or check pages in a browser. The user tests the UI themselves.
2. **Commit messages are short:** one line in conventional-commit style, e.g. `feat(client): add Personal home page`.
3. **Never commit without asking.** Suggest the commit message, then wait for the user to say yes before running `git commit` (or `git push`).
4. **Steps first, then code, one change at a time.** Before editing, list the planned steps. Then make the changes one step at a time, saying which step each change is for.

## Project

- `client/`: Next.js (App Router, TypeScript, Tailwind v4). Read `client/AGENTS.md` before writing Next.js code.
- `server/`: FastAPI backend (not built yet).
- UI comes first with static data in `client/src/lib/mock-data.ts`; the backend replaces it later.
- Note saving goes through `client/src/lib/notes-store.ts` (localStorage for now, FastAPI later).
