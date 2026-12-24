/* global window, document, localStorage, innerWidth, console */
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { preview } from "vite";
import path from "node:path";
import { letters, base, progressKey } from "../src/features/alphabet/catalog.ts";
import { recordings } from "../src/features/ipa/content/recordings.ts";

const server = await preview({ root: path.resolve(import.meta.dirname, ".."),
  preview: { host: "127.0.0.1", port: 5197, strictPort: true } });
const origin = "http://127.0.0.1:5197";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 820 } });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (/worker-|\.wasm|huggingface/.test(r.url())) errors.push(r.url()); });
  await page.addInitScript(() => {
    window.played = [];
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor() {
        super();
        this.addEventListener("playing", () => {
          if (window.active && window.active !== this && !window.active.paused) window.overlap = true;
          window.active = this;
          window.played.push(this.src);
          window.lastPlayed = this.src;
        });
      }
    };
    window.speechSynthesis.getVoices = () => [{ lang: "en-US", localService: true }];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    window.speechSynthesis.speak = item => { window.lastSpoken = item.text; item.onstart(); };
    window.speechSynthesis.cancel = () => { window.lastSpoken = ""; };
  });
  const button = name => page.getByRole("button", { name, exact: true });
  await page.goto(origin + "/hoc");
  await page.getByTestId("learning-home").waitFor();
  await page.evaluate(() => localStorage.setItem("covy.ipa.en-US.v1", JSON.stringify({ last: "cat", history: [] })));
  await page.getByText("Xem bảng chữ").click();
  async function hearRecording(name) {
    await page.evaluate(() => { window.lastPlayed = ""; window.lastSpoken = ""; });
    await button(name).click();
    await page.waitForFunction(() => window.lastPlayed || window.lastSpoken);
    const { played, spoken } = await page.evaluate(() => ({ played: window.lastPlayed, spoken: window.lastSpoken }));
    assert.equal(spoken, "", "A local recording should play without TTS");
    return played;
  }
  await page.locator("#tile-a").waitFor();
  for (const [width, columns] of [[1440, 9], [768, 7], [600, 6], [390, 4], [360, 4]]) {
    await page.setViewportSize({ width, height: 820 });
    const tiles = await page.locator('[id^="tile-"]').evaluateAll(nodes => nodes.map(el => el.offsetTop));
    assert.equal(tiles.length, 26);
    assert.equal(tiles.filter(y => y === tiles[0]).length, columns);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await button("Nghe toàn bộ A–Z").click();
  await button("Dừng · 2/26").waitFor();
  await button("Nghe tên chữ D").click();
  await page.waitForTimeout(1600);
  assert.equal(await page.evaluate(() => window.played.at(-1)), origin + "/alphabet/names/d.ogg");
  await page.evaluate(() => { window.played = []; });
  await button("Nghe toàn bộ A–Z").click();
  await button("Dừng · 26/26").waitFor({ timeout: 75000 });
  await button("Nghe toàn bộ A–Z").waitFor();
  assert.deepEqual(await page.evaluate(() => window.played), letters.map(l => origin + l.audio));
  assert.ok(await page.evaluate(k => !window.overlap && !localStorage.getItem(k), progressKey));
  assert.equal(await hearRecording("Nghe tên chữ A"), origin + "/alphabet/names/a.ogg");
  await button("Nghe toàn bộ A–Z").click();
  await button("Dừng · 1/26").waitFor();
  await page.getByRole("link", { name: "Học chữ A", exact: true }).click();
  await page.waitForTimeout(1600);
  assert.ok(await page.evaluate(() => window.active.paused && !window.active.getAttribute("src")));
  for (const l of letters) {
    await page.waitForURL(origin + base + "/" + l.lower);
    await page.getByRole("heading", { name: l.word, exact: true }).waitFor();
    assert.ok(await page.locator("main img").evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await hearRecording("Nghe tên chữ " + l.upper), origin + "/alphabet/names/" + l.lower + ".ogg");
    if (recordings.has(l.word)) {
      assert.equal(await hearRecording("Nghe từ " + l.word), origin + "/ipa/En-us-" + l.word + ".ogg");
    } else {
      await button("Nghe từ " + l.word).click();
      assert.equal(await page.evaluate(() => window.lastSpoken), l.word);
    }
    if (l.upper === "F") {
      await page.route("**/alphabet/names/f.ogg", route => route.abort());
      await button("Nghe tên chữ F").click();
      await page.waitForFunction(() => window.lastSpoken === "eff");
      await page.unroute("**/alphabet/names/f.ogg");
    }
    if (l.index === 0) {
      await button("Nghe và nhắc lại").click();
      await page.waitForFunction(() => window.lastSpoken === "apple");
      await button("Dừng").click();
      await button("a").click();
      await page.getByRole("status").getByText(/Đúng rồi/).waitFor();
    }
    await button("Hoàn thành").click();
    await page.getByText(l.index === 25 ? "Xem bảng chữ cái" : "Bài sau →").click();
  }
  await page.reload();
  await page.getByText(/Đã học 26\/26/).filter({ visible: true }).waitFor();
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).done.length, progressKey), 26);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("covy.ipa.en-US.v1")).last), "cat");
  await page.getByText("Chơi cùng chữ").click();
  for (const [i, game] of ["Nghe và chọn chữ","Ghép chữ hoa và chữ thường","Tìm từ bắt đầu bằng chữ"].entries()) {
    await button(game).click();
    let target;
    if (!i) {
      const src = await hearRecording("Nghe tên chữ");
      target = letters.find(l => origin + l.audio === src).upper;
    } else target = await page.locator("main p").first().innerText();
    const expected = i === 2 ? letters.find(l => l.upper === target).word : i === 1 ? target.toLowerCase() : target;
    const choices = page.locator("main button").filter({hasText: /^[a-z-]+$/i});
    assert.equal(await choices.count(), 3);
    const wrong = (await choices.allTextContents()).find(x => x !== expected);
    await button(wrong).click();
    await page.getByText(/thử lại nhé/).waitFor();
    await button(expected).click();
    await button("Câu tiếp").click();
    await button("Đổi trò chơi").click();
  }
  await button("Học tập").click();
  await page.getByRole("menuitem", { name: "Bảng chữ cái A–Z" }).click();
  await page.getByRole("link", { name: "← Góc tự học" }).click();
  await page.getByRole("link", { name: /Học tiếp Luyện/ }).click();
  await page.waitForURL("**/hoc/ipa/sound/cat");
  await page.goto(origin + base + "/unknown");
  await page.getByText("Không tìm thấy chữ cái").waitFor();
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex,follow");
  assert.deepEqual(errors, []);
  console.log("Alphabet browser checks passed");
} finally {
  await browser.close();
  await server.close();
}
