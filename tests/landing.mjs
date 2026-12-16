import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const origin = "http://127.0.0.1:3175";
const leads = [];
let reject = false;
const receiver = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  if (!reject) leads.push(JSON.parse(body));
  await sleep(300);
  res.writeHead(reject ? 500 : 200, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: !reject }));
});
async function run(hook) {
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3175",
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        LEADS_WEBHOOK_URL: hook ? "http://127.0.0.1:3176" : "",
        TELEGRAM_BOT_TOKEN: "",
        TELEGRAM_CHAT_ID: "",
      },
    },
  );
  try {
    for (let i = 0; i < 80; i++) {
      try {
        if ((await fetch(origin)).ok) break;
      } catch {}
      await sleep(100);
    }
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("Failed to load resource"))
        errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400 && !r.url().includes("/api/leads"))
        errors.push(r.url() + " " + r.status());
    });
    page.setDefaultTimeout(4500);
    await page.addInitScript(() => {
      window.metrics = { cls: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          if (!e.hadRecentInput) window.metrics.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.metrics.lcp = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(origin);
    const q = (s) => page.locator(s),
      click = (s) => q(s).first().click(),
      shown = (s) => q(s).first().waitFor({ state: "visible" });
    const fill = async (s) => {
      await q(s + " [name=name]").fill("Тест");
      await q(s + " [name=phone]").fill("+7 000 000-00-00");
      await q(s + " [name=consent]").check();
      await click(s + " [type=submit]");
    };
    await page.waitForTimeout(1000);
    console.log(
      "Local rendering",
      await page.evaluate(() => ({
        ...window.metrics,
        KB: Math.round(
          performance
            .getEntriesByType("resource")
            .reduce((s, e) => s + e.transferSize, 0) / 1024,
        ),
      })),
    );
    assert.equal(await q("h1").count(), 1);
    await click("header .btn");
    await click("dialog [type=submit]");
    await shown("dialog [role=alert]");
    await fill("dialog");
    if (!hook) {
      await shown("dialog [role=alert]");
      assert.match(
        await q("dialog [role=alert]").textContent(),
        /не подключён/,
      );
      assert.equal(await q(".success").count(), 0);
      await page.close();
      return;
    }
    await shown("dialog .success");
    assert.equal(leads[0].type, "measure");
    await page.keyboard.press("Escape");
    for (const s of [
      ".hero .plus",
      ".hint",
      ".gallery .arrows button:last-child",
    ])
      await click(s);
    await click(".gallery .expand");
    await shown(".gallery.full");
    await click(".gallery .expand");
    await page.keyboard.press("ArrowRight");
    await click(".close");
    for (let i = 0; i < 3; i++) await click(".hero .arrows button:last-child");
    await click(".hero .down");
    for (let i = 0; i < 5; i++) {
      await q(".tile").nth(i).click();
      await click(".samples button");
      await click(".gallery .arrows button:last-child");
      await click(".gallery .btn");
      await shown("dialog form");
      await click(".close");
    }
    await click("header nav button:nth-child(2)");
    await click("dialog .types button:last-child");
    await click(".close");
    await click(".hero .actions a");
    const next = () => click(".quiz .btn");
    await next();
    await shown(".quiz [role=alert]");
    await click(".quiz .options button");
    await next();
    await click(".quiz .options button:nth-child(2)");
    await next();
    await next();
    await shown(".quiz [role=alert]");
    await q(".dims input").nth(0).fill("300");
    await q(".dims input").nth(1).fill("260");
    await next();
    await click(".quiz .back");
    assert.equal(await q(".dims input").first().inputValue(), "300");
    await next();
    for (let i = 0; i < 3; i++) {
      await click(".quiz .options button");
      await next();
    }
    await fill(".quiz");
    await shown(".quiz .success");
    assert.equal(leads[1].answers["Размеры"], "300 × 260 см");
    assert.equal(leads[1].answers["Планировка"], "Угловая");
    for (let i = 1; i < 6; i++) {
      await q(".filters button").nth(i).click();
      assert.ok((await q(".works button").count()) >= 1);
    }
    await q(".filters select").selectOption("Джапанди");
    assert.equal(await q(".works button").count(), 0);
    await click("#portfolio .textlink");
    assert.equal(await q(".works button").count(), 6);
    for (let i = 0; i < 6; i++) {
      await q(".swatches button").nth(i).click();
      await click(".material-visual");
      await click(".material-visual");
      await q(".stage-tabs button").nth(i).click();
    }
    for (const item of await q(".accordion button").all()) {
      await item.click();
      await item.click();
    }
    await click(".reviews .arrows button:last-child");
    await click(".reviews .arrows button");
    reject = true;
    await click("footer .textlink");
    await fill("dialog");
    await shown("dialog [role=alert]");
    assert.equal(leads.length, 2);
    reject = false;
    await click("dialog [type=submit]");
    await shown("dialog .success");
    await click(".close");
    assert.equal(leads[2].type, "consult");
    for (const size of [
      320, 360, 390, 430, 555, 560, 760, 768, 820, 1001, 1024, 1280, 1920,
    ]) {
      await page.setViewportSize({ width: size, height: 850 });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        size,
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForTimeout(800);
    console.log(
      "Mobile rendering",
      await page.evaluate(() => ({
        ...window.metrics,
        KB: Math.round(
          performance
            .getEntriesByType("resource")
            .reduce((s, e) => s + e.transferSize, 0) / 1024,
        ),
      })),
    );
    await page.evaluate(() =>
      document.querySelector(".quick").addEventListener("click", (e) => {
        if (e.target.closest('a[href^="tel:"],a[href^="https:"]'))
          e.preventDefault();
      }),
    );
    await click(".quick a:first-child");
    await click(".quick a:nth-child(2)");
    assert.deepEqual(
      await page.evaluate(() => window.dataLayer.map((e) => e.event)),
      ["phone_click", "whatsapp_click"],
    );
    await click(".mobile-menu button");
    await click("header nav button:first-child");
    await click(".close");
    await click(".quick button");
    await shown("dialog form");
    await page.keyboard.press("Escape");
    await click(".quick a:nth-child(3)");
    await click(".quiz .options button:nth-child(2)");
    await next();
    await click(".quiz .options button:nth-child(3)");
    await next();
    await click(".dims [type=checkbox]");
    await next();
    for (let i = 0; i < 3; i++) {
      await click(".quiz .options button:last-child");
      await next();
    }
    await fill(".quiz");
    await shown(".quiz .success");
    assert.equal(leads[3].answers["Размеры"], "Нужен замер");
    assert.equal(
      await page.evaluate(
        () => window.dataLayer.filter((e) => e.event === "lead_submit").length,
      ),
      1,
    );
    assert.equal((await q('[href^="tel:"]').count()) >= 2, true);
    assert.equal((await q('[href^="https://wa.me"]').count()) >= 2, true);
    for (const path of ["/robots.txt", "/sitemap.xml", "/privacy"])
      assert.equal((await fetch(origin + path)).status, 200);
    assert.equal(
      (
        await fetch(origin + "/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        })
      ).status,
      400,
    );
    assert.deepEqual(errors, []);
    await page.close();
  } finally {
    server.kill();
    await new Promise((r) => server.once("exit", r));
  }
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  receiver.listen(3176, "127.0.0.1");
  await run(false);
  await run(true);
  console.log("All checks passed");
} finally {
  receiver.close();
  await browser.close();
}
