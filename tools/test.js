// Smoke test + screenshots. Run from repo root:  node tools/test.js [outDir]
// Serves the repo over http (fetch of assets/faceid.svg fails on file://),
// emulates an iPhone 16 Pro Max viewport, and checks the main flows.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/larpbank-shots');
const TYPES = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 440, height: 956 }, screen: { width: 440, height: 956 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  let ok = true; const check = (name, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); ok = ok && cond; };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  const on = (id) => page.$eval('#' + id, e => e.classList.contains('on'));

  await page.goto(url);
  await page.waitForTimeout(1900); await shot('1-faceid');
  check('Face ID overlay visible ~1.9s after launch', await page.$eval('#fid', e => e.classList.contains('on')));
  await page.waitForTimeout(3800); await shot('2-dash-loading');
  check('dashboard reached ~5.7s after launch', await on('dash'));
  await page.waitForTimeout(1000); await shot('3-dash');

  await page.click('.btn-opt'); await page.waitForTimeout(600); await shot('5-sheet');
  check('Možnosti sheet opens', await on('sheet'));
  await page.click('.sx'); await page.waitForTimeout(500);
  check('sheet closes', !(await on('sheet')));
  await page.click('#dash .navitem[data-nav=pay]'); await page.waitForTimeout(200); await shot('6-pay');
  check('Plačaj screen opens', await on('pay'));
  await page.click('#pay .navitem[data-nav=dash]');
  check('Domov returns to dashboard', await on('dash'));

  await page.$eval('.slides', e => { e.scrollLeft = e.clientWidth; }); await page.waitForTimeout(300); await shot('9-ad2');
  check('promo swipes to slide 2', await page.$$eval('.pg i', e => e.findIndex(i => i.classList.contains('on'))) === 1);
  const n = await page.locator('#notice .in').first().boundingBox();
  const swipe = async (dx) => { await page.mouse.move(n.x + 150, n.y + 20); await page.mouse.down(); await page.mouse.move(n.x + 150 + dx, n.y + 20, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(350); };
  await swipe(-30); check('small notice drag snaps back', await page.locator('#notice .in').count() === 2);
  await swipe(-160); check('notice swipe shows the next one', await page.locator('#notice .in').count() === 1);
  await swipe(160); check('last notice swiped away', await page.locator('#notice').count() === 0);

  await page.click('#dash .navitem[data-nav=prefs]'); await page.waitForTimeout(150); await shot('10-prefs');
  check('Nastavitve menu opens', await on('prefs'));
  await page.click('text=Prilagodi domačo stran');
  check('settings opens', await on('settings'));
  await page.fill('#t-name', 'test priliv'); await page.fill('#t-amt', '1.000,00');
  await page.click('#t-in'); await page.click('#t-save'); await shot('4-settings');
  await page.click('.back'); check('back returns to the menu', await on('prefs'));
  await page.click('#prefs .navitem[data-nav=dash]');
  const bal = await page.textContent('#bal');
  check(`balance includes added tx (${bal.trim()})`, bal.includes('13.346,75'));
  check('data persists after reload', await page.reload().then(() => page.evaluate(() => total())) === 13346.75);

  await page.evaluate(() => { runId++; fidBusy = false; setBusy(false); show('login'); });
  for (const k of '848484') await page.click(`.key:text-is("${k}")`);
  await page.waitForTimeout(900);
  check('PIN 848484 unlocks', await on('dash'));

  await page.click('#dash .navitem[data-nav=inbox]'); await page.waitForTimeout(200); await shot('7-inbox');
  check('Nabiralnik opens with messages', await on('inbox') && await page.$$eval('.msg', e => e.length) > 5);
  await page.click('.msg'); check('tapping a message opens and reads it', await page.$eval('.msg', e => e.classList.contains('open') && e.classList.contains('read')));
  await page.fill('#in-q', 'vzdrževalna'); check('search filters', await page.$$eval('.msg', e => e.length) === 1);
  await page.fill('#in-q', ''); await page.click('[data-tab=push]'); await shot('8-push');
  check('push tab lists transactions', (await page.textContent('#in-list')).includes('TEST PRILIV'));
  await page.click('#inbox .navitem[data-nav=dash]');

  // background for N seconds, then return
  const away = (sec) => page.evaluate((sec) => {
    const set = (v) => { Object.defineProperty(document, 'visibilityState', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
    const real = Date.now; set('hidden'); Date.now = () => real() + sec * 1000; set('visible'); Date.now = real; delete document.visibilityState;
  }, sec);
  await page.click('#dash .navitem[data-nav=pay]');
  await away(20); check('20s in background keeps the current screen', await on('pay'));
  await page.reload(); check('reload resumes the current screen', await on('pay'));
  await away(31); check('31s in background re-locks', await on('login'));
  for (const h of [956, 852]) {
    await page.setViewportSize({ width: h === 956 ? 440 : 393, height: h });
    await page.evaluate(() => window.scrollTo(0, 200)); await page.mouse.wheel(0, 300); await page.waitForTimeout(100);
    // +62pt/34pt: safe areas are 0 in this browser
    const r = await page.evaluate(() => ({ y: scrollY, b: document.querySelector('.botrow').getBoundingClientRect().bottom }));
    check(`login does not scroll and fits at ${h}pt (${JSON.stringify(r)})`, r.y === 0 && r.b + 62 <= h - 20);
  }
  check('no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''), errors.length === 0);
  console.log('screenshots:', OUT);
  await browser.close(); server.close(); process.exit(ok ? 0 : 1);
})();
