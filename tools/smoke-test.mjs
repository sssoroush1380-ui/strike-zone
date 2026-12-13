#!/usr/bin/env node
/*
 * Strike Zone smoke test (optional, needs Playwright).
 *
 *   npm install            # installs playwright + three (devDependencies)
 *   npx playwright install chromium
 *   npm run build && npm test
 *
 * What it checks, using the window.SZ test API (src/js/25-main.js):
 *   - the page loads with no JavaScript errors (dev index.html AND dist builds)
 *   - every map loads and a full bot-vs-bot match finishes (AI, nav, combat, rounds)
 *   - every weapon can be equipped
 *   - mobile build: joystick moves the player, swipe turns, fire button fires
 * Screenshots are written to test-output/ so a human or an LLM can look at them.
 *
 * three.js normally loads from cdnjs. If node_modules/three exists, requests for it are
 * served locally, so the test also works offline / behind a firewall.
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'test-output');
mkdirSync(out, { recursive: true });
const localThree = join(root, 'node_modules/three/build/three.min.js');
const MAPS = ['dust', 'town', 'frost', 'docks', 'ruins'];
let failures = 0;
const fail = (msg) => { failures++; console.log('  FAIL', msg); };
const ok = (msg) => console.log('  ok  ', msg);

// A fresh browser per section keeps memory low (software WebGL is memory hungry).
const launch = () => chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(file, opts = {}) {
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 800, height: 450 }, ...opts });
  if (existsSync(localThree)) {
    await ctx.route('**/three.min.js', (r) => r.fulfill({ body: readFileSync(localThree), contentType: 'text/javascript' }));
  }
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: '', contentType: 'text/css' })); // fonts are cosmetic; skip them in tests
  // Low graphics keeps the software-rendered test browser fast and within memory.
  await ctx.addInitScript(() => { try { localStorage.setItem('sz_settings', JSON.stringify({ quality: 'low' })); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(join(root, file)).href);
  await page.waitForFunction(() => window.SZ, null, { timeout: 20000 });
  ctx.close = async () => { await browser.close(); }; // closing the section closes its browser
  return { ctx, page, errors };
}

// 1. Desktop: every map plays a full match
for (const file of ['index.html', 'dist/strike-zone.html']) {
  if (!existsSync(join(root, file))) { fail(`${file} missing (run npm run build)`); continue; }
  console.log(`\n${file}`);
  // Each map gets a fresh browser so one heavy match cannot starve the next.
  for (const map of MAPS) {
    const t = await open(file);
    const r = await t.page.evaluate((map) => {
      SZ.startMatch({ map, difficulty: 'hard', teamSize: 5, roundsToWin: 2, level: null });
      SZ.player.health = 1e9; // keep the player out of the fight; bots play the match
      for (let i = 0; i < 30 * 60 * 6 && SZ.match.state !== 'over'; i++) { SZ.step(1); SZ.player.pos.set(0, 0, 39); }
      return { state: SZ.match.state, score: SZ.match.score, kills: SZ.chars().reduce((a, c) => a + c.kills, 0) };
    }, map);
    if (r.state === 'over' && r.kills > 0) ok(`${map}: match finished ${r.score.blue}:${r.score.red}, ${r.kills} kills`);
    else fail(`${map}: match did not finish (${JSON.stringify(r)})`);
    if (t.errors.length) fail(`${map}: page errors: ${t.errors.join(' | ')}`);
    await t.ctx.close();
  }
  const { ctx, page, errors } = await open(file);
  await page.evaluate(() => { SZ.startMatch({ map: 'dust', difficulty: 'normal', teamSize: 5, roundsToWin: 5, level: null }); SZ.step(170); });
  for (const id of ['rifle', 'smg', 'shotgun', 'sniper']) {
    await page.evaluate((id) => { SZ.player.inv[1] = { id, mag: 30, reserve: 90 }; SZ.switchSlot(1, true); SZ.vm.switchT = 0; }, id);
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(out, `weapon-${id}.jpg`), type: 'jpeg', quality: 70, timeout: 120000 });
  }
  ok('weapons equipped, screenshots in test-output/');
  if (errors.length) fail(`page errors: ${errors.join(' | ')}`); else ok('no page errors');
  await ctx.close();
}

// 2. Mobile build: touch controls
console.log('\ndist/strike-zone-mobile.html');
if (existsSync(join(root, 'dist/strike-zone-mobile.html'))) {
  const { ctx, page, errors } = await open('dist/strike-zone-mobile.html', {
    viewport: { width: 800, height: 380 }, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36',
  });
  await page.evaluate(() => { SZ.startMatch(SZ.levelCfg(0)); SZ.step(170); });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const before = await page.evaluate(() => ({ z: SZ.player.pos.z, yaw: SZ.player.yaw }));
  await touch('touchStart', [{ x: 120, y: 280, id: 1 }]);
  for (let i = 1; i <= 6; i++) { await touch('touchMove', [{ x: 120, y: 280 - i * 12, id: 1 }]); await page.waitForTimeout(40); }
  await touch('touchStart', [{ x: 120, y: 208, id: 1 }, { x: 600, y: 150, id: 2 }]);
  for (let i = 1; i <= 5; i++) { await touch('touchMove', [{ x: 120, y: 208, id: 1 }, { x: 600 - i * 10, y: 150, id: 2 }]); await page.waitForTimeout(40); }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(out, 'mobile-hud.jpg'), type: 'jpeg', quality: 70, timeout: 120000 });
  await touch('touchEnd', []);
  const after = await page.evaluate(() => ({ z: SZ.player.pos.z, yaw: SZ.player.yaw }));
  if (after.z < before.z - 1) ok('joystick moves the player'); else fail('joystick did not move the player');
  if (Math.abs(after.yaw - before.yaw) > 0.05) ok('swipe turns the camera'); else fail('swipe did not turn');
  const fb = await page.evaluate(() => { const r = document.getElementById('tFire').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const m0 = await page.evaluate(() => SZ.player.inv[SZ.player.slot].mag);
  await touch('touchStart', [{ x: fb[0], y: fb[1], id: 3 }]); await page.waitForTimeout(500); await touch('touchEnd', []);
  const m1 = await page.evaluate(() => SZ.player.inv[SZ.player.slot].mag);
  if (m1 < m0) ok('fire button shoots'); else fail('fire button did not shoot');
  if (errors.length) fail(`page errors: ${errors.join(' | ')}`); else ok('no page errors');
  await ctx.close();
} else fail('mobile build missing (run npm run build)');

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
