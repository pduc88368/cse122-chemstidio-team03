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
    await page.goto(url);
    await page.waitForSelector('#generate');
    const questions = () => router.db.get('questions').value();
    const count = questions().length;
    const combinations = await page.evaluate(async chapters => {
      const samples = [];
      for (const chapter of chapters) for (const level of ['easy','medium','hard']) {
        for (const type of ['balance','calculate']) {
          const q = await ChemQuestionGenerator.generate({chapter,level,type});
          samples.push(q.options.length === 4 && q.options[q.correctIndex] && q.explanation.length > 0);
        }
      }
      return samples;
    },db.chapters);
    assert.equal(combinations.length,30);
    assert.ok(combinations.every(Boolean));
    await page.selectOption('#gen-type','calculate');
    await page.selectOption('#gen-level','hard');
    await page.click('#generate');
    await page.waitForSelector('#modal');
    for (const width of [1440,768,375,320]) {
      await page.setViewportSize({width,height:900});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.ok(await page.locator('#modal').evaluate(el=>el.scrollWidth <= el.clientWidth));
      if (process.env.SCREEN_DIR && [1440,375].includes(width)) {
        await page.screenshot({path:resolve(process.env.SCREEN_DIR,'question-'+width+'.png')});
      }
    }
    await page.click('#back');
    assert.equal(questions().length,count);
    await page.click('#generate');
    await page.fill('[name=prompt]','Câu hỏi đã sửa');
    await page.route(base+'/questions',r=>r.abort(),{times:1});
    await page.click('#save');
    await page.waitForSelector('#error:not(:empty)');
    assert.equal(await page.inputValue('[name=prompt]'),'Câu hỏi đã sửa');
    await page.click('#save');
    await page.waitForSelector('#modal',{state:'hidden'});
    assert.equal(questions().length,count+1);
    assert.deepEqual(questions().at(-1).generation,{source:'sample',difficulty:'hard',type:'calculate',edited:true});
    await page.selectOption('#gen-source','ollama');
    await page.fill('#gen-model','test-model');
    const endpoint = 'http://127.0.0.1:11434/api/chat';
    let input, reply = {};
    await page.route(endpoint,route=>{
      input = route.request().postDataJSON();
      return route.fulfill({json:{message:{content:JSON.stringify(reply)}},headers:{'Access-Control-Allow-Origin':'*'}});
    });
    await page.click('#generate');
    await page.waitForSelector('#gen-status[data-error]');
    assert.ok(await page.isHidden('#modal'));
    assert.equal(questions().length,count+1);
    reply = {prompt:'Cho M(H₂O) = 18 g/mol. Tính khối lượng 1 mol nước.',options:['1 g','2 g','18 g','36 g'],correctIndex:2,explanation:'m = 1 × 18 = 18 g.'};
    await page.click('#generate');
    await page.waitForSelector('#modal');
    assert.equal(input.model,'test-model');
    assert.deepEqual(Object.keys(JSON.parse(input.messages[1].content)),['chapter','type','difficulty']);
    assert.equal(await page.inputValue('[name=correctIndex]'),'2');
    await page.click('#save');
    await page.waitForSelector('#modal',{state:'hidden'});
    assert.equal(questions().at(-1).generation.source,'ollama');
    await page.click('#generate');
    await page.click('#save');
    await page.waitForSelector('#error:not(:empty)');
    assert.equal(questions().length,count+2);
    assert.deepEqual(errors,[]);
    console.log('TASK-32 OK');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
