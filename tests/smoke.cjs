// Headless smoke test: start a solo game, roll the die and resolve one turn.
// Needs Playwright and its Chromium browser. Example:
//   npm install --prefix /tmp/pw --no-save --no-package-lock playwright@1.66.1
//   /tmp/pw/node_modules/.bin/playwright install chromium
//   NODE_PATH=/tmp/pw/node_modules node tests/smoke.cjs
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
};

function startServer() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

function check(ok, message) {
  if (!ok) throw new Error(message);
}

(async () => {
  const { server, url } = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  try {
    await page.addInitScript(() => {
      Math.random = () => 0.5; // Every die roll is a 4.
      try {
        localStorage.clear();
        localStorage.setItem('pmt.speed.v1', 'instant');
      } catch (err) { /* Browser storage is optional. */ }
    });
    await page.goto(url, { waitUntil: 'load' });

    // 1. Start a solo game (the default setup: Red and two computer rivals).
    await page.waitForSelector('#setupStart', { state: 'visible' });
    check(await page.getAttribute('[data-players="1"]', 'aria-pressed') === 'true', 'Solo setup is not selected by default.');
    await page.click('#setupStart');

    // 2. Roll in the dice popup and press OK.
    await page.waitForSelector('#popBubble', { state: 'visible' });
    const startPos = await page.locator('.token[data-pid="0"]').evaluate(el => `${el.style.left}|${el.style.top}`);
    await page.click('#popBubble');
    await page.waitForSelector('#popOk:not([disabled])');
    const rollText = (await page.locator('#popResult').innerText()).replace(/\s+/g, ' ').trim();
    check(/You rolled a 4\./.test(rollText), `Unexpected roll result: ${rollText}`);
    await page.click('#popOk');

    // 3. Resolve the landing. Four steps from Pallet Town is a pink Catch 'em space.
    //    A roll of 4 catches pink, so the catch window is a win with a Continue button.
    await page.waitForSelector('#throwBall', { state: 'visible', timeout: 15000 });
    await page.click('#throwBall');
    await page.waitForSelector('.catch-banner.is-win', { state: 'visible', timeout: 15000 });
    await page.click('#catchDone');

    // 4. The turn ends. The rivals play at instant speed, then the next human turn opens.
    await page.waitForFunction(() => {
      const text = (document.querySelector('#turnCounter') || {}).textContent || '';
      return Number((text.match(/Turn (\d+)/) || [])[1] || 0) >= 2;
    }, null, { timeout: 20000 });
    await page.waitForSelector('#popBubble', { state: 'visible', timeout: 20000 });

    const endPos = await page.locator('.token[data-pid="0"]').evaluate(el => `${el.style.left}|${el.style.top}`);
    check(startPos !== endPos, 'The human token did not move after one turn.');
    check(pageErrors.length === 0, `Page errors: ${pageErrors.join('; ')}`);
    console.log('Smoke test passed: solo game started, rolled 4, caught a Pokémon, and the turn ended.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exit(1);
});
