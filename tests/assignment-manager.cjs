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
    const url = pathToFileURL(resolve(__dirname,'../pages/assignment-manager.html')).href;
    const tab = key => page.click('[data-page="' + key + '"]');
    const fill = (name,value) => page.fill('[name=' + name + ']',value);
    const submit = async () => {
      await page.click('#save');
      await page.waitForSelector('#modal',{state:'hidden'});
      await page.waitForFunction(() => !document.querySelector('#create').disabled);
    };
    const table = key => router.db.get(key).value();
    await page.route(base+'/questions', r=>r.abort(),{times:1});
    await page.goto(url);
    await page.click('#retry');
    await page.click('#create');
    await fill('prompt','Câu hỏi thử');
    const answers = page.locator('[name=option]');
    await answers.nth(0).fill('H');
    await answers.nth(1).fill('H');
    await page.click('#save');
    assert.match(await page.innerText('#error'),/trùng/);
    await answers.nth(1).fill('O');
    await submit();
    const question = table('questions').find(q=>q.prompt==='Câu hỏi thử');
    assert.ok(question);
    for (const key of ['assignments','exams']) {
      await tab(key);
      await page.click('#create');
      await fill('title','Bài thử ' + key);
      await fill('dueAt','2099-12-31T15:00');
      await page.click('#save');
      assert.match(await page.innerText('#error'),/câu hỏi/);
      await page.check('[name=questionIds][value="' + question.id + '"]');
      await submit();
      const created = table(key).find(x=>x.title==='Bài thử ' + key);
      assert.equal(created.classId,'HH01');
      assert.deepEqual(created.questionIds,[question.id]);
      assert.equal(created.status,key==='exams'?'open':'published');
      if(key==='exams') assert.equal(created.durationMinutes,15);
    }
    await page.click('#cs-toast button');
    await tab('attempts');
    for (const width of [1440,1024,980,768,375,320]) {
      await page.setViewportSize({width,height:900});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if (process.env.SCREEN_DIR && [1440,375].includes(width)) {
        await page.screenshot({path:resolve(process.env.SCREEN_DIR,'assignments-'+width+'.png'),fullPage:true});
      }
    }
    await page.selectOption('#filter','submitted');
    await page.locator('#rows button').first().click();
    const pending = table('attempts').find(a=>a.status==='submitted');
    const getAttempt = () => table('attempts').find(a=>a.id===pending.id);
    const count = table('notifications').length;
    await fill('score','11');
    await fill('feedback','Nhận xét thử');
    await page.click('#save');
    assert.equal(await page.isVisible('#modal'),true);
    await fill('score','8.5');
    await page.route(base+'/attempts/*', r=>r.abort(),{times:1});
    await page.click('#save');
    await page.waitForSelector('#error:not(:empty)');
    assert.equal(await page.inputValue('[name=feedback]'),'Nhận xét thử');
    assert.equal(await page.inputValue('[name=score]'),'8.5');
    assert.equal(getAttempt().status,'submitted');
    assert.equal(table('notifications').length,count);
    await page.route(base+'/notifications', r=>r.abort(),{times:1});
    await submit();
    assert.equal(getAttempt().score,8.5);
    assert.equal(getAttempt().status,'graded');
    await page.click('#notice button');
    await page.waitForSelector('#notice:empty',{state:'attached'});
    assert.equal(table('notifications').length,count+1);
    await page.locator('#rows tr').filter({hasText:table('exams').find(e=>e.id===pending.examId).title}).locator('button').first().click();
    await fill('feedback','Bổ sung');
    await submit();
    assert.equal(getAttempt().feedback,'Bổ sung');
    await tab('exams');
    const exam = table('exams').find(e=>e.id===pending.examId);
    router.db.get('attempts').push({id:500,examId:exam.id,status:'in_progress'}).write();
    page.once('dialog',d=>d.accept());
    await page.locator('#rows tr').filter({hasText:exam.title}).locator('.cancel').click();
    await page.waitForFunction(()=>!document.querySelector('#create').disabled);
    assert.equal(table('attempts').find(a=>a.id===500).status,'cancelled');
    assert.equal(getAttempt().status,'graded');
    assert.deepEqual(errors,[]);
    console.log('TASK-21 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
