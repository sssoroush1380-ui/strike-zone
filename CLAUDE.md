# CLAUDE.md: guide for AI assistants (and humans) working on Strike Zone

Read this before you change any code. It tells you where things are, which rules the code depends on, and how to check your work. For step-by-step recipes see `docs/HOW-TO.md`. For deeper explanations see `docs/ARCHITECTURE.md`.

## 1. What this is
- A single-player 3D tactical shooter (round-based, like classic team shooters): the player plus AI teammates (Blue) against AI enemies (Red).
- Plain browser JavaScript and **three.js r128** loaded from cdnjs. There is no framework, no bundler and no npm runtime dependency.
- All art (textures, models) and all sound are **generated in code**. There are no asset files.
- It ships as **two self-contained HTML files** in `dist/` (desktop and mobile), built from `index.html` + `src/` by `tools/build.mjs`.

## 2. Golden rules
1. **Edit `src/` and `index.html`, never `dist/` by hand.** After editing, run `node tools/build.mjs` and commit the rebuilt `dist/` files too.
2. **Keep it dependency-free at runtime.** Only three.js r128 from `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`. Do not upgrade three.js casually (see Gotchas).
3. **The files in `src/js/` are classic scripts sharing one global scope.** They load in file-number order. Something declared in file 07 is visible in file 20. *Top-level code* (code that runs at load time, not inside a function) can only use things declared in the same or earlier files. Functions can call anything, because they run later.
4. **Do not use these as top-level names:** `top`, `location`, `document`, `window`, `self`, `name`, `closed`, `parent`. They collide with browser globals. In the dist build everything is wrapped in a block `{ }`, but the dev `index.html` runs the files unwrapped.
5. **Every solid object needs a collider.** Use the map kit (`addBox`, `house`, `crate`, `collide`...), which pushes an axis-aligned box into `colliders`. Movement, bullets, line of sight, grenades and the bot navigation grid all read `colliders`. A mesh without a collider can be walked and shot through.
6. **Keep the game playable on desktop and on phones.** A change to input or HUD usually needs a matching touch control (`23-touch.js`) or mobile CSS (`body.mobile ...` in `src/styles.css`).
7. **Run the smoke test after gameplay changes** (`npm test`, see section 6). At minimum, open `index.html` and check the browser console for errors.

## 3. File map (`src/js/`, in load order)

| File | What lives there | Key names |
|---|---|---|
| `00-boot.js` | `$()` DOM helper; stops if three.js failed to load | `$` |
| `01-util.js` | math/random helpers, global game clock | `rand clamp lerp pick V3 angDiff gauss T` |
| `02-config.js` | settings (localStorage `sz_settings`), mobile detection, campaign progress (`sz_progress`), bot difficulty table, current match config | `settings MOBILE progress DIFF cfg D_()` |
| `03-weapons.js` | weapon stat table | `WEAPONS SHORT` |
| `04-audio.js` | procedural WebAudio sounds | `initAudio SFX.shot/step/hit/...` |
| `05-renderer.js` | renderer, `scene`, `camera`, viewmodel scene/camera, sky shader, lights, reflection cube | `renderer scene camera vmScene vmCamera skyMat hemi sun makeEnv` |
| `06-textures.js` | canvas textures and shared world materials | `TX MAT SM() ctex()` |
| `07-map-kit.js` | map building helpers. Each pushes colliders | `colliders mapGroup addBox house wallLine DR WN pitchedRoof container crate stack barrel sandbags tree lamp stairs pillar tank pipeRun neon outer` |
| `08-maps.js` | the 5 map builders and the data tables | `buildDust... MAPS THEMES CAMPAIGN mapArt` |
| `09-world.js` | backdrop, weather particles, map loading/unloading | `buildBackdrop setWeather updateWeather disposeTree loadMap theme` |
| `10-nav.js` | 84x84 nav grid, A* pathfinding | `grid buildNav findPath lineFree free cellX randomOpen` |
| `11-physics.js` | movement collision, rays, line of sight, hitboxes, shot tracing | `collideCircle groundAt rayAABB rayWorld los hitboxes traceShot` |
| `12-fx.js` | particles, smoke, tracers, flashes, bullet holes | `emit puff tracer worldFlash impactFX bloodFX clearFX` |
| `13-gun-models.js` | procedural gun models (viewmodel, bots, drops) and gun materials | `GM ENVMATS buildGun limb` |
| `14-viewmodel.js` | first-person gun + hands, poses, shell ejection | `vm VMPOSE buildVM vmHand ejectBrass` |
| `15-soldier.js` | soldier character model, gun and arms attachment | `buildSoldier soldierGun` |
| `16-state.js` | global state: player, everyone in the match, match state | `player chars bots match paused keys drops grenades spotted` |
| `17-bot-ai.js` | `Bot` class (AI) | `Bot.spawn perceive update tryFire die` |
| `18-combat.js` | hits, damage/armor, kills, noise alerts, drops, grenades | `handleHit damage kill soundAlert spawnDrop pickup throwGrenade explode` |
| `19-player.js` | player movement, shooting, recoil, reload, switching, camera/spectator, viewmodel animation | `playerFire updatePlayer switchSlot startReload updateCamera updateVM dirFrom curW curInv` |
| `20-rounds.js` | match/round flow, economy, campaign unlock, buy menu | `startMatch startRound endRound updateRound matchOver checkRoundEnd botLoadout SPAWN BUYS buy toggleBuy canBuy` |
| `21-hud.js` | HUD, radar, kill feed, scoreboard, hit markers | `updateHUD drawRadar addKillfeed banner renderScores setText` |
| `22-input.js` | keyboard, mouse, pointer lock, pause | `requestLock pause inGame mouseL mouseR` |
| `23-touch.js` | mobile joystick, swipe look, buttons, aim assist, fullscreen | `tc touchButton lookDelta aimAssist goFull resetTouch` |
| `24-menus.js` | main menu tabs, campaign cards, quick match, settings UI | `renderLevels renderMaps previewMap seg applyQuality levelCfg toMenu resume` |
| `25-main.js` | main loop and the test API | `frame window.SZ` |

`index.html` holds all the DOM (HUD, touch buttons, buy menu, scoreboard, menus, pause, game-over). `src/styles.css` holds all styles. Mobile overrides are the `body.mobile ...` rules.

## 4. Conventions you must keep
- **Units are meters. Y is up. Forward is -Z.**
- **Yaw:** `yaw = 0` looks toward -Z. The forward vector is `(-sin(yaw), 0, -cos(yaw))`. To face a point use `Math.atan2(-dx, -dz)`. `dirFrom(yaw, pitch)` returns a unit direction. The camera uses rotation order `'YXZ'`.
- **The arena is x, z in [-40, 40]**, surrounded by outer walls (`outer()`). The nav grid covers [-42, 42]. Everything must stay inside it.
- **Spawns:** Blue (player's team) spawns around z = +35, Red around z = -35 (`SPAWN`, mirrored). Keep x in [-8, 8] and z in [33, 38] (and the mirror) clear of obstacles on every map. The buy zone is `z > 26`.
- **Map routes:** `MAPS[id].routes` is a list of waypoint lists, written **from Blue spawn to Red spawn**. Red bots walk them reversed. Points that land inside obstacles get snapped to the nearest free cell.
- **Colliders** are `{mn:[x,y,z], mx:[x,y,z]}` axis-aligned boxes. The nav grid treats a collider as blocking if it overlaps the height range 0.2 to 1.7 m. Higher things (beams, roofs, pipes) do not block walking but do block bullets.
- **Stepping:** the player can step up 0.5 m without jumping (stairs are 0.4 m steps) and can jump about 1 m. Bots stay on the ground (y = 0) and never climb.
- **Characters** share this shape: `{team, name, isPlayer, pos, vel, health, armor, alive, kills, deaths, hs, dmgDealt}`. `chars` holds everyone (the player first). `bots` holds only the bots.
- **Match states** (`match.state`): `menu` -> `freeze` (5 s, buy, no moving) -> `live` (115 s) -> `end` (5.5 s) -> next round, or `over`.
- **Game time** is `T`, which advances only while the game is unpaused. Use it for timers, not `Date.now()`.
- **Money:** start $800, cap $16000. Kill reward is `WEAPONS[id].kill`. Win $3250, loss $1400 + $500 per loss in a row.
- **HUD text:** use `setText(id, value)`. It only touches the DOM when the value changes.
- **Materials:** reuse `MAT.*` (world) and `GM.*` (guns). Metallic materials that should reflect the sky go in `ENVMATS`. Never call `new THREE.MeshStandardMaterial` inside per-frame code.
- **Memory:** anything you add to `mapGroup` is freed by `loadMap`. Anything you add directly to `scene` per round must be removed with `disposeTree()` (see `clearDrops`).
- **Style:** the existing code is dense on purpose (short names, one-line helpers). Match the style of the file you edit. Comment anything that is not obvious.

## 5. How to find things fast
- "Where is X drawn?": search for the DOM id in `index.html`, then for `$('id')` or `setText('id'` in `src/js`.
- "Why can't I walk through / shoot through Y?": look for its `addBox`/`collide` call in `08-maps.js`.
- "Bots are stupid / too good": tune `DIFF` in `02-config.js`. For behavior, see `Bot.update` / `perceive` / `tryFire` in `17-bot-ai.js`.
- "Gun feels wrong": stats are in `03-weapons.js`, recoil math in `playerFire` (`19-player.js`), and the look of the gun in `buildGun` (`13-gun-models.js`) plus `VMPOSE` (`14-viewmodel.js`).
- "Something is wrong on phones": `23-touch.js`, the touch DOM in `index.html` (`#touch`), and the `body.mobile` CSS.

## 6. How to test a change
1. Open `index.html` in a browser (or `npm run serve`) and watch the console. For mobile, use `index.html?mobile` with the browser's device emulation.
2. `node tools/build.mjs` rebuilds `dist/`.
3. `npm test` runs the Playwright smoke test. It plays a full bot match on every map in both builds, equips every weapon, and checks the joystick, swipe and fire button on the mobile build. It writes screenshots to `test-output/`. Look at them: a black or empty screenshot means rendering broke.
4. **Test API** (`window.SZ` in `25-main.js`), useful in the console or in tests:
   - `SZ.startMatch({map:'docks', difficulty:'hard', teamSize:5, roundsToWin:3, level:null})`
   - `SZ.levelCfg(i)` gives the config of campaign level i
   - `SZ.step(n)` advances the simulation n ticks at 1/30 s each, without rendering (fast-forwards AI and rounds)
   - `SZ.player`, `SZ.chars()`, `SZ.match`, `SZ.loadMap(id)`, `SZ.switchSlot(s,true)`, `SZ.vm`, `SZ.VMPOSE`, `SZ.renderer` (`.info.memory` shows leaks)
   - Keep the `SZ` API working. The smoke test depends on it.

## 7. Gotchas (learned the hard way)
- **Do not use `PMREMGenerator` / `scene.environment`.** It rendered every standard material black in software WebGL and possibly on some GPUs. Reflections come from a small `CubeTexture` built in `makeEnv()` and assigned to the materials in `ENVMATS`.
- **three.js r128 API:** use `renderer.outputEncoding = THREE.sRGBEncoding` and `texture.encoding` (not `colorSpace`). `CapsuleGeometry` does not exist (use cylinders). Upgrading three.js means touching these.
- **The viewmodel is a second scene** (`vmScene` + `vmCamera`), rendered after clearing depth, so guns never clip into walls. Its lights are separate from the world's.
- **Pointer lock** can fail inside sandboxed iframes. The game then falls back to `lockFailed` mode, where the mouse still turns the view. Phones never use pointer lock.
- **Software-rendered test browsers are slow and memory hungry.** The smoke test uses a fresh browser per map and forces low graphics. Do not "simplify" that away.
- **Map art in menus** is inline SVG with unique gradient ids (`artN`). Duplicate ids break the art in the hidden tab.
- **Mobile build** = same code plus `var SZ_FORCE_MOBILE=true`. Mobile mode is also enabled by user-agent detection or `?mobile` / `#mobile` in the URL.

## 8. Releasing
1. Update `CHANGELOG.md` and the `version` in `package.json`.
2. `node tools/build.mjs`, then `npm test`.
3. Commit `src/`, `index.html` and `dist/` together.
