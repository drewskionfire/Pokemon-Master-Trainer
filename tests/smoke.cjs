// Headless smoke test: start a solo game, roll the die and resolve one turn.
// It also checks that the map follows the active token on a small screen and stays still on a wide screen.
// A saved journey is checked across a page refresh.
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
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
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

// Read the map frame and the human token position.
function readMapState(page) {
  return page.evaluate(() => {
    const scroller = document.querySelector('#boardScroll');
    const token = document.querySelector('.token[data-pid="0"]');
    const frame = scroller.getBoundingClientRect();
    const pawn = token.getBoundingClientRect();
    return {
      max: scroller.scrollWidth - scroller.clientWidth,
      left: scroller.scrollLeft,
      tokenInView: pawn.left >= frame.left - 2 && pawn.right <= frame.right + 2,
    };
  });
}

// Start a solo game, roll a 4 and resolve the landing, then wait for turn 2.
// With scrollAway, first move the map frame to the far right to hide the active token.
async function playSoloTurn(page, url, { scrollAway = false } = {}) {
  await page.addInitScript(() => {
    Math.random = () => 0.5; // Every die roll is a 4.
    try {
      // Clear storage once per tab, so a reload keeps the saved journey.
      if (!sessionStorage.getItem('pmt.smoke.booted')) {
        sessionStorage.setItem('pmt.smoke.booted', '1');
        localStorage.clear();
        localStorage.setItem('pmt.speed.v1', 'instant');
      }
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
  const before = await readMapState(page);
  if (scrollAway) {
    await page.evaluate(() => {
      const scroller = document.querySelector('#boardScroll');
      scroller.scrollLeft = scroller.scrollWidth - scroller.clientWidth;
    });
  }
  const away = await readMapState(page);
  await page.click('#popBubble');
  await page.waitForSelector('#popOk:not([disabled])');
  const rollText = (await page.locator('#popResult').innerText()).replace(/\s+/g, ' ').trim();
  check(/You rolled a 4\./.test(rollText), `Unexpected roll result: ${rollText}`);
  await page.click('#popOk');

  // 3. Resolve the landing. Four steps from Pallet Town is a pink Catch 'em space.
  //    A roll of 4 catches pink, so the catch window is a win with a Continue button.
  await page.waitForSelector('#throwBall', { state: 'visible', timeout: 15000 });
  const landed = await readMapState(page);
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
  return { before, away, landed, after: await readMapState(page) };
}

// Read the saved journey and the visible game state for the human player.
function readJourneyState(page) {
  return page.evaluate(() => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('pmt.journey.v1') || 'null'); } catch (err) { /* Treat bad data as no save. */ }
    const token = document.querySelector('.token[data-pid="0"]');
    return {
      saved,
      turn: (document.querySelector('#turnCounter') || {}).textContent || '',
      token: token ? `${token.style.left}|${token.style.top}` : '',
      team: (document.querySelector('#teamList') || {}).innerText || '',
    };
  });
}

// Play one solo turn, reload the page and resume from localStorage.
async function checkSaveResume(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await playSoloTurn(page, url);

  const before = await readJourneyState(page);
  const savedTurn = before.saved && before.saved.state ? before.saved.state.turnNumber : 0;
  const shownTurn = Number(((before.turn.match(/Turn (\d+)/) || [])[1]) || 0);
  check(savedTurn > 1 && savedTurn === shownTurn, `A solo game did not save at the start of the next human turn (saved ${savedTurn}, shown ${shownTurn}).`);

  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#modalLayer .choice-button[data-choice="0"]', { state: 'visible' });
  const title = (await page.locator('#modalLayer .modal-title').innerText()).trim();
  const lead = (await page.locator('#modalLayer .modal-lead').innerText()).replace(/\s+/g, ' ').trim();
  check(title === 'Continue your journey?', `The resume prompt did not open after a refresh: ${title}`);
  check(lead.includes(`Turn ${savedTurn}`), `The resume prompt does not show the saved turn: ${lead}`);
  check(/Continue journey/.test(await page.locator('#modalLayer .choice-button[data-choice="0"]').innerText()), 'The resume prompt has no Continue journey button.');

  await page.click('#modalLayer .choice-button[data-choice="0"]');
  await page.waitForSelector('#popBubble', { state: 'visible' });
  const after = await readJourneyState(page);
  check(after.turn === before.turn, `The resumed game is not on the saved turn: ${after.turn}`);
  check(after.token === before.token, 'The human token moved after the refresh.');
  check(after.team === before.team, 'The human team changed after the refresh.');
  check(after.saved && after.saved.state && after.saved.state.turnNumber === savedTurn, 'The resumed game lost its saved journey.');
  check(errors.length === 0, `Page errors during save and resume: ${errors.join('; ')}`);
  await page.close();
}

(async () => {
  const { server, url } = await startServer();
  const browser = await chromium.launch();
  try {
    // Small screen: the map is wider than its frame and scrolls to keep the active token in view.
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const phoneErrors = [];
    phone.on('pageerror', err => phoneErrors.push(err.message));
    const phoneTurn = await playSoloTurn(phone, url, { scrollAway: true });
    check(phoneTurn.before.max > 2, 'The map does not scroll sideways on a small screen.');
    check(phoneTurn.before.tokenInView, 'The active token is out of view before the turn on a small screen.');
    check(!phoneTurn.away.tokenInView, 'The map frame did not scroll the active token out of view for the check.');
    check(phoneTurn.landed.left < phoneTurn.away.left, 'The map did not scroll back when the active token moved on a small screen.');
    check(phoneTurn.landed.tokenInView, 'The map did not keep the active token in view after the move on a small screen.');
    check(phoneTurn.after.tokenInView, 'The map did not keep the active token in view at the next turn on a small screen.');
    check(phoneErrors.length === 0, `Page errors on small screen: ${phoneErrors.join('; ')}`);
    await phone.close();

    // Wide screen: the whole map fits, so the map frame does not scroll.
    const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const desktopErrors = [];
    desktop.on('pageerror', err => desktopErrors.push(err.message));
    const desktopTurn = await playSoloTurn(desktop, url);
    check(desktopTurn.before.max <= 2, 'The map should not scroll sideways on a wide screen.');
    check(desktopTurn.before.left === 0 && desktopTurn.landed.left === 0 && desktopTurn.after.left === 0, 'The map scrolled on a wide screen.');
    check(desktopTurn.after.tokenInView, 'The active token is out of view on a wide screen.');
    check(desktopErrors.length === 0, `Page errors on wide screen: ${desktopErrors.join('; ')}`);
    await desktop.close();

    // Save and resume: the journey survives a page refresh and picks up at the next human turn.
    await checkSaveResume(browser, url);

    console.log('Smoke test passed: solo game started, rolled 4, caught a Pokémon, and the turn ended. The map followed the token on a small screen and stayed still on a wide screen. The saved journey resumed after a page refresh.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exit(1);
});
