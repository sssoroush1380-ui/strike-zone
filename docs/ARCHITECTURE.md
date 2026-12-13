# Architecture

How Strike Zone works inside. File names refer to `src/js/`.

## Big picture

```mermaid
flowchart LR
  subgraph Data
    W[03 WEAPONS]
    D[02 DIFF, settings, cfg]
    M[08 MAPS, THEMES, CAMPAIGN]
  end
  subgraph World
    K[07 map kit] --> C[(colliders)]
    M --> L[09 loadMap]
    L --> K
    C --> NAV[10 nav grid]
    C --> PH[11 physics and rays]
  end
  subgraph Actors
    P[19 player]
    B[17 Bot AI]
  end
  P --> PH
  B --> PH
  B --> NAV
  P --> CO[18 combat]
  B --> CO
  CO --> R[20 rounds and economy]
  R --> H[21 HUD]
  LOOP[25 frame loop] --> R & P & B & H
  LOOP --> REN[05 renderer: scene + viewmodel scene]
```

## Boot sequence
1. `index.html` loads three.js, then `src/js/00` to `25` in order. The dist build does the same in one inline script.
2. Files 05, 06 and 13 to 15 build the renderer, textures, materials, gun and character factories at load time.
3. `24-menus.js` renders the campaign and map cards. `25-main.js` calls `applyQuality()`, loads the selected level's map as the menu background, and starts `requestAnimationFrame(frame)`.

## Main loop (`frame` in 25-main.js)
```
if menu/over:  orbit the camera around the map, update weather
else if not paused:
  T += dt
  updateRound(dt)      20  timers, state transitions
  updatePlayer(dt)     19  input, movement, collision, firing
  bot.update(dt)       17  per bot: perceive, decide, move, shoot
  updateGrenades(dt)   18
  updateCamera(dt)     19  first person or spectator
  updateVM(dt)         19  gun bob, recoil kick, reload/switch animation
  updateHUD(dt)        21
  updateWeather, updateBrass
always: particles, puffs, tracers, flashes
render: scene with camera, clear depth, vmScene with vmCamera (if the gun is visible)
```
`dt` is capped at 0.05 s. `SZ.step(n)` runs the simulation half of this loop without rendering, for tests.

## Match state machine (`match.state`, 20-rounds.js)
```mermaid
stateDiagram-v2
  [*] --> menu
  menu --> freeze: startMatch(cfg)
  freeze --> live: 5 s (buy allowed, no movement)
  live --> end: team eliminated or timer 0
  end --> freeze: 5.5 s, next round (startRound)
  end --> over: a team reached cfg.roundsToWin
  over --> freeze: Play again / Next level
  over --> menu: Main menu
```
- `startMatch(cfg)` loads the map, recreates bots (`cfg.teamSize - 1` allies, `cfg.teamSize` enemies), and resets money and stats.
- `startRound()` respawns everyone. The player keeps their weapons if they survived the last round. Otherwise they get pistol + knife. Bots get a loadout from `botLoadout()` (pistols in round 1).
- `endRound()` pays money and updates loss streaks. `matchOver()` saves campaign progress (`progress.unlocked`, `progress.best`).

## World and maps
- A map is a **builder function** (`buildDust` etc. in 08) that calls the kit in 07. The kit creates meshes in `mapGroup` and pushes AABB colliders into `colliders`.
- `loadMap(id)` frees the old map (`disposeTree`), applies the theme (sky shader colors, fog, light, ground texture, exposure), runs the builder, builds the backdrop (mountains or a night skyline), rebuilds the nav grid, rebuilds the reflection cube (`makeEnv`), and starts the weather.
- `THEMES[name]` holds `sky [top, horizon, bottom]`, `fog [color, near, far]`, `hemi [sky, ground, intensity]`, `sun [color, intensity]`, `sunPos`, `ground` (a key of `TX`), `weather` (`snow|rain|dust|spores|undefined`), `night`, `mount`, `exp`.
- `house(cx,cz,w,d,h,mat,{n,s,e,w,roof,pitched,floor})` makes 4 walls. Each side takes a list of openings: `DR(offset,width)` doors (top 2.7 m) and `WN(offset,width)` windows (sill 1.0 m, top 2.1 m, so you can shoot through but not walk through). `n` is the -Z side (toward Red), `s` the +Z side.

## Navigation (10-nav.js)
- A grid of 84 x 84 cells of 1 m, covering x, z in [-42, 42]. A cell is blocked if any collider that overlaps the height band 0.2 to 1.7 m covers it, inflated by 0.55 m (the bot radius plus a margin).
- `findPath(sx,sz,gx,gz)`: 8-way A* with corner cutting prevented. The start and goal snap to the nearest free cell, and the path is smoothed by line-of-walk checks (`lineFree`). It returns waypoints `{x,z}`.

## Physics (11-physics.js)
- Characters are vertical circles (r = 0.35) moving in XZ. `collideCircle` pushes them out of colliders whose height range overlaps the body. For the player that range starts 0.45 m above the feet, which is what allows stepping onto low boxes.
- `groundAt` gives the highest collider top under the player within reach (+0.5 m). That is how stairs, crates and the temple platform work. Bots ignore height and stay at y = 0.
- Bullets are hitscan: `traceShot(origin, dir, range, shooter)` tests world AABBs (`rayAABB` slab test), the ground plane, and character hitboxes (head box + body box from `hitboxes`). Teammates are ignored (no friendly fire).
- `los(a,b)` tests line of sight against the world only.

## Combat math (18-combat.js, 19-player.js)
- **Damage:** base `W.dmg`, times `W.head` on a headshot. Shotgun pellets fall off with distance (`1 - t/32`, min 0.25), and the SMG and pistol fall off slightly. Damage from bots to the player is scaled by `DIFF.dmg`.
- **Armor:** with armor, health takes 55% (95% from the sniper) and armor loses 40% of the raw damage.
- **Player spread** = `W.spread` + movement penalty (`W.move` scaled by speed) + an in-air penalty + `bloom` (grows `W.bloom` per shot, decays over time). Crouching multiplies it by 0.72. The sniper is accurate only when scoped and still.
- **Recoil:** each shot adds `punchP` (vertical) and `punchY` (horizontal), growing during long automatic bursts. The camera shows the punch, so the crosshair climbs and the player pulls the mouse down to compensate. The punch recovers 0.1 s after the last shot.
- **Grenades:** simple ballistic body with per-axis bounce against colliders, a 1.7 s fuse, and damage up to 110 that falls off to 0 at 7.5 m. Walls block it (line of sight), and only enemies and the thrower are hurt.

## Bot AI (17-bot-ai.js)
Each bot "thinks" (`perceive`) every 0.10 to 0.17 s and acts every frame.

**Perception**
- It sees enemies inside a cone of plus or minus 69 degrees, or anything within 3.5 m, up to 85 m (60 m in snow), if there is line of sight to the head or chest.
- When a new target appears, it waits a reaction time of `DIFF.react` x 0.7 to 1.3, or x 1.4 more if it has to turn far, before it fires.
- It hears the player running (faster than 3.6 m/s, on the ground) within `DIFF.hear` meters. Gunshots alert enemies within 38 m (the player's shots), 26 m (bot shots) and 40 m (grenades). Taking damage makes it turn toward the attacker.

**Decisions, in priority order**
1. **Target visible:** turn toward it at `DIFF.turn` rad/s, strafe randomly, rush with a shotgun, hold still with a sniper, and fire when its aim is within 0.2 rad.
2. **Recently saw or heard something** (under 8 s ago): path to the last known position and investigate.
3. **Otherwise:** follow the assigned route (`MAPS[id].routes`, reversed for Red), sometimes holding a corner for 1.5 to 5 s and looking toward the next waypoint. At the end of the route it roams to random open points.

**Shooting**
- Aim error = `DIFF.aim` x (0.5 + a tracking factor that shrinks the longer it tracks) x 1.5 if moving, plus some weapon spread. It is 12% worse at night.
- It aims at the head with probability `DIFF.head`, and fires automatic weapons in bursts at range.

**Unsticking:** if it barely moved in 1 s while trying to, it repaths and nudges itself.

## Rendering
- **World scene:** a sky sphere with a gradient shader (sun and moon glow), hemisphere light, a shadow-casting directional sun (shadows off on Low quality), fog, and a backdrop.
- **Reflections:** a small `CubeTexture` from the theme colors (`makeEnv`) set as `envMap` on the metallic materials in `ENVMATS`.
- **Viewmodel:** a separate `vmScene` with its own lights and FOV, rendered after clearing depth. Guns come from `buildGun(id, lod)`: `lod 0` is detailed (viewmodel), `lod 1` is cheap (bots, drops, grenades in flight). They are made of extruded side profiles (`P()`), boxes (`B()`) and cylinders (`C()`) in gun-local space: forward is -Z, the origin is at the grip, and `userData` holds `muzzle`, `eject`, `hR`, `hL` (hand anchors).
- **Effects** use pooled objects (particles `Points`, tracer meshes, flash sprites, bullet-hole decals), so nothing is allocated per shot.

## Input
- **Desktop** (22-input.js): keyboard state in `keys` (by `KeyboardEvent.code`), mouse buttons in `mouseL`/`mouseR`, mouse look through pointer lock. If pointer lock is unavailable, it falls back to `lockFailed` mode.
- **Mobile** (23-touch.js): a transparent `#touch` layer under the HUD.
  - The left 42% of the screen spawns a floating joystick (`tc.mx`, `tc.mz`). Full deflection runs, partial deflection walks.
  - Any other touch is a look drag.
  - `[data-b]` buttons call `touchButton(name)`. Fire sets `mouseL` and also acts as a look drag.
  - `aimAssist` gently pulls toward an enemy within about 4 degrees while you look or fire.
  - Weapon tabs (`#slots`) are tappable.

## Persistence
`localStorage` keys: `sz_settings` (sensitivity, volume, FOV, quality, quick-match choices) and `sz_progress` (`unlocked`, `best[level] = [blue, red]`). Both are wrapped in try/catch because storage can be unavailable.

## Build
`tools/build.mjs` inlines `src/styles.css` and concatenates the `src/js` files listed between the `BUILD:JS` markers in `index.html`, wrapped in `{ 'use strict'; ... }`. The mobile build sets `SZ_FORCE_MOBILE=true`. To add a source file: create it with the right number prefix **and** add its `<script src>` line inside the markers in `index.html`.
