# AGENTS.md

Instructions for AI coding agents (Codex, Gemini, Copilot, Cursor, Claude and others) live in **[CLAUDE.md](CLAUDE.md)**. Read it fully before editing.

Short version:
- Edit `src/` and `index.html`. Rebuild `dist/` with `node tools/build.mjs`, never edit `dist/` by hand.
- `src/js/*.js` are classic scripts that share one global scope and load in number order.
- Every solid object needs a collider (use the helpers in `src/js/07-map-kit.js`).
- Keep desktop and mobile both working. Test with `npm test` (Playwright) or at least open `index.html` and check the console.
- Recipes for common changes: `docs/HOW-TO.md`. How the systems work: `docs/ARCHITECTURE.md`.
