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
    const url = pathToFileURL(resolve(__dirname,'../pages/class-stats.html')).href;
    const writes = [];
    page.on('request', r => {
      if (r.url().startsWith(base) && !['GET','OPTIONS'].includes(r.method())) writes.push(r.url());
    });
    const values = selector => page.locator(selector).allTextContents();
    const cards = () => values('#cards strong');
    const refresh = async () => {
      const response = page.waitForResponse(base + '/attempts');
      await page.click('#refresh');
      await response;
      await page.waitForSelector('#dashboard');
    };
    await page.route(base+'/questions',r=>r.abort(),{times:1});
    await page.goto(url);
    await page.click('#retry');
    await page.waitForSelector('#chart .bar');
    assert.deepEqual(await cards(),['6,67','6','1','4']);
    assert.deepEqual(await values('#chart strong'),['2','0','0','0','4']);
    assert.equal(await page.locator('#support tbody tr').count(),2);
    assert.deepEqual(await values('#difficulty td:last-child'),['100%','50%','0%','0%']);
    for (const width of [1440,1100,1024,768,375,320]) {
      await page.setViewportSize({width,height:900});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if (process.env.SCREEN_DIR && [1440,375].includes(width)) {
        await page.screenshot({path:resolve(process.env.SCREEN_DIR,'stats-'+width+'.png'),fullPage:true});
      }
    }
    await page.selectOption('#chapter-filter','1');
    assert.equal(await page.locator('#support tbody tr').count(),1);
    await page.selectOption('#task-filter','exam:1');
    assert.deepEqual(await cards(),['5','2','0','2']);
    await page.selectOption('#task-filter','assignment:1');
    assert.match(await page.innerText('#empty'),/Chưa có/);
    await page.selectOption('#task-filter','exam:5');
    assert.deepEqual(await cards(),['—','0','1','0']);
    assert.match(await page.innerText('#empty'),/chờ chấm/);
    router.db.get('users').push({id:100,role:'student',classId:'HH02',name:'SV thử'}).write();
    router.db.get('assignments').push({id:100,chapterId:1,title:'Bài thử',classId:'HH02',questionIds:[1]}).write();
    for (const [id,status,score] of [[101,'graded',5],[102,'cancelled',0],[103,'graded',null],[104,'in_progress',0]]) {
      router.db.get('attempts').push({id,assignmentId:100,studentId:100,status,score,answers:[]}).write();
    }
    await refresh();
    await page.selectOption('#class-filter','HH02');
    assert.equal(await page.inputValue('#task-filter'),'');
    assert.deepEqual(await cards(),['5','1','0','1']);
    assert.deepEqual(await values('#difficulty td:last-child'),['100%']);
    assert.equal(await page.locator('#support tbody tr').count(),0);
    await page.selectOption('#threshold','6');
    assert.equal(await page.locator('#support tbody tr').count(),1);
    router.db.set('attempts',[]).write();
    await refresh();
    assert.equal(await page.isVisible('#reports'),false);
    assert.deepEqual(writes,[]);
    assert.deepEqual(errors,[]);
    console.log('TASK-22 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
