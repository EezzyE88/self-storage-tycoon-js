// Real-page save qualification. Serves local source in Chromium with Playwright routing.
// Optional SST_CHROMIUM selects the browser executable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const root = path.resolve(__dirname, '../..');
const origin = 'http://sst-save-review.test';
const oldPrefix = 'sst.fresh2';
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };

async function run() {
  const { catalogueScenario } = await import('../../js/fo1catalogue.js');
  const slotFixture = catalogueScenario('chainnextdoor', 4401).s;
  const slotCode = 'SST0.' + Buffer.from(JSON.stringify(slotFixture), 'utf8').toString('base64');
  // A valid payload would be seen immediately if the build read the previous storage namespace.
  const oldCheckpoint = JSON.stringify({ v: 1, code: slotCode, meta: { name: 'Previous development slot' } });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.SST_CHROMIUM,
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium' });
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        return route.fulfill({ status: 404, body: '' });
      }
      return route.fulfill({ body: fs.readFileSync(file), contentType: mime[path.extname(file)] || 'application/octet-stream' });
    });
    await context.addInitScript(({ oldPrefix, oldCheckpoint }) => {
      for (const key of ['autosave.main', 'autosave.backup', 'kept.previous']) {
        localStorage.setItem(oldPrefix + '.' + key, oldCheckpoint);
      }
      localStorage.setItem(oldPrefix + '.kept.archive', '[' + oldCheckpoint + ']');
    }, { oldPrefix, oldCheckpoint });

    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const tap = (action, v) => page.locator(`[data-a="${action}"]${v == null ? '' : `[data-v="${v}"]`}`).tap();
    const ready = async () => {
      await page.waitForFunction(() => !!window.__game?.startupReady);
      await page.evaluate(() => window.__game.startupReady);
    };
    const state = () => page.evaluate(() => {
      const { s } = window.__game.sim;
      return { t: s.t, cash: s.cash, speed: s.speed, scenario: s.scenario.id, goals: s.scenario.goals };
    });
    const loadCode = async code => {
      await page.locator('#loadTa').fill(code);
      await tap('loadCode');
    };
    const checkPaused = async expected => {
      assert.deepEqual(await state(), expected);
      await page.waitForTimeout(400);
      assert.deepEqual(await state(), expected, 'Manual Pause holds simulation time');
    };

    await page.goto(origin);
    await ready();
    const fixtureLoads = await page.evaluate(async code =>
      (await window.__game.prepareLoad(code, { requireUnified: true })).ok, slotCode);
    assert.ok(fixtureLoads, 'The old storage namespace contains otherwise importable bytes');
    for (const button of ['continue', 'restoreKept', 'archiveOpen']) {
      assert.equal(await page.locator(`[data-a="${button}"]`).count(), 0, 'Prior development slots are excluded');
    }
    await tap('scenarios');
    await tap('new', 'sc:chainnextdoor');
    await page.waitForFunction(() => !window.__game.ui.title);
    const opening = await state();
    assert.equal(opening.speed, 0);
    await tap('speed', 1);
    await page.waitForFunction(time => window.__game.sim.s.t > time, opening.t);
    await tap('speed', 0);
    const paused = await state();
    assert.equal(paused.speed, 0);
    await checkPaused(paused);

    await tap('menu');
    await tap('saveCode');
    const code = await page.locator('#saveTa').inputValue();
    const download = page.waitForEvent('download');
    await tap('saveFile');
    const file = await download;
    assert.match(file.suggestedFilename(), /\.sst$/);
    const downloaded = fs.readFileSync(await file.path());
    const oldCode = await page.evaluate(async code => {
      const game = window.__game;
      const data = JSON.parse(await game.decodeSave(code));
      data.saveGeneration = 'sst-fresh-2';
      for (const property of data.props) property.s.saveGeneration = data.saveGeneration;
      return game.rawSaveCode(JSON.stringify(data));
    }, code);

    await page.reload();
    await ready();
    await tap('continue');
    await page.waitForFunction(() => !window.__game.ui.title);
    await checkPaused(paused);
    await tap('menu');
    await tap('loadOpen');
    await loadCode(oldCode);
    await page.waitForFunction(() => document.querySelector('#loadError')?.textContent);
    assert.match(await page.locator('#loadError').textContent(), /different build/);
    assert.equal(await page.locator('[data-a="importYes"]').count(), 0);
    await loadCode(code);
    await tap('importYes');
    await page.locator('#modal > *').waitFor({ state: 'detached' });
    await checkPaused(paused);

    await tap('menu');
    await tap('loadOpen');
    await page.locator('#loadFile').setInputFiles({
      name: file.suggestedFilename(),
      mimeType: 'text/plain',
      buffer: downloaded,
    });
    await tap('importYes');
    await page.locator('#modal > *').waitFor({ state: 'detached' });
    await checkPaused(paused);
    assert.deepEqual(errors, []);
    console.log('PASS mobile Chromium current-build save code, download, import, Continue and manual Pause');
    await context.close();
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error.stack);
  process.exitCode = 1;
});
