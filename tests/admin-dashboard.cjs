// Run with Playwright and json-server 0.17.4, using only an in-memory database.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const jsonServer = require('json-server');

(async () => {
  const db = structuredClone(require('../db.json'));
  const app = jsonServer.create();
  app.use(jsonServer.defaults({ logger: false }));
  app.use(jsonServer.router(db));
  const server = app.listen(0, '127.0.0.1');
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const base = 'http://127.0.0.1:' + server.address().port;
    await page.addInitScript(url => { window.CHEM_API_URL = url; }, base);
    const states = page.locator('#state-loading:visible, #state-error:visible, #dashboard-content:visible');
    async function check(id) {
      await page.locator('#' + id + ':not([hidden])').waitFor();
      assert.deepEqual(await states.evaluateAll(nodes => nodes.map(n => n.id)), [id]);
    }

    await page.goto(pathToFileURL(resolve(__dirname, '../pages/admin-dashboard.html')).href);
    await check('dashboard-content');
    assert.ok((await page.locator('#kpi-grid').innerText()).includes(String(db.users.length)));
    assert.equal(await page.locator('#settings-error').isVisible(), false);
    await page.click('#theme-toggle');
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route(base + '/users', async route => {
      await gate;
      await route.abort('connectionrefused');
    }, { times: 1 });
    const pending = page.waitForRequest(base + '/users');
    await page.click('#btn-refresh');
    try {
      await pending;
      await check('state-loading');
    } finally {
      release();
    }
    await check('state-error');
    await page.click('#btn-retry');
    await check('dashboard-content');
    console.log('TASK-25 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
