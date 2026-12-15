/* global process, document, window, console, performance */
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { preview } from "vite";
import assert from "node:assert/strict";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const server = await preview({
  root,
  preview: { host: "127.0.0.1", port: 5198, strictPort: true },
});
const origin = "http://127.0.0.1:5198";
const clip = process.env.IPA_TEST_WAV;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    ...(clip
      ? ["--use-file-for-fake-audio-capture=" + path.resolve(clip)]
      : []),
  ],
});
try {
  const page = await browser.newPage();
  const config = readFileSync(
    path.resolve(root, "../deploy/nginx.conf"),
    "utf8",
  );
  const policies = [
    ...config.matchAll(/add_header Content-Security-Policy "([^"]+)"/g),
  ].map((m) => m[1]);
  const workerPolicy = policies.find((p) => p.includes("wasm-unsafe-eval"));
  assert.ok(workerPolicy);
  const permission = config.match(/add_header Permissions-Policy "([^"]+)"/)[1];
  await page.route(origin + "/**", async (route) => {
    const request = route.request();
    const worker = request.url().includes("/assets/worker-");
    if (!worker && request.resourceType() !== "document")
      return route.continue();
    const response = await route.fetch();
    return route.fulfill({
      response,
      headers: {
        ...response.headers(),
        "content-security-policy": worker ? workerPolicy : policies[0],
        "permissions-policy": permission,
      },
    });
  });
  await page.addInitScript(() => {
    const devices = window.navigator.mediaDevices;
    const get = devices.getUserMedia.bind(devices);
    devices.getUserMedia = async (options) => {
      const stream = await get(options);
      window.testStream = stream;
      return stream;
    };
  });
  const errors = [],
    requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (/\.wasm|worker-|huggingface/.test(r.url()))
      requests.push(r.url().split("?")[0]);
    if (r.method() === "POST") errors.push("unexpected POST");
  });

  page.setDefaultTimeout(10000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  for (const width of [360, 390, 430, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of [
      "",
      "/chart",
      "/sound/cat",
      "/practice",

      "/progress",
    ]) {
      await page.goto(origin + (section ? "/hoc/ipa" + section : "/hoc"));
      await page.locator(".lab h1").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= window.innerWidth &&
            document.querySelector(".lab").scrollWidth <=
              document.querySelector(".lab").clientWidth,
        ),
        width + section,
      );
      if (
        process.env.SCREENSHOT_MODE === "review" &&
        [360, 1440].includes(width) &&
        ["", "/sound/cat", "/practice"].includes(section)
      )
        await page.screenshot({
          animations: "disabled",
          path: path.resolve(
            root,
            "../.artifacts/simplify/review/" +
              width +
              (section.replaceAll("/", "-") || "-home") +
              ".png",
          ),
        });
    }
  }
  await page.goto(origin + "/hoc/ipa/sound/unknown");
  await page.getByText(/Không tìm thấy âm/).waitFor();
  for (const path of ["/hoc/ipa", "/hoc/ipa/games", "/hoc/lop-1/old/quiz"]) {
    await page.goto(origin + path);
    await page.getByTestId("ipa-home").waitFor();
    assert.equal(await page.locator(".tiles a").count(), 3);
  }
  await page.evaluate(() =>
    window.localStorage.setItem(
      "covy.ipa.en-US.v1",
      JSON.stringify({
        history: [
          {
            word: "cat",
            mode: "Nói · Từ",
            total: 90,
            score: 50,
            at: Date.now(),
          },
          { word: "cat", mode: "Nghe", score: 100, at: Date.now() },
        ],
      }),
    ),
  );
  await page.goto(origin + "/hoc/ipa/review");
  await page.waitForURL(origin + "/hoc/ipa/progress");
  await page.getByText(/50\/100/).waitFor();
  await page.getByRole("link", { name: "Luyện nói", exact: true }).click();
  await page.waitForURL(origin + "/hoc/ipa/practice?word=cat");
  await page.goto(origin + "/hoc/ipa/progress");
  await page.locator("details").waitFor();
  page.once("dialog", (d) => d.accept());
  await button("Xóa tiến độ").click();
  await page.getByText(/chưa có điểm/).waitFor();
  await page.goto(origin + "/hoc/ipa/practice?word=cat");
  await button("Bắt đầu thu").click();
  await page.locator(".live").waitFor();
  await page.waitForTimeout(2200);
  await page.locator(".live").click();
  await page.locator("audio").waitFor();
  assert.equal(await page.evaluate(() => window.testStream.active), false);
  assert.deepEqual(requests, []);
  if (clip) {
    await page.evaluate(() => {
      window.ticks = 0;
      window.clock = window.setInterval(() => window.ticks++, 50);
    });
    const now = performance.now();
    await button("Chấm bằng AI").click();
    await page
      .locator(".ring, [role=status]:not(:empty)")
      .first()
      .waitFor({ timeout: 160000 });
    console.log(
      "AI ms",
      Math.round(performance.now() - now),
      await page
        .locator(".ring, [role=status]:not(:empty)")
        .first()
        .innerText(),
      requests.map((x) => x.slice(0, 70)),
    );
    assert.equal(await page.locator(".ring").count(), 1);
    const ticks = await page.evaluate(() => {
      window.clearInterval(window.clock);
      return window.ticks;
    });
    console.log("UI timer ticks (50ms)", ticks);
    assert.ok(ticks > 0);
    await page.getByRole("button", { name: /^\/æ\// }).click();
    await page.locator("audio").evaluate((a) => a.pause());
    assert.equal(
      await page.evaluate(
        async () =>
          (await (await window.caches.open("pronunciada-1")).keys()).filter(
            (r) => r.url.includes("72972cb"),
          ).length,
      ),
      2,
    );
    await page.route("https://huggingface.co/**", (route) => route.abort());
    await page.reload();
    await button("Bắt đầu thu").click();
    await page.locator(".live").waitFor();
    await page.waitForTimeout(2200);
    await page.locator(".live").click();
    const warm = performance.now();
    await button("Chấm bằng AI").click();
    await page.locator(".ring").waitFor({ timeout: 30000 });
    console.log("Cached model ms", Math.round(performance.now() - warm));
    await page.getByText(/Lượt trước/).waitFor();
  }
  await page.locator(".lab nav a").first().click();
  await page.getByTestId("ipa-home").waitFor();
  assert.equal(page.workers().length, 0);
  await page.getByTestId("header-contact").click();
  await page.locator("#contact").waitFor();
  await page.waitForFunction(() => {
    const rect = document.getElementById("contact")?.getBoundingClientRect();
    return rect && rect.top < window.innerHeight && rect.bottom > 0;
  });
  await page.goto(origin + "/hoc/ipa/practice");
  await page.evaluate(() => {
    window.navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new Error("denied"));
  });
  await button("Bắt đầu thu").click();
  await page.getByText(/Không mở được micro/).waitFor();
  assert.deepEqual(errors, []);
  console.log("IPA browser checks passed");
} finally {
  await browser.close();
  await server.close();
}
