/* global process, document, window, console, performance */
import { recordings } from "../src/features/ipa/content/recordings.ts";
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
    window.players = [];
    const Native = window.Audio;
    window.Audio = class extends Native {
      constructor() {
        super();
        window.players.push(this);
      }
    };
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
    if (!["GET", "HEAD", "OPTIONS"].includes(r.method()) || r.postData())
      errors.push("unexpected data transfer");
  });

  page.setDefaultTimeout(10000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(origin + "/hoc");
  const levels = await page.evaluate(
    async (words) => {
      const ctx = new window.OfflineAudioContext(1, 1, 16000);
      const result = [];
      for (const word of words) {
        const a = await ctx.decodeAudioData(
          await (
            await window.fetch("/ipa/En-us-" + word + ".ogg")
          ).arrayBuffer(),
        );
        const samples = a.getChannelData(0);
        const peak = samples.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
        const voiced = samples.filter((x) => Math.abs(x) > 0.01).length;
        if (a.duration < 0.2 || a.duration > 3 || peak < 0.03 || voiced < 250)
          result.push([word, a.duration, peak, voiced]);
      }
      return result;
    },
    [...recordings],
  );
  assert.deepEqual(levels, []);
  for (const width of [360, 375, 390, 393, 400, 412, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of [
      "",
      "/chart",
      "/sound/sheep",
      "/practice",
      "/games",

      "/progress",
    ]) {
      await page.goto(origin + "/hoc/ipa" + section);
      await page.locator(".lab h1").waitFor();
      if (section === "/games") await button("Ghép âm với từ · 5 câu").click();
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
        [360, 1440].includes(width)
      )
        await page.screenshot({
          animations: "disabled",
          path: path.resolve(
            root,
            "../.artifacts/ipa-chart/review/" +
              width +
              (section.replaceAll("/", "-") || "-home") +
              ".png",
          ),
        });
    }
  }
  await page.goto(origin + "/hoc/ipa/sound/cat");
  await page.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ body: "", contentType: "text/html" }),
  );
  assert.equal(await page.locator(".ipa-player").count(), 0);
  await page.getByRole("button", { name: /Xem video/ }).click();
  assert.match(
    await page.locator(".ipa-player").getAttribute("src"),
    /embed\/mynucZiy-Ug/,
  );
  await button("Đóng video").click();
  await page.locator(".ipa-player").waitFor({ state: "detached" });
  const positions = () => page.evaluate(() => [".word-art", ".pace", ".lesson-actions"].map(
    selector => document.querySelector(selector).getBoundingClientRect().top + window.scrollY,
  ));
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    const before = await positions();
    assert.deepEqual(await page.locator(".speed-picker option").allTextContents(), ["Chậm", "Bình thường", "Nhanh"]);
    assert.deepEqual(await page.locator(".word-choices button").allTextContents(), ["cat", "bag", "apple"]);
    assert.ok(await page.locator(".listen-page").evaluate(el => el.scrollWidth <= el.clientWidth));
    await button("Nghe cat").hover();
    await page.waitForTimeout(220);
    assert.equal(await button("Nghe cat").evaluate(el => window.getComputedStyle(el).backgroundColor), "rgb(148, 71, 106)");
    await button("Câu").click();
    await button("Ví dụ sau").click();
    await button("Mẹo của cô Vy").click();
    assert.deepEqual(await positions(), before);
    await button("Phân biệt").click();
    assert.deepEqual(await positions(), before);
    await button("Từ").click();
    await button("Khẩu hình").click();
  }
  await page.evaluate(() => {
    window.spoken = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    window.speechSynthesis.getVoices = () => [{ lang: "en-US", localService: true }];
    window.speechSynthesis.speak = item => {
      window.spoken.push(item.text);
      item.onstart();
      window.setTimeout(() => item.onend?.(), 100);
    };
  });
  await button("Nghe apple").click();
  assert.equal(await page.locator(".word-choices [aria-current]").innerText(), "apple");
  assert.equal(await page.locator(".phonetic-card").innerText(), "apple");
  assert.deepEqual(await page.evaluate(() => window.spoken.splice(0)), ["apple"]);
  await button("Nghe các ví dụ").click();
  await page.waitForFunction(() => window.spoken.length === 2);
  assert.deepEqual(await page.evaluate(() => window.spoken), ["bag", "apple"]);
  await button("Nghe các ví dụ").waitFor();
  assert.equal(await page.locator(".phonetic-card").innerText(), "apple");
  await button("Hoàn thành bài").click();
  await page.locator(".lab nav a").first().click();
  await page.getByRole("link", { name: /Học tiếp/ }).click();
  await page.waitForURL("**/sound/cat");
  for (const rate of [1, 0.75, 1.25]) {
    await button("Từ").click();
    await page.getByLabel("Tốc độ nghe").selectOption(String(rate));
    await button("Nghe cat").click();
    assert.equal(
      await page.evaluate(() => window.players.at(-1).playbackRate),
      rate,
    );
    await button("Phân biệt").click();
    await button("cat").click();
    assert.ok(
      await page.evaluate(() =>
        window.players.slice(0, -1).every((a) => a.paused),
      ),
    );
  }
  await page.getByRole("link", { name: /Bài sau/ }).click();
  await page.waitForURL("**/sound/hot");
  await button("Phân biệt").click();
  await button("hot").waitFor();
  assert.equal(
    await page.getByLabel("Tốc độ nghe").inputValue(),
    "1.25",
  );
  assert.ok(await page.evaluate(() => window.players.every((a) => a.paused)));
  await page.goto(origin + "/hoc/ipa/games");
  await button("Nghe và chọn hình · 5 câu").click();
  await button("Nghe câu đố").click();
  await page.locator(".option:enabled").first().waitFor();
  await button("Chọn trò khác").click();
  await button("Đôi tai tinh · 5 câu").click();
  for (let i = 0; i < 5; i++) {
    await button("Nghe câu đố").click();
    const word = await page.evaluate(
      () => window.players.at(-1).src.split("En-us-")[1].split(".")[0],
    );
    await button(word).click();
    await button(i === 4 ? "Xem kết quả" : "Câu tiếp").click();
  }
  await page.getByText("5/5 câu", { exact: false }).waitFor();
  await page.goto(origin + "/hoc/ipa/progress");
  await page.getByText(/Đôi tai tinh · 5/).waitFor();
  const stages = page.locator(".stages a");
  await stages.first().waitFor();
  assert.equal(await stages.count(), 8);
  const totals = await stages.locator("small").allTextContents();
  assert.equal(totals.reduce((sum, label) => sum + Number(label.split("/")[1]), 0), 41);
  await stages.first().click();
  await page.waitForURL("**/sound/sheep");
  await page.goto(origin + "/hoc/ipa/chart");
  await button("Phụ âm · 24").click();
  assert.equal(await page.locator(".phoneme").count(), 24);
  await button("Nguyên âm · 17").click();
  assert.equal(await page.locator(".phoneme").count(), 17);
  await page.goto(origin + "/hoc/ipa/sound/unknown");
  await page.getByText(/Không tìm thấy âm/).waitFor();
  for (const path of ["/hoc/ipa", "/hoc/lop-1/old/quiz"]) {
    await page.goto(origin + path);
    await page.getByTestId("ipa-home").waitFor();
    assert.equal(await page.locator(".tiles a").count(), 4);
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
  await button("Nghe mẫu").click();
  await button("Bắt đầu thu").click();
  assert.ok(await page.evaluate(() => window.players.every((a) => a.paused)));
  await page.locator(".live").waitFor();
  await page.waitForTimeout(2200);
  await page.locator(".live").click();
  await button("Nghe lại bản thu").waitFor();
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
    await page.locator("summary").click();
    await page.getByRole("button", { name: /^\/æ\// }).click();
    await page.waitForFunction(() => window.players.at(-1).paused);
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
  await page.evaluate(() => {
    window.navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new Error("denied"));
  });
  await button("Thu lại").click();
  await page.getByText(/Không mở được micro/).waitFor();
  assert.equal(await button("Nghe lại bản thu").count(), 0);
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
  await page.reload();
  await button("Bắt đầu thu").click();
  await page.locator(".live").waitFor();
  await button("Câu").click();
  await page.waitForFunction(() => !window.testStream.active);
  await page.evaluate(() => {
    const get = window.navigator.mediaDevices.getUserMedia;
    window.navigator.mediaDevices.getUserMedia = async (options) => {
      await new Promise((resolve) => {
        window.allowMic = resolve;
      });
      return get(options);
    };
  });
  await button("Bắt đầu thu").click();
  await page.waitForFunction(() => !!window.allowMic);
  await button("Từ").click();
  await page.evaluate(() => {
    window.testStream = null;
    window.allowMic();
  });
  await page.waitForFunction(
    () => window.testStream && !window.testStream.active,
  );
  assert.deepEqual(errors, []);
  console.log("IPA browser checks passed");
} finally {
  await browser.close();
  await server.close();
}
