// Run with Playwright from the repository root. All data stays in memory.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
(async () => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  );
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const errors = [],
      history = [],
      requests = [];
    let fail = false,
      mode = "ok";
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("http://**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (url.port === "4195")
        return route.fulfill({
          path: resolve(__dirname, "..", "." + url.pathname),
        });
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ headers, status: 204 });
      if (url.port === "11434") {
        const data = req.postDataJSON();
        requests.push(data);
        assert.equal(url.pathname, "/api/chat");
        if (mode === "error") return route.fulfill({ status: 500, headers });
        if (mode === "bad")
          return route.fulfill({
            headers,
            json: { message: { content: "invalid" } },
          });
        const response = {
          kind: "redox",
          oxidants: ["O2"],
          reductants: ["Fe"],
          explanation: "Fe nhường electron, O nhận electron.",
        };
        if (mode === "wrong")
          Object.assign(response, { oxidants: ["Fe"], reductants: ["O2"] });
        if (mode === "slow") await new Promise((r) => setTimeout(r, 400));
        return route.fulfill({
          headers,
          json: { message: { content: JSON.stringify(response) } },
        });
      }
      assert.equal(url.pathname, "/balancerHistory");
      if (fail) return route.fulfill({ status: 503, headers });
      if (req.method() === "POST") history.push(req.postDataJSON());
      return route.fulfill({ headers, json: history });
    });
    const url = "http://localhost:4195/pages/equation-balancer.html";
    const click = (id) => page.click("#" + id),
      value = () => page.inputValue("#explanation"),
      status = (re) =>
        page.locator("#analysis-status").filter({ hasText: re }).waitFor();
    await page.goto(url);
    assert(await page.isVisible("#gate"));
    await page.goto(url + "?demo=student");
    await click("assistant summary");
    await click("explain");
    assert(await page.isVisible("#error"));
    await page.click(".samples button:first-child");
    await click("explain");
    assert.match(await value(), /Fe là chất khử/);
    assert.match(await value(), /O₂ là chất oxi hóa/);
    assert.match(await page.textContent("#conservation"), /Fe \(4 = 4\)/);
    assert.equal(history.length, 0);
    for (const width of [1440, 1081, 1024, 961, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 940 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + width,
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(()=>window.scrollTo(0,0));
      if (process.env.CAPTURE && [1440, 375].includes(width))
        await page.screenshot({
          path: "task31-" + width + ".png",
          fullPage: true,
        });
    }
    await click("reject");
    assert.equal(history.length, 0);
    await page.click(".samples button:last-child");
    await click("explain");
    assert.match(await value(), /Không phải/);
    await page.fill("#left", "NaHCO3");
    await page.fill("#right", "Na2CO3 + H2O + CO2");
    await click("explain");
    await status(/Chưa chắc chắn/);
    await click("accept");
    await status(/nhập lời giải/);
    assert.equal(history.length, 0);
    await page.click(".samples button:first-child");
    await page.selectOption("#source", "ollama");
    await click("explain");
    assert.equal(requests.length, 0);
    await page.fill("#model", "demo:3b");
    mode = "error";
    await click("explain");
    await status(/Ollama/);
    mode = "bad";
    await click("retry-ai");
    await status(/JSON/);
    mode = "wrong";
    await click("retry-ai");
    await status(/mâu thuẫn/);
    assert.match(await value(), /Fe là chất khử/);
    mode = "ok";
    await click("explain");
    await status(/Bản nháp/);
    assert.match(await value(), /Chất khử: Fe/);
    assert(!JSON.stringify(requests).includes("studentId"));
    await click("edit");
    await page.fill(
      "#explanation",
      "Fe nhường electron. <b>O nhận electron.</b>",
    );
    fail = true;
    await click("accept");
    await status(/Chưa lưu/);
    assert.match(await value(), /nhường/);
    fail = false;
    await click("accept");
    await click("recent summary");
    assert.equal(history.length, 1);
    assert.equal(history[0].review.edited, true);
    assert.equal(history[0].review.source, "ollama");
    assert.equal(await page.locator("#recent b").count(), 0);
    mode = "slow";
    await click("explain");
    await page.fill("#left", "H2 + O2");
    await page.waitForTimeout(500);
    assert(!(await page.isVisible("#review")));
    await page.fill("#right", "H2O");
    await page.click("form button.primary");
    await page.getByText("Đã lưu vào lịch sử.").waitFor();
    assert.equal(history.length, 2);
    await page.evaluate(() =>
      window.ChemAuth.setSession({ id: 9, role: "student" }),
    );
    await page.goto(url);
    assert(await page.isVisible("#tool"));
    assert.equal(await page.locator("#recent button").count(), 0);
    assert.deepEqual(errors, []);
    console.log("PASS TASK-31");
  } finally {
    await browser.close();
  }
})();
