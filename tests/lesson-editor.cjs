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
    const url = pathToFileURL(resolve(__dirname, '../pages/lesson-editor.html')).href;
    await page.route(base + '/lessons', route => route.abort(), { times: 1 });
    await page.goto(url);
    await page.click('#retry');
    await page.waitForSelector('#viewer svg');
    for (const width of [1440, 1024, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const actual = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.equal(actual, width);
      if (process.env.SCREEN_DIR && [1440, 375].includes(width)) {
        await page.screenshot({ path: resolve(process.env.SCREEN_DIR, 'editor-' + width + '.png'), fullPage: true });
      }
    }
    await page.selectOption('#filter', '2');
    await page.click('#create');
    assert.equal(await page.inputValue('#chapter'), '2');
    await page.click('#publish');
    assert.match(await page.innerText('#error'), /tiêu đề/);
    await page.fill('#title', 'Bài thử');
    await page.fill('#content', '<b>Nội dung</b>');
    await page.selectOption('#model', '2');
    await page.click('#preview');
    assert.equal(await page.innerText('#bodyText'), '<b>Nội dung</b>');
    await page.waitForSelector('#modelPreview svg');
    assert.ok(await page.locator('#reader').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.click('#back');
    page.once('dialog', d => d.dismiss());
    await page.click('#create');
    assert.equal(await page.inputValue('#title'), 'Bài thử');
    await page.route(base + '/lessons', route => route.abort(), { times: 1 });
    await page.click('#draft');
    await page.waitForSelector('#error:not(:empty)');
    assert.equal(await page.inputValue('#title'), 'Bài thử');
    await page.click('#draft');
    await page.waitForSelector('#archive:visible');
    const saved = () => router.db.get('lessons').find({ title: 'Bài thử' }).value();
    assert.equal(saved().status, 'draft');
    assert.equal(saved().moleculeId, 2);
    assert.equal(saved().chapterId, 2);
    await page.selectOption('#model', '');
    await page.click('#publish');
    await page.waitForSelector('#badge[data-state=published]');
    assert.equal(saved().moleculeId, null);
    page.once('dialog', d => d.accept());
    await page.click('#archive');
    await page.waitForSelector('#badge[data-state=closed]');
    assert.equal(saved().status, 'closed');
    await page.reload();
    await page.fill('#search', 'Bài thử');
    await page.click('#lessons button:has-text("Bài thử")');
    assert.equal(await page.inputValue('#content'), '<b>Nội dung</b>');
    assert.deepEqual(errors, []);
    console.log('TASK-19 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
