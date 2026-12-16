/* global window, document, localStorage, innerWidth, console */
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { preview } from "vite";
import path from "node:path";
import { letters, base, progressKey } from "../src/features/alphabet/catalog.ts";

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
  await button("Nghe tên chữ A").click();
  assert.match(await page.evaluate(() => window.lastSpoken), /letter A/);
  await page.getByRole("link", { name: "Học chữ A", exact: true }).click();
  for (const l of letters) {
    await page.waitForURL(origin + base + "/" + l.lower);
    await page.getByRole("heading", { name: l.word, exact: true }).waitFor();
    assert.ok(await page.locator("main img").evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await button("Nghe tên chữ " + l.upper).click();
    assert.equal(await page.evaluate(() => window.lastSpoken), "The letter " + l.upper + ".");
    if (l.index === 0) {
      await button("Nghe từ apple").click();
      assert.equal(await page.evaluate(() => window.lastSpoken), "apple");
      await button("Thử ghép chữ thường").click();
      await button("a").click();
      await page.getByRole("status").getByText(/Đúng rồi/).waitFor();
    }
    await button("Hoàn thành").click();
    await page.getByText(l.index === 25 ? "Xem bảng chữ cái" : "Bài sau →").click();
  }
  await page.reload();
  await page.getByText(/Đã học 26\/26/).waitFor();
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).done.length, progressKey), 26);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("covy.ipa.en-US.v1")).last), "cat");
  await page.getByText("Chơi cùng chữ").click();
  for (const [i, game] of ["Nghe và chọn chữ","Ghép chữ hoa và chữ thường","Tìm từ bắt đầu bằng chữ"].entries()) {
    await button(game).click();
    let target;
    if (!i) {
      await page.getByRole("button", {name:/Nghe tên chữ/}).click();
      target = (await page.evaluate(() => window.lastSpoken)).at(-2);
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
  await page.getByText("Tự học", { exact: true }).click();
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
