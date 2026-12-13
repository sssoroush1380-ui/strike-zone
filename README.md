# Strike Zone

A single-player 3D tactical shooter that runs in any modern browser. You fight round by round on the **Blue** team, with AI teammates, against an AI **Red** team. You buy weapons between rounds, the bots have to reach each other through the map, and the first team to the target number of round wins takes the match.

It is plain HTML, CSS and JavaScript on top of [three.js r128](https://threejs.org/). It needs no build step to run, uses no game engine, and makes all art and sound in code (no image or audio files).

## Play

| How | Where |
|---|---|
| Desktop, no install | Download `dist/strike-zone.html` and open it in Chrome, Edge or Firefox |
| Android / iPhone | Download `dist/strike-zone-mobile.html` and open it in Chrome (hold the phone sideways) |
| From this repo | Open `index.html` (dev version, same game). Add `?mobile` to the URL to force touch controls |
| GitHub Pages | If Pages is enabled for this repo: `https://<user>.github.io/<repo>/` and `.../?mobile` |

Headphones help: footsteps and gunshots are positional.

### Features
- **Campaign:** 5 levels on 5 maps. Each level unlocks after you win the one before, and the bots get harder.
- **Quick match:** any map, 4 difficulties, 3v3 or 5v5, first to 5 / 8 / 12.
- **Maps:** Dust Yard (desert), Old Town (plaza, houses with windows), Frostbite (snowy warehouses), Neon Docks (night harbor, rain), Jungle Ruins (temple with a climbable platform).
- **Weapons:** pistol, SMG, shotgun, rifle, scoped sniper, knife, HE grenade. They have recoil, spread, headshots and armor.
- **Economy:** buy menu, kill rewards, win/loss money, and pickups of weapons that dead bots drop.
- **AI:** pathfinding, routes through each map, reaction time, burst fire, they hear gunshots and footsteps, and they react when hit.
- **HUD:** radar, kill feed, scoreboard, damage direction, hit markers.
- **Mobile:** virtual joystick, swipe to aim, fire and action buttons, light aim assist, vibration.

### Controls (desktop)
| Key | Action |
|---|---|
| W A S D | Move |
| Mouse / left click | Aim / shoot |
| Right click | Sniper scope |
| Shift | Walk (quiet, more accurate) |
| Ctrl or C | Crouch |
| Space | Jump |
| R | Reload |
| 1 2 3 4, Q, wheel | Weapons |
| B | Buy menu (start of round, in spawn) |
| E | Pick up weapon |
| Tab | Scoreboard |
| Esc | Pause and settings |

## Develop

```bash
# run the dev version: just open index.html, or serve the folder
python3 -m http.server 8080        # then visit http://localhost:8080  (and ?mobile)

# rebuild the single-file games in dist/
node tools/build.mjs               # or: npm run build

# optional automated smoke test (plays a full bot match on every map, tests touch controls)
npm install
npx playwright install chromium
npm test                           # screenshots land in test-output/
```

Node 18+ is only needed for the build script and tests. The game itself has no dependencies besides three.js from a CDN.

### Project layout
```
index.html           dev entry: page markup + loads src/ files in order
src/styles.css       all CSS (HUD, menus, touch controls, mobile layout)
src/js/00-...25-*.js the game, split by system (load order = file number)
tools/build.mjs      builds dist/strike-zone.html and dist/strike-zone-mobile.html
tools/smoke-test.mjs Playwright smoke test
dist/                built single-file games (commit these after changes)
docs/ARCHITECTURE.md how the game works inside
docs/HOW-TO.md       recipes: add a weapon, map, level, sound, HUD item...
CLAUDE.md            guide for AI assistants (also good for humans)
CHANGELOG.md         history
```

## Contributing / improving with an AI assistant

Read **[CLAUDE.md](CLAUDE.md)** first, whether you are a person or an AI. It explains where everything lives, the rules the code relies on, and how to test a change. Recipes for common changes are in **[docs/HOW-TO.md](docs/HOW-TO.md)**.

To continue in a new chat with Claude (or another assistant), say something like:
> "Here is my Strike Zone repo: <link>. Read CLAUDE.md, then add a flashbang grenade."

## Credits
Built with Claude (Anthropic) in conversation with the project owner. Uses three.js (MIT license).
