# How-to recipes

Step-by-step instructions for the most common changes. After any change, run `node tools/build.mjs` and test (see CLAUDE.md, section 6).

---

## Add a new weapon
Example: a light machine gun `lmg` in the primary slot.

1. **Stats** in `src/js/03-weapons.js`, inside `WEAPONS`:
   ```js
   lmg:{id:'lmg',name:'Brute LMG',slot:1,dmg:32,rate:0.085,mag:100,reserve:200,reload:4.5,
        spread:0.008,move:0.08,bloom:0.004,punch:0.01,auto:true,head:3.5,speed:0.8,
        price:5200,snd:'rifle',kill:300,range:140},
   ```
   Also add a short label to `SHORT` (`lmg:'LMG'`).
   - Fields: `rate` is seconds between shots. `spread`/`move`/`bloom` are radians. `punch` is recoil per shot. `head` is the headshot multiplier. `speed` multiplies move speed. `kill` is the money reward.
   - `snd` must be a key of `SHOT` in `04-audio.js`. You can add a new profile there: `[filterFreq, duration, thumpFreq, volume]`.
2. **Model:** add an `else if(id==='lmg'){...}` branch in `buildGun` (`src/js/13-gun-models.js`).
   - Copy the rifle branch and change the profile points. `P([[u,v],...], width, material)` extrudes a side profile, where `u` is forward and `v` is up, in meters.
   - Set `muzzle`, `eject`, `hR` (right hand at the grip) and `hL` (left hand on the handguard).
3. **Viewmodel:** add `lmg:[x,y,z]` to `VMPOSE` and add `'lmg'` to the list that builds `vm.models` (both in `14-viewmodel.js`). Start from the rifle pose and adjust while looking at it (`SZ.player.inv[1]={id:'lmg',mag:100,reserve:200};SZ.switchSlot(1,true)` in the console).
4. **Buy menu:** add `{k:'7',id:'lmg',d:'Suppressive fire'}` to `BUYS` in `20-rounds.js`. Update the regex `/^Digit[1-6]$/` in `22-input.js` to `[1-7]`.
5. **Bots (optional):** add it to `botLoadout()` in `20-rounds.js`. In `Bot.spawn` (`17-bot-ai.js`) nothing else is needed: `soldierGun` builds the model from `buildGun`.
6. **Mobile:** nothing extra, the swap button and the weapon tabs cover new primaries.

## Add a new map
1. **Builder** in `src/js/08-maps.js`:
   ```js
   function buildHarbor2(){
     outer(MAT.concrete);                          // walls around the 80x80 arena
     house(0,0,12,8,4,MAT.brick,{n:[DR(0)],s:[DR(0)],e:[WN(0)],w:[WN(0)],roof:MAT.roof,floor:MAT.floor});
     container(-20,-10,'z',MAT.contR); crate(5,12); stack(-6,-14,2); barrel(8,-18);
     sandbags(-4,29,3,0.8); sandbags(4,-29,3,0.8);  // spawn cover (keep spawn area clear!)
   }
   ```
   Rules: stay inside [-40, 40], keep x in [-8, 8] and |z| in [33, 38] free for spawns, give every solid thing a collider (the kit helpers do this), and leave paths at least 2.4 m wide for bots.
2. **Register it** in `MAPS`:
   ```js
   harbor2:{name:'Harbor 2',theme:'docks',desc:'One line for the menu card.',build:buildHarbor2,
     routes:[[[ -10,30],[-30,0],[-10,-31]], [[0,26],[0,-26]], [[10,30],[30,0],[10,-31]]]},
   ```
   Routes go **from Blue spawn (+z) to Red spawn (-z)**. Give 3 to 5 routes so bots spread out.
3. **Theme:** reuse one (`dust town frost docks ruins`) or add one to `THEMES` (fields are described in ARCHITECTURE.md). For a new ground texture, add it to `TX` in `06-textures.js` with repeat about 24 to 32.
4. **Menu art:** add an entry to the object in `mapArt()`: `[skyTop, skyBottom, groundColor, '<svg shapes in a 200x100 box>']`. **This is required**, the menu crashes without it.
5. Test: `SZ.loadMap('harbor2')`, then `SZ.startMatch({map:'harbor2',difficulty:'hard',teamSize:5,roundsToWin:2,level:null}); SZ.player.health=1e9; SZ.step(5000)` and check `SZ.match.score`. If bots never meet, check the routes and look for blocked doorways.

## Add or change a campaign level
Edit `CAMPAIGN` in `08-maps.js`. Each entry is `{map, difficulty:'easy|normal|hard|elite', teamSize:3|5, rounds, brief}`. The level list, unlocking and the "Next level" button all follow automatically. Unlocked progress is stored by index, so append new levels at the end.

## Tune difficulty or bots
- `DIFF` in `02-config.js`:
  - `react`: seconds before the first shot
  - `aim`: aim error in radians
  - `head`: headshot chance
  - `turn`: turn speed in rad/s
  - `dmg`: multiplier on damage to the player
  - `track`: seconds to settle aim
  - `hear`: footstep hearing range in meters
- Behavior lives in `Bot.update` (movement and decisions), `Bot.perceive` (vision and hearing) and `Bot.tryFire` (accuracy and bursts).
- To make bots use grenades: in `Bot.update`, when `lastKnown` is set and there is no line of sight, call a version of `throwGrenade` that takes the bot as owner. `explode(p, owner)` already works for any owner.

## Change the economy or round rules
In `20-rounds.js`:
- `match.freeze`, `roundTime` and `buyTime` (seconds) are in `16-state.js`.
- Money: `endRound` (win/loss pay), `WEAPONS[id].kill` (kill pay), the start money in `startMatch`, and the $16000 cap in `kill()` and `endRound`.
- The buy zone is `inBuyZone()` (`z > 26`).

## Add a sound
Add a function to `SFX` in `04-audio.js`, using `outNode(volume, pan)`, `nz(...)` (filtered noise burst) and `tone(...)` (oscillator sweep). For positional sounds, use `spatial(pos)` for volume and pan. Call it from gameplay code. No audio files are needed.

## Add a HUD element
1. Add the markup inside `#hud` in `index.html` and its style in `src/styles.css`.
2. Update it in `updateHUD` (`21-hud.js`) with `setText(id, value)`.
3. Add a `body.mobile #yourId{...}` rule if it would collide with the touch buttons on phones (they sit at the bottom right and bottom left).

## Add a touch button (mobile)
1. In `index.html` inside `#touch`: `<div class="tb" id="tFlash" data-b="flash">FLASH</div>`.
2. Position it in `src/styles.css`, for example `#tFlash{width:56px;height:56px;right:200px;bottom:190px}`. Use `.tb.sq` for a rounded square.
3. Handle `name==='flash'` in `touchButton` (`23-touch.js`).
4. Show or hide it as needed at the top of `updateHUD` (the `if(MOBILE){...}` block).

## Add a new kind of prop to the map kit
Write a helper in `07-map-kit.js` that creates meshes with `addMesh()` / `addBox(...,{nocol:true})` for visuals, plus one or more `collide(x,z,w,d,h,y0)` boxes for physics. Look at `tank()`, `tree()` and `lamp()` for examples. Use materials from `MAT`, or create one once at file level, not inside the helper, if the helper is called many times.

## Add a new game mode (sketch)
Example: bomb plant/defuse.
1. Add `cfg.mode` and branch on it in `checkRoundEnd` / `updateRound` (`20-rounds.js`).
2. Store the bomb sites in `MAPS[id].sites`.
3. Give Red bots a route to a site and a "plant" state in `Bot.update`.
4. Add HUD text and a plant/defuse key (`E`), plus a mobile button.
5. Keep elimination as the default mode, so the campaign is unchanged.

## Publish
- `node tools/build.mjs`, then share `dist/strike-zone.html` (desktop, auto-detects phones) and `dist/strike-zone-mobile.html`.
- **GitHub Pages:** in the repo, go to Settings, then Pages, then "Deploy from a branch", choose `main` and `/ (root)`. The game is then at `https://<user>.github.io/<repo>/`, and `?mobile` forces touch controls.
