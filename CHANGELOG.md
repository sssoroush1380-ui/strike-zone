# Changelog

## 1.3.0 (2026-12-13): Project structure
- Split the single HTML file into `index.html`, `src/styles.css` and 26 ordered modules in `src/js/`.
- Added `tools/build.mjs` (single-file desktop and mobile builds in `dist/`) and `tools/smoke-test.mjs` (Playwright).
- Freed GPU memory when maps, bots, drops and grenades are removed (`disposeTree`).
- `?mobile` / `#mobile` URL flag forces touch controls.
- Added docs: README, CLAUDE.md / AGENTS.md, docs/ARCHITECTURE.md, docs/HOW-TO.md.

## 1.2.0 (2026-12-13): Mobile
- Touch controls: floating joystick, swipe to aim, fire buttons (drag to aim while firing), jump, crouch toggle, reload, swap, grenade, scope, pick up, buy, scoreboard, pause.
- Aim assist, vibration on hit, landscape prompt, fullscreen attempt, compact HUD and menus.
- Low graphics by default on phones.

## 1.1.0 (2026-12-12): Graphics and campaign
- Detailed procedural weapon models with hands, reflections and shell ejection. Detailed soldiers with team colors.
- Five themed maps (Dust Yard, Old Town, Frostbite, Neon Docks, Jungle Ruins) with backdrops and weather.
- Five-level campaign with unlocks and saved progress. Quick match map picker. Graphics quality setting.

## 1.0.0 (2026-12-12): First version
- Round-based 5v5 against bots: buy menu, economy, rifle, SMG, shotgun, sniper, pistol, knife, HE grenade.
- Bot AI with pathfinding, perception, hearing and difficulty levels. Radar, kill feed, scoreboard, procedural audio.
