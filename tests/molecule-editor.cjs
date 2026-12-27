// Integration test: use an isolated in-memory copy, never the project's live API.
const { chromium } = require('playwright');
const jsonServer = require('json-server');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');

(async () => {
  const db = structuredClone(require('../db.json'));
  const app = jsonServer.create();
  app.use(jsonServer.defaults({ logger: false }));
  const router = jsonServer.router(db);
  app.use(router);
  const server = app.listen(0, '127.0.0.1');
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    const page = await browser.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', e => { errors.push(e.message); console.error(e); });
    const base = 'http://127.0.0.1:' + server.address().port;
    await page.addInitScript(url => { window.CHEM_API_URL = url; }, base);
    const url = name => pathToFileURL(resolve(__dirname, '../pages/' + name + '.html')).href;
    const click = key => page.click('#me-' + key);
    const add = symbol => page.locator('#me-palette').getByText(symbol, { exact: true }).click();
    const bond = async order => {
      await page.selectOption('#me-order', String(order));
      await click('connect');
    };
    await page.route(base + '/molecules', route => route.abort(), { times: 1 });
    await page.goto(url('molecule-editor'));
    await click('retry');
    await page.waitForSelector('#me-view .mol-atom');
    for (const width of [1440, 1024, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (process.env.SCREEN_DIR && [1440,375].includes(width)) {
        await page.screenshot({ path: resolve(process.env.SCREEN_DIR, 'model-' + width + '.png'), fullPage: true });
      }
    }
    await click('new');
    await page.fill('#me-name', 'Nitơ thử');
    await add('N');
    await add('N');
    await bond(2);
    await click('save');
    assert.match(await page.innerText('#me-error'), /hóa trị/);
    await bond(3);
    await click('remove');
    await click('undo');
    assert.equal(await page.innerText('#me-formula'), 'N2');
    await page.route(base + '/molecules', route => route.abort(), { times: 1 });
    await click('save');
    await page.waitForSelector('#me-error:not(:empty)');
    await click('save');
    await page.waitForSelector('#me-close:visible');
    const saved = () => router.db.get('molecules').find({ name: 'Nitơ thử' }).value();
    assert.equal(saved().bonds[0].order, 3);
    await page.fill('#me-name', 'Nitơ cập nhật');
    page.once('dialog', d => d.accept());
    await click('save');
    await page.waitForFunction(() => document.querySelector('#me-library option:checked').textContent.includes('cập nhật'));
    page.once('dialog', d => d.accept());
    await click('close');
    await page.waitForSelector('#me-close', { state: 'hidden' });
    assert.equal(router.db.get('molecules').find({ name: 'Nitơ cập nhật' }).value().status, 'closed');
    await page.goto(url('lesson-editor'));
    await page.click('#create');
    await page.fill('#title', 'Bài đang viết');
    await page.fill('#content', 'Ví dụ');
    await page.click('#design');
    await page.waitForSelector('#me-fields:visible');
    assert.ok(await page.locator('#designer').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.fill('#me-name', 'Nước thử');
    await add('O');
    await add('H');
    await bond(1);
    await add('H');
    await bond(1);
    await page.selectOption('#me-shape', 'Gấp khúc');
    await click('save');
    await page.waitForSelector('#designer', { state: 'hidden' });
    assert.equal(await page.inputValue('#title'), 'Bài đang viết');
    assert.equal(await page.locator('#viewer .mol-atom').count(), 3);
    await page.click('#draft');
    await page.waitForSelector('#archive:visible');
    const water = router.db.get('molecules').find({ name: 'Nước thử' }).value();
    assert.equal(water.formula, 'H2O');
    assert.equal(router.db.get('lessons').find({ title: 'Bài đang viết' }).value().moleculeId, water.id);
    assert.deepEqual(errors, []);
    console.log('TASK-20 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
