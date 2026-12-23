/* global process, fetch, setTimeout, console, URL, document, window, Image, getComputedStyle */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { createArtifactPolicy, finalizePlaywrightArtifacts, installPlaywrightArtifactPolicy } from "./artifacts.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const artifactPolicy = createArtifactPolicy(root, "public-homepage", process.env.HOMEPAGE_SCREENSHOT_DIR ? { output: process.env.HOMEPAGE_SCREENSHOT_DIR, defaultMode: "review" } : {});
let artifactRunPassed = false;
const clientRoot = path.join(root, "client");
const port = 5178;
const origin = `http://127.0.0.1:${port}`;
const screenshotDir = artifactPolicy.runDir;
const screenshotWidths = new Set([360, 390, 768, 1440]);
const expectedTitle = "Lớp tiếng Anh cô Vy tại Huế | Tiếng Anh lớp 1–9";
const expectedDescription = "Lớp tiếng Anh cô Vy tại Huế dành cho học sinh lớp 1–9, từ tiểu học đến THCS. Có lớp 1–1, lớp nhóm, luyện thi và nhận dạy tại nhà học sinh.";
const expectedAddress = "101 Kiệt 245 Bùi Thị Xuân, Phường Thủy Xuân, TP. Huế";
const googleMapsPlaceUrl = "https://www.google.com/maps/place/L%E1%BB%9Bp+ti%E1%BA%BFng+Anh+c%C3%B4+Vy/@16.4485604,107.5651109,693m/data=!3m1!1e3!4m14!1m7!3m6!1s0x3141a6afd96e3cb5:0xe354465f8ab597f0!2zMTAxIEtp4buHdCAyNDUgQsO5aSBUaOG7iyBYdcOibiwgVGjhu6d5IFh1w6JuLCBIdeG6vywgVmnhu4d0IE5hbQ!3b1!8m2!3d16.4484853!4d107.5649369!3m5!1s0x236f2c65f8d9d355:0x4759212f0d82a749!8m2!3d16.4484035!4d107.5651237!16s%2Fg%2F11zh28qgsd?entry=ttu&g_ep=EgoyMDI2MDcyMi4wIKXMDSoASAFQAw%3D%3D";
const googleMapsDirectionsUrl = "https://www.google.com/maps/dir/?api=1&destination=16.4484035%2C107.5651237";
const expectedTrustItems = [
  "5 năm đồng hành cùng học sinh",
  "VSTEP 8.5/10 · C1",
  "TESOL quốc tế 120h",
  "Học 1–1 hoặc nhóm nhỏ",
];
const expectedTestimonials = [
  {
    guardianLabel: "Mẹ bé M.",
    studentLevel: "Học sinh lớp 2",
    quote: "Trước đây bé khá ngại học tiếng Anh, nhất là phần đọc và nhớ từ. Học với cô một thời gian, bé chủ động xem lại bài hơn, về nhà còn tự đọc lại những từ đã học.",
  },
  {
    guardianLabel: "Mẹ bé N.",
    studentLevel: "Học sinh lớp 6",
    quote: "Con bị hổng ngữ pháp nên lúc làm bài thường khá rối và dễ nản. Sau một thời gian được hướng dẫn lại từng phần, con hiểu bài hơn và làm bài cũng chắc hơn trước.",
  },
  {
    guardianLabel: "Phụ huynh bé H.",
    studentLevel: "Học sinh lớp 9",
    quote: "Giai đoạn ôn thi gia đình khá lo vì con chưa biết nên tập trung vào phần nào. Nhờ được sửa kỹ từng lỗi và hướng dẫn cách làm bài, con bình tĩnh và tự tin hơn nhiều.",
  },
];
let child;
let mapsChild;
let noMapsChild;
let browser;

if (artifactPolicy.mode === "review") artifactPolicy.ensure();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitUrl(url, timeout = 30_000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return; } catch { /* retry */ }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

try {
  child = spawn(process.execPath, [path.join(root, "node_modules/vite/bin/vite.js"), "preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
    cwd: clientRoot,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => process.stdout.write(chunk));
  child.stderr.on("data", (chunk) => process.stderr.write(chunk));
  await waitUrl(origin);

  const sourceResponse = await fetch(`${origin}/`);
  const sourceHtml = await sourceResponse.text();
  for (const sourceCopy of [
    "<h1",
    "Cô Vy dạy tiếng Anh tại Huế",
    "Đồng hành cùng học sinh lớp 1–9 từ nền tảng đến luyện thi, theo hình thức 1–1 hoặc lớp nhóm.",
    "Dành cho học sinh tiểu học lớp 1–5. Phát âm, từ vựng, mẫu câu và giao tiếp cơ bản.",
    expectedAddress,
    "Cơ sở duy nhất",
    "Có nhận dạy tại nhà học sinh trong khu vực Huế.",
    "Góc tự học",
    "Bảng chữ cái A–Z và IPA",
    "Tủ sách",
    "Sách Tiếng Anh lớp 1–9",
    ...expectedTrustItems,
    "Mẹ bé M.",
    "Mẹ bé N.",
    "Phụ huynh bé H.",
    "Những thay đổi phụ huynh nhận thấy",
    "application/ld+json",
    "LocalBusiness",
  ]) assert(sourceHtml.includes(sourceCopy), `Prerendered HTML is missing: ${sourceCopy}`);
  assert(!/mầm non/i.test(sourceHtml), "Homepage marketing still claims preschool teaching");
  assert((sourceHtml.match(/<h1\b/g) ?? []).length === 1, "Prerendered Homepage must contain exactly one H1");
  assert(sourceHtml.includes("Cô Vy đồng hành cùng học sinh theo năng lực, tập trung xây nền tảng chắc, củng cố phần còn yếu và giúp các em tự tin hơn khi sử dụng tiếng Anh."), "Condensed teacher introduction is missing");
  for (const testimonial of expectedTestimonials) {
    for (const copy of Object.values(testimonial)) assert(sourceHtml.includes(copy), `Prerendered testimonial copy is missing: ${copy}`);
  }
  assert(!sourceHtml.includes("Xin chào, cô là Uyên Vy."), "Old teacher greeting remains");
  for (const retiredLearningCopy of ["GÓC HỌC MIỄN PHÍ", "Học tiếng Anh cùng cô Vy", "Bắt đầu học"]) {
    assert(!sourceHtml.includes(retiredLearningCopy), `Retired learning copy remains: ${retiredLearningCopy}`);
  }
  for (const forbiddenSource of ['href="tel:', '"telephone"', 'name="keywords"', "Điện thoại và Zalo", "0971 697 759", "Lê Bá Thân", "hai khu vực ở Huế", "101/245 Bùi Thị Xuân", "GIẢI ĐÁP NHANH", "Câu hỏi thường gặp", "Vuốt để xem thêm", "Cơ sở 2", "1000+", "200+", "90% tiến bộ", "/kiem-tra-trinh-do"]) {
    assert(!sourceHtml.includes(forbiddenSource), `Prerendered HTML contains forbidden content: ${forbiddenSource}`);
  }
  const notFoundSource = await (await fetch(`${origin}/404.html`)).text();
  assert(notFoundSource.includes("Ôi, trang này đi lạc rồi!"), "Static 404 content is missing");
  assert(notFoundSource.includes('name="robots" content="noindex,follow"'), "Static 404 must be noindex,follow");
  assert(!notFoundSource.includes("public-home-structured-data"), "Static 404 must not contain Homepage structured data");

  const adminResponse = await fetch(`${origin}/admin/login`);
  assert(adminResponse.headers.get("x-robots-tag") === "noindex, nofollow, noarchive", "Admin response is missing X-Robots-Tag");

  for (const asset of ["/logo-covy.svg", "/favicon.svg", "/favicon-48.png", "/favicon-96.png", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/logo-covy-512.png"]) {
    const response = await fetch(`${origin}${asset}`);
    assert(response.status === 200, `SEO asset does not return HTTP 200: ${asset}`);
  }
  for (const crawlable of ["/", "/robots.txt", "/sitemap.xml"]) {
    const response = await fetch(`${origin}${crawlable}`);
    assert(response.status === 200, `Public SEO URL does not return HTTP 200: ${crawlable}`);
  }

  const chrome = process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  if (!fs.existsSync(chrome)) throw new Error(`Chrome not found at ${chrome}`);
  browser = await chromium.launch({ headless: true, executablePath: chrome });
  installPlaywrightArtifactPolicy(browser, artifactPolicy);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.route("https://i.ytimg.com/**", (route) => route.fulfill({
    status: 200,
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="100%" height="100%" fill="#ded7f8"/></svg>',
  }));
  await page.goto(origin, { waitUntil: "networkidle" });

  await page.getByRole("heading", { level: 1, name: "Cô Vy dạy tiếng Anh tại Huế", exact: true }).waitFor();
  assert(await page.locator("h1").count() === 1, "Homepage must contain exactly one H1 after client render");
  for (const heading of [
    "Cô Uyên Vy",
    "Lớp học phù hợp với con",
    "Rõ ràng, vừa sức, đúng mục tiêu",
    "Học trực tiếp tại Huế",
    "Luyện nghe qua video tham khảo",
    "Trao đổi về lớp học",
  ]) await page.getByRole("heading", { level: 2, name: heading, exact: true }).waitFor();
  const textWrapStyles = await page.evaluate(() => ({
    heading: window.getComputedStyle(document.querySelector("#about-heading")).textWrap,
    paragraph: window.getComputedStyle(document.querySelector("#about-heading")?.parentElement?.querySelector("p")).textWrap,
  }));
  assert(textWrapStyles.heading === "balance", "Homepage headings must use balanced wrapping");
  assert(textWrapStyles.paragraph === "pretty", "Homepage paragraphs must use pretty wrapping");
  await page.getByText("Video tham khảo để luyện nghe và ghi nhớ từ vựng qua ngữ cảnh.", { exact: true }).waitFor();

  for (const program of [
    "Tiếng Anh nền tảng",
    "Tiếng Anh THCS",
    "Luyện thi theo mục tiêu",
  ]) await page.getByRole("heading", { level: 3, name: program, exact: true }).waitFor();
  assert(await page.locator('[data-testid="program-list"] article').count() === 3, "Homepage must contain exactly three program cards");

  const trustStrip = page.getByTestId("homepage-trust-strip");
  assert(await trustStrip.locator('[data-testid^="homepage-trust-item-"]').count() === 4, "Trust strip must contain exactly four items");
  for (const item of expectedTrustItems) await trustStrip.getByText(item, { exact: true }).waitFor();
  assert(!/(1000\+|200\+|90%)/.test(await trustStrip.innerText()), "Trust strip contains an unverified claim");

  const locationSection = page.getByTestId("homepage-location-section");
  const locationCard = page.getByTestId("homepage-location-card");
  assert(await locationSection.getByTestId("homepage-location-card").count() === 1, "Homepage must contain one main location card");
  await locationCard.getByText("Cơ sở duy nhất", { exact: true }).waitFor();
  await locationCard.getByRole("heading", { level: 3, name: "Lớp tiếng Anh cô Vy", exact: true }).waitFor();
  await locationCard.getByText(expectedAddress, { exact: true }).waitFor();
  await locationCard.getByText("Nhận dạy tại nhà học sinh", { exact: true }).waitFor();
  await locationCard.getByText("Có nhận dạy tại nhà học sinh trong khu vực Huế.", { exact: true }).waitFor();
  await locationCard.getByText("Phụ huynh vui lòng liên hệ trước để trao đổi lịch học và phạm vi di chuyển phù hợp.", { exact: true }).waitFor();
  assert(await locationSection.getByText("Cơ sở 2", { exact: false }).count() === 0, "A second location remains");
  const mapsAction = page.locator('[data-testid="google-maps-place-link"], [data-testid="google-maps-directions-link"]');
  await mapsAction.waitFor();
  const embedMode = await mapsAction.getAttribute("data-testid") === "google-maps-directions-link";
  await mapsAction.getByText(embedMode ? "Chỉ đường" : "Xem vị trí và chỉ đường", { exact: true }).waitFor();
  const expectedMapsUrl = embedMode ? googleMapsDirectionsUrl : googleMapsPlaceUrl;
  assert(await mapsAction.getAttribute("href") === expectedMapsUrl, `Unexpected Google Maps action link: ${await mapsAction.getAttribute("href")}`);
  assert(await mapsAction.getAttribute("target") === "_blank", "Google Maps action must open in a new tab");
  const mapsRel = await mapsAction.getAttribute("rel");
  assert(mapsRel?.includes("noopener") && mapsRel?.includes("noreferrer"), "Google Maps action is missing noopener noreferrer");
  assert(await page.getByTestId("homepage-map-panel").count() === (embedMode ? 1 : 0), "Map panel does not match the configured Maps mode");
  assert(await page.locator('iframe[src*="google.com/maps/embed"]').count() === (embedMode ? 1 : 0), "Maps iframe does not match the configured Maps mode");
  assert(await locationSection.getByText(expectedAddress, { exact: true }).count() === 1, "Location address must not be duplicated");
  assert(!/(rating|review|đánh giá|\d\s*sao)/i.test(await locationSection.innerText()), "Location section contains rating or review UI");
  assert(await page.getByText("GIẢI ĐÁP NHANH", { exact: true }).count() === 0, "FAQ eyebrow remains");
  assert(await page.getByText(/Câu hỏi thường gặp/i).count() === 0, "FAQ heading remains");
  const testimonialHeading = page.locator("#feedback h2").filter({ hasText: "Những thay đổi phụ huynh nhận thấy" });
  assert(await testimonialHeading.count() === 1, "Desktop testimonial heading is missing");
  assert(await testimonialHeading.isVisible(), "Testimonials need a visible heading on mobile");
  assert(await page.getByText("Vuốt để xem thêm", { exact: false }).count() === 0, "Testimonial swipe hint remains");
  const header = page.locator("header");
  await header.getByText("Lớp tiếng Anh cô Vy", { exact: true }).waitFor({ state: "attached" });
  assert(await header.getByText("Lớp tiếng Anh cô Vy", { exact: true }).isHidden(), "Mobile header brand text must be hidden");
  assert(await header.locator('img[src="/favicon.svg?v=book-rose-2"]').count() === 1, "Header must load the versioned book-and-rose mark instead of a cached favicon");
  const headerMarkResponse = await fetch(`${origin}/favicon.svg?v=book-rose-2`);
  assert(headerMarkResponse.ok, "Versioned header mark failed to load");
  assert((await headerMarkResponse.text()).includes("sách mở và hoa hồng"), "Header mark must contain the new book-and-rose artwork");
  assert(await header.locator('img[src="/logo-covy.svg"]').count() === 0, "Stacked wordmark must not appear in the Header");
  assert(await page.getByTestId("header-home").count() === 0, "Redundant Home button remains in the Header");
  assert(await header.getByRole("link", { name: "Liên hệ", exact: true }).isVisible(), "Mobile Contact link is missing");
  const ipaButton = header.getByRole("button", { name: "Học tập" });
  await ipaButton.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menu").waitFor();
  assert(JSON.stringify(await page.getByRole("menuitem").evaluateAll(nodes => nodes.map(n => n.getAttribute("href")))) ===
    JSON.stringify(["/hoc/alphabet", "/hoc/ipa", "/sach"]), "Wrong learning routes");
  await page.keyboard.press("Escape");
  await page.getByRole("menu").waitFor({ state: "hidden" });
  const assertIPAColors = async (state) => {
    const colors = await ipaButton.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return { background: style.backgroundColor, text: style.color };
    });
    assert(colors.background === (state === "hover" || state === "active" ? "rgb(148, 71, 106)" : "rgb(173, 89, 127)"), `Unexpected learning button background in ${state}: ${colors.background}`);
    assert(colors.text === "rgb(255, 255, 255)", `IPA text changes in ${state}`);
  };
  await assertIPAColors("default");
  await ipaButton.hover();
  await page.waitForTimeout(250);
  await assertIPAColors("hover");
  await page.mouse.down();
  await assertIPAColors("active");
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.getByTestId("header-contact").focus();
  await page.keyboard.press("Tab");
  assert(await ipaButton.evaluate((element) => element.matches(":focus-visible")), "IPA keyboard focus is missing");
  await page.waitForTimeout(250);
  await assertIPAColors("keyboard focus");
  const focusOutline = await ipaButton.evaluate((element) => window.getComputedStyle(element).outlineWidth);
  assert(Number.parseFloat(focusOutline) >= 3, "IPA keyboard focus outline must remain visible");
  assert(await page.getByTestId("header-logo").evaluate((image) => image.complete && image.naturalWidth > 0), "Header logo failed to load");
  for (const asset of ["/favicon.svg", "/logo-covy.svg"]) {
    const loaded = await page.evaluate(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return image.naturalWidth > 0;
    }, asset);
    assert(loaded, `Brand SVG failed to decode: ${asset}`);
  }
  await ipaButton.click();
  await page.getByRole("menuitem", { name: "Luyện phát âm IPA" }).click();
  await page.getByTestId("ipa-home").waitFor();
  await page.getByRole("menu").waitFor({ state: "hidden" });
  await page.getByTestId("header-logo-link").click();
  await page.getByTestId("homepage-hero-learning").click();
  await page.waitForURL(`${origin}/hoc`);
  await page.getByTestId("learning-home").waitFor();
  await page.reload({ waitUntil: "networkidle" });
  assert((await page.title()).includes("Góc tự học"), "Missing self-study metadata");
  await page.getByRole("link", { name: "Khám phá IPA" }).click();
  await page.getByTestId("ipa-home").waitFor();
  assert(await page.getByRole("button", { name: "Đăng xuất" }).count() === 0, "Guest IPA shows logout");
  assert((await page.title()).includes("Luyện phát âm"), "IPA metadata is missing");
  const ipaSource = await (await fetch(`${origin}/hoc/ipa/index.html`)).text();
  assert(ipaSource.includes('data-testid="ipa-home"'), "Built IPA entry is missing; direct production requests would fail");
  assert(!ipaSource.includes("public-home-structured-data"), "IPA retained Homepage JSON-LD");
  await page.getByRole("link", { name: "Trang chủ", exact: true }).click();
  await page.waitForURL(`${origin}/`);
  await page.getByTestId("homepage-hero-learning").waitFor();
  assert(await page.getByRole("heading", { level: 2, name: "Video học tiếng Anh tham khảo", exact: true }).count() === 0, "Old video heading remains");

  const hero = page.locator("section").filter({ has: page.locator("#hero-heading") }).first();
  assert(await hero.getByRole("link").count() === 3, "Hero must contain two feature links and one contact anchor");
  const heroContact = hero.getByRole("link", { name: "Trao đổi về lớp học", exact: true });
  assert(await heroContact.getAttribute("href") === "#contact", "Hero contact CTA must remain an anchor");
  await heroContact.click();
  await page.waitForFunction(() => window.location.hash === "#contact");
  await page.waitForTimeout(700);
  const heroContactTop = await page.locator("#contact").evaluate(el => el.getBoundingClientRect().top);
  assert(heroContactTop >= 68 && heroContactTop < 844, "Hero contact CTA is obscured by the header");
  const disclosures = page.locator("#about details");
  assert(await disclosures.count() === 2, "Teacher profile needs two disclosures");
  const expectedCredentials = [
    ["5 năm đồng hành và hỗ trợ học sinh", "Từng giảng dạy tại Kindle, Amigo và Let’s Shine", "Hiện là giáo viên tại DTP Education Solutions", "Thực tập tại Trường Tiểu học Phú Hòa, đạt 9.8/10 và đảm nhiệm vai trò Leader"],
    ["Xếp loại giỏi chuyên ngành tiếng Anh sư phạm bậc tiểu học", "Cử nhân ngành Ngôn ngữ Anh", "VSTEP 8.5/10, trình độ C1", "Chứng chỉ nghiệp vụ sư phạm", "Chứng chỉ quốc tế TESOL 120h"],
  ];
  for (let i = 0; i < 2; i++) {
    const details = disclosures.nth(i);
    assert(!await details.evaluate(el => el.open), "Credentials should start collapsed");
    await details.locator("summary").focus();
    await page.keyboard.press("Enter");
    assert(await details.evaluate(el => el.open), "Keyboard must open credentials");
    assert(JSON.stringify(await details.locator("li").allTextContents()) === JSON.stringify(expectedCredentials[i]), "Teacher credentials lost source content");
    await details.locator("summary").click();
    assert(!await details.evaluate(el => el.open), "Click must close credentials");
  }
  assert(await hero.locator('a[href="/hoc"]').count() === 1, "Hero learning link is missing or duplicated");
  assert(await hero.locator('a[href="/sach"]').count() === 1, "Hero books link is missing or duplicated");
  assert(await hero.locator('a[href="/kiem-tra-trinh-do"]').count() === 0, "Forbidden placement-test CTA exists");

  assert(await page.getByTestId("homepage-learning-cta").count() === 0, "Duplicate learning CTA block remains");
  assert(await page.getByTestId("homepage-book-library-cta").count() === 0, "Duplicate books CTA block remains");
  assert(await page.locator('main a[href="/hoc"]').count() === 1, "Homepage must contain one prominent /hoc CTA");

  const links = await page.locator('[data-testid="contact-actions"] a').evaluateAll((items) => items.map((item) => ({
    href: item.getAttribute("href"),
    target: item.getAttribute("target"),
    rel: item.getAttribute("rel"),
    text: item.textContent?.trim(),
  })));
  assert(links.length === 2, `Contact section must contain exactly two actions, found ${links.length}`);
  assert(links.some((item) => item.href === "https://zalo.me/0971697759"), "Approved Zalo URL is missing");
  assert(links.some((item) => item.href === "https://www.facebook.com/uyenvy.le.12"), "Approved Facebook URL is missing");
  assert(links.some((item) => item.text === "Nhắn Zalo") && links.some((item) => item.text === "Facebook"), "Contact button labels are incorrect");
  assert(!links.some((item) => item.href === "https://zalo.me/" || item.href === "#"), "Placeholder Zalo URL remains");
  for (const item of links.filter((item) => item.href?.startsWith("http"))) {
    new URL(item.href);
    assert(item.target === "_blank" && item.rel?.includes("noopener") && item.rel?.includes("noreferrer"), `Unsafe external link: ${item.href}`);
  }

  const metadata = await page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    favicon: document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute("href"),
    structured: document.querySelector('#public-home-structured-data')?.textContent,
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content"),
    ogDescription: document.querySelector('meta[property="og:description"]')?.getAttribute("content"),
    twitterTitle: document.querySelector('meta[name="twitter:title"]')?.getAttribute("content"),
    twitterDescription: document.querySelector('meta[name="twitter:description"]')?.getAttribute("content"),
    body: document.body.innerText,
  }));
  assert(metadata.title === expectedTitle, `Unexpected title: ${metadata.title}`);
  assert(metadata.description === expectedDescription, `Unexpected description: ${metadata.description}`);
  assert(metadata.ogTitle === expectedTitle && metadata.twitterTitle === expectedTitle, "Social titles are not synchronized");
  assert(metadata.ogDescription === expectedDescription && metadata.twitterDescription === expectedDescription, "Social descriptions are not synchronized");
  assert(metadata.canonical === "https://tienganhcovy.com/", `Unexpected canonical: ${metadata.canonical}`);
  assert(metadata.favicon === "/favicon.svg", "SVG favicon is missing");
  const graph = JSON.parse(metadata.structured ?? "{}")["@graph"];
  assert(Array.isArray(graph), "Structured data does not use @graph");
  for (const type of ["WebSite", "LocalBusiness", "Person"]) assert(graph.some((item) => item["@type"] === type), `${type} structured data is missing`);
  assert(!graph.some((item) => item.review || item.aggregateRating), "Review or rating structured data must not be present");
  assert(!JSON.stringify(graph).includes('"telephone"'), "Structured data still contains telephone semantics");
  const business = graph.find((item) => item["@type"] === "LocalBusiness");
  assert(business?.description === expectedDescription, "LocalBusiness description does not match the grade 1–9 service scope");
  assert(!/mầm non/i.test(JSON.stringify(metadata)), "Homepage metadata still claims preschool teaching");
  const website = graph.find((item) => item["@type"] === "WebSite");
  assert(website.name === "Lớp tiếng Anh cô Vy", "WebSite name is incorrect");
  assert(business.name === "Lớp tiếng Anh cô Vy", "LocalBusiness name is incorrect");
  assert(business.address.streetAddress === "101 Kiệt 245 Bùi Thị Xuân", "LocalBusiness address is incorrect");
  assert(business.address.addressLocality === "Phường Thủy Xuân, TP. Huế", "LocalBusiness locality is incorrect");
  assert(business.hasMap === googleMapsPlaceUrl, "LocalBusiness hasMap is incorrect");
  assert(business.sameAs.includes(googleMapsPlaceUrl), "Google Maps is missing from LocalBusiness sameAs");
  const testimonialCards = page.locator('[data-testid="testimonial-list"] figure');
  assert(await testimonialCards.count() === 3, "Homepage must contain exactly three testimonials");
  for (const testimonial of expectedTestimonials) {
    const card = testimonialCards.filter({ hasText: testimonial.guardianLabel });
    assert(await card.count() === 1, `Testimonial guardian must appear exactly once: ${testimonial.guardianLabel}`);
    await card.getByText(testimonial.studentLevel, { exact: true }).waitFor();
    await card.getByText(testimonial.quote, { exact: true }).waitFor();
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  const firstTestimonial = testimonialCards.filter({ hasText: expectedTestimonials[0].guardianLabel });
  const secondTestimonial = testimonialCards.filter({ hasText: expectedTestimonials[1].guardianLabel });
  assert(await firstTestimonial.locator("..").getAttribute("aria-hidden") === "false", "The first testimonial must be initially visible");
  await page.mouse.move(0, 0);
  await page.locator("#feedback").scrollIntoViewIfNeeded();
  const left = () => secondTestimonial.evaluate(el => el.getBoundingClientRect().left);
  const start = await left();
  await page.waitForTimeout(1000);
  const middle = await left();
  await page.waitForTimeout(1000);
  assert(start - middle > 3 && middle - await left() > 3, "Testimonials must drift continuously");
  await page.getByRole("button", { name: "Tắt tự chuyển phản hồi" }).click();
  assert(await firstTestimonial.evaluate(el => Math.abs(el.getBoundingClientRect().left - el.closest('[data-testid="testimonial-list"]').getBoundingClientRect().left) < 1), "Paused quote should be fully aligned");
  const sectionOrder = await page.locator("main section").evaluateAll((sections) => sections.map((section) => section.id).filter(Boolean));
  for (const [before, after] of [["hero", "trust"], ["trust", "about"], ["about", "programs"], ["programs", "method"], ["method", "locations"], ["locations", "videos"], ["videos", "feedback"], ["feedback", "contact"]]) {
    assert(sectionOrder.indexOf(before) < sectionOrder.indexOf(after), `Homepage section order is incorrect: ${before} must precede ${after}`);
  }
  assert(!/Điện thoại và Zalo|Gọi 0971|0971 697 759/i.test(metadata.body), "Phone copy remains public");
  const footer = page.locator("footer");
  assert((await footer.innerText()).trim() === "2026 — từ người hâm mộ cô Vy, with love ❤️", "Footer must contain only the required copy");
  assert(await footer.getByText("Quản trị", { exact: true }).count() === 0, "Admin text remains in the Footer");
  assert(await page.locator('a[href^="tel:"]').count() === 0, "Homepage still contains a tel link");

  await page.goto(`${origin}/trang-khong-ton-tai`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { level: 1, name: "Ôi, trang này đi lạc rồi!", exact: true }).waitFor();
  await page.getByRole("link", { name: "Về trang chủ", exact: true }).waitFor();
  const notFoundZalo = page.getByRole("link", { name: "Nhắn Zalo", exact: true });
  assert(await notFoundZalo.getAttribute("href") === "https://zalo.me/0971697759", "Public 404 Zalo URL is incorrect");
  assert(await notFoundZalo.getAttribute("target") === "_blank" && (await notFoundZalo.getAttribute("rel"))?.includes("noopener"), "Public 404 Zalo link is unsafe");
  assert(await page.locator('meta[name="robots"]').getAttribute("content") === "noindex,follow", "Client-side public 404 must be noindex,follow");
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    assert(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 1, `Public 404 horizontal overflow at ${viewport.width}px`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin, { waitUntil: "networkidle" });

  await header.getByRole("link", { name: "Liên hệ", exact: true }).click();
  await page.waitForFunction(() => window.location.hash === "#contact");
  await page.waitForTimeout(700);
  const contactOffset = await page.locator("#contact").evaluate((element) => element.getBoundingClientRect().top);
  assert(contactOffset >= 50 && contactOffset < 844, `Contact anchor did not scroll into view safely: ${contactOffset}px`);

  const teacherImage = page.locator('img[alt="Cô Uyên Vy, giáo viên tiếng Anh tại Huế"]');
  await teacherImage.waitFor();
  assert(await teacherImage.getAttribute("fetchpriority") === "high", "Hero teacher image is not high priority");
  assert(await teacherImage.getAttribute("loading") !== "lazy", "Hero teacher image must not be lazy loaded");
  assert(await teacherImage.getAttribute("width") === "1448" && await teacherImage.getAttribute("height") === "1086", "Hero image dimensions are missing");
  assert(await page.locator('picture source[type="image/webp"]').count() === 1, "Responsive WebP source is missing");

  assert(await page.locator('iframe[src*="youtube"]').count() === 0, "YouTube iframe loaded before interaction");
  const videos = page.getByTestId("learning-video-track");
  await page.getByTestId("learning-video-list").scrollIntoViewIfNeeded();
  const initial = await videos.evaluate(el => el.firstElementChild.textContent);
  await page.getByRole("button", { name: "Xem video trước" }).click();
  assert(await videos.evaluate(el => el.firstElementChild.textContent) !== initial, "Back must wrap to the last video");
  await page.waitForFunction(expected => document.querySelector('[data-testid="learning-video-track"]').firstElementChild.textContent === expected, initial);
  assert(await videos.evaluate(el => Math.abs(el.getBoundingClientRect().left - el.parentElement.getBoundingClientRect().left) < 6), "Track jumped at loop boundary");
  const playButton = page.getByRole("button", { name: /Phát video:/ }).first();
  const rect = await playButton.boundingBox();
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await playButton.click();
  const players = page.locator('iframe[src*="youtube-nocookie.com/embed/"]');
  await players.first().waitFor();
  await page.getByRole("button", { name: /Phát video:/ }).nth(1).click();
  assert(await players.count() === 1, "Only one video may play");
  await page.getByRole("button", { name: "Xem video sau" }).click();
  assert(await players.count() === 0, "Slide change must release the player");
  await page.getByRole("button", { name: "Tắt tự chuyển video" }).click();
  await page.getByRole("button", { name: "Bật tự chuyển video" }).waitFor();

  const track = page.getByTestId("learning-video-track");
  const pausedAt = await track.evaluate(el => el.style.transform);
  await page.waitForTimeout(200);
  assert(await track.evaluate(el => el.style.transform) === pausedAt, "Pause did not hold");
  await page.getByRole("button", { name: "Bật tự chuyển video" }).click();
  await page.waitForFunction(value => document.querySelector('[data-testid="learning-video-track"]').style.transform !== value, pausedAt);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Tắt tự chuyển video" }).waitFor({ state: "hidden" });
  assert(await track.evaluate(el => window.getComputedStyle(el).transitionDuration) === "0s", "Reduced motion should disable animation");
  const stationary = await track.evaluate(el => el.style.transform);
  await page.waitForTimeout(250);
  assert(await track.evaluate(el => el.style.transform) === stationary, "Reduced motion must stop automatic drift");
  const swipe = async kind => {
    const list = page.getByTestId(kind + "-list");
    await list.evaluate(el => {
      el.dispatchEvent(Object.assign(new window.Event("touchstart", { bubbles: true }), { touches: [{ clientX: 240 }] }));
      el.dispatchEvent(Object.assign(new window.Event("touchend", { bubbles: true }), { changedTouches: [{ clientX: 80 }] }));
    });
  };
  const nextTitle = await track.locator(":scope > div").nth(1).innerText();
  await swipe("learning-video");
  assert(await track.locator('[aria-hidden="false"]').first().innerText() === nextTitle, "Video swipe must advance");
  const firstQuote = await page.getByTestId("testimonial-track").locator(":scope > div").first().innerText();
  await swipe("testimonial");
  assert(await page.getByTestId("testimonial-track").locator(":scope > div").first().innerText() !== firstQuote, "Swipe must advance testimonials");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const viewports = [
    { width: 360, height: 800 },
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 393, height: 852 },
    { width: 400, height: 930 },
    { width: 412, height: 915 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
    { width: 1280, height: 900 },
    { width: 1440, height: 900 },
  ];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto(origin, { waitUntil: "networkidle" });
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const refreshedStyles = await page.evaluate(() => {
      const style = selector => getComputedStyle(document.querySelector(selector));
      const bounds = selector => document.querySelector(selector).getBoundingClientRect();
      const photo = bounds('[data-testid="homepage-hero-photo"] img');
      const sectionBackground = id => {
        let el = document.querySelector(id);
        while (el && getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)") el = el.parentElement;
        return { color: getComputedStyle(el).backgroundColor, width: el.getBoundingClientRect().width };
      };
      return {
        pink: ["#hero", "#trust", "#programs", "#feedback"].map(sectionBackground),
        white: ["header", "#about", "#method", "#locations", "#videos", "#contact", "footer"].map(sectionBackground),
        font: style("h1").fontFamily,
        brandFont: style('[data-testid="header-brand"]').fontFamily,
        headingSize: parseFloat(style("h1").fontSize),
        photoRatio: photo.width / photo.height,
        photoRadius: style('[data-testid="homepage-hero-photo"] img').borderRadius,
        borders: [...document.querySelectorAll("#feedback figure")].map(el => getComputedStyle(el).borderColor),
        contactColor: style("#contact").backgroundColor,
        contactWidth: bounds("#contact").width,
        width: document.documentElement.clientWidth,
      };
    });
    assert(refreshedStyles.pink.every(section => section.color === "rgb(255, 242, 246)" && section.width === viewport.width), `Pink sections must share a full-width background at ${viewport.width}px`);
    assert(refreshedStyles.white.every(section => section.color === "rgb(255, 255, 255)"), `White sections drifted at ${viewport.width}px`);
    assert(refreshedStyles.font.includes("Be Vietnam Pro") && refreshedStyles.brandFont.includes("Be Vietnam Pro"), "Homepage headings/brand must use Be Vietnam Pro");
    assert(Math.abs(refreshedStyles.photoRatio - 4 / 3) < 0.01, "Hero image must retain 4:3 geometry");
    assert(refreshedStyles.photoRadius === (viewport.width < 768 ? "10px" : "12px"), "Hero image radius differs from the reference");
    assert(refreshedStyles.borders.every(border => border === "rgb(230, 223, 226)"), "Feedback cards need one shared border color");
    assert(refreshedStyles.contactColor === "rgb(255, 255, 255)" && refreshedStyles.contactWidth === refreshedStyles.width, "Contact must be a full-width white section");
    const metrics = await page.evaluate(() => {
      const header = document.querySelector("header");
      const logo = document.querySelector('[data-testid="header-logo"]');
      const brand = document.querySelector('[data-testid="header-brand"]');
      const linkCandidates = [
        document.querySelector('[data-testid="header-contact"]'),
        document.querySelector('[data-testid="header-learning"]'),
      ].filter(Boolean);
      const links = linkCandidates.filter((item) => item.getBoundingClientRect().width > 0);
      const items = [logo, brand, ...links].filter((item) => item && item.getBoundingClientRect().width > 0).map((item) => item.getBoundingClientRect());
      const brandOccurrences = (header?.textContent?.match(/Lớp tiếng Anh cô Vy/g) ?? []).length;
      const brandStyle = brand ? window.getComputedStyle(brand) : null;
      const linkStyles = links.map((link) => window.getComputedStyle(link));
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        headerHeight: header?.getBoundingClientRect().height ?? 0,
        headerOverflow: header ? header.scrollWidth - header.clientWidth : Number.POSITIVE_INFINITY,
        itemCenters: items.map((box) => box.top + box.height / 2),
        brandOccurrences,
        logoWidth: logo?.getBoundingClientRect().width ?? 0,
        brandScrollWidth: brand?.scrollWidth ?? Number.POSITIVE_INFINITY,
        brandClientWidth: brand?.clientWidth ?? 0,
        brandTextOverflow: brandStyle?.textOverflow ?? "",
        brandDisplay: brandStyle?.display ?? "",
        brandColor: brandStyle?.color ?? "",
        brandBackgroundColor: brandStyle?.backgroundColor ?? "",
        contactFirst: links[0].getBoundingClientRect().right <= links[1].getBoundingClientRect().left,
        linkColors: linkStyles.map((style) => style.color),
        linkBackgroundColors: linkStyles.map((style) => style.backgroundColor),
        linkMetrics: links.map((link) => {
          const style = window.getComputedStyle(link);
          return {
            height: link.getBoundingClientRect().height,
            lineHeight: Number.parseFloat(style.lineHeight),
            whiteSpace: style.whiteSpace,
          };
        }),
      };
    });
    assert(metrics.overflow <= 1, `Homepage horizontal overflow at ${viewport.width}px: ${metrics.overflow}px`);
    assert(metrics.headerHeight <= (viewport.width <= 430 ? 60 : 69), `Header is too tall at ${viewport.width}px: ${metrics.headerHeight}px`);
    assert(metrics.headerOverflow <= 1, `Header wraps or overflows at ${viewport.width}px`);
    assert(Math.max(...metrics.itemCenters) - Math.min(...metrics.itemCenters) <= 2, `Header items are not on one line at ${viewport.width}px`);
    assert(metrics.brandOccurrences === 1, `Header repeats the brand name at ${viewport.width}px`);
    assert(metrics.brandScrollWidth <= metrics.brandClientWidth, `Header brand is truncated at ${viewport.width}px`);
    assert(metrics.brandTextOverflow !== "ellipsis", `Header brand uses ellipsis at ${viewport.width}px`);
    assert(metrics.linkMetrics.every((link) => link.whiteSpace === "nowrap"), `Header link wraps at ${viewport.width}px`);
    assert(metrics.contactFirst, "Học tập must be to the right of Liên hệ");
    assert(metrics.linkColors[0] !== metrics.linkColors[1], `IPA button must remain distinct from Contact at ${viewport.width}px`);
    assert(metrics.linkBackgroundColors[0] === "rgba(0, 0, 0, 0)", `Contact link has a background at ${viewport.width}px`);
    assert(metrics.linkBackgroundColors[1] !== "rgba(0, 0, 0, 0)", `IPA button has no background at ${viewport.width}px`);
    if (viewport.width <= 430) {
      assert(Math.abs(metrics.logoWidth - 28) <= 1, `Mobile header logo must be 28px at ${viewport.width}px`);
      assert(metrics.brandDisplay === "none", `Mobile header brand text remains at ${viewport.width}px`);
      assert(metrics.linkMetrics.every((link) => link.height >= 44), `Mobile header touch target is too short at ${viewport.width}px`);
      assert(await page.getByTestId("header-contact").isVisible(), `Mobile Contact link is missing at ${viewport.width}px`);
      assert(await page.getByTestId("header-learning").isVisible(), `Mobile IPA button is missing at ${viewport.width}px`);
    } else {
      assert(Math.abs(metrics.logoWidth - 32) <= 1, `Header logo must remain 32px at ${viewport.width}px`);
      assert(metrics.brandDisplay !== "none", `Desktop header brand is hidden at ${viewport.width}px`);
    }
    if (viewport.width === 1440) {
      const brand = page.getByTestId("header-brand");
      const brandBox = await brand.boundingBox();
      assert(brandBox, "Header brand has no clickable bounds");
      await page.mouse.move(brandBox.x + brandBox.width / 2, brandBox.y + brandBox.height / 2);
      await page.mouse.down();
      const pressedBrandStyle = await brand.evaluate((element) => {
        const style = window.getComputedStyle(element);
        return { color: style.color, backgroundColor: style.backgroundColor };
      });
      await page.mouse.up();
      assert(pressedBrandStyle.color === metrics.brandColor, "Header brand color changes while pressed");
      assert(pressedBrandStyle.backgroundColor === metrics.brandBackgroundColor, "Header brand background changes while pressed");
    }
    const homepageLayout = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector)?.getBoundingClientRect();
      const trustCards = [...document.querySelectorAll('[data-testid^="homepage-trust-item-"]')].map((item) => item.getBoundingClientRect());
      const locationCard = rect('[data-testid="homepage-location-card"]');
      const locationLayout = rect('[data-testid="homepage-location-layout"]');
      const locationSection = rect('[data-testid="homepage-location-section"]');
      const mapPanel = rect('[data-testid="homepage-map-panel"]');
      const address = [...document.querySelectorAll('[data-testid="homepage-location-card"] address p')].at(-1);
      const mapActions = [...document.querySelectorAll('[data-testid="homepage-location-actions"] a')];
      const locationActions = rect('[data-testid="homepage-location-actions"]');
      const heroPhoto = rect('[data-testid="homepage-hero-photo"]');
      const heroDescription = rect('#hero-heading + p');
      const videoList = document.querySelector('[data-testid="learning-video-list"]');
      const videoCards = [...document.querySelectorAll('[data-testid="learning-video-track"] > div')].map((item) => item.getBoundingClientRect());
      return {
        trustCards: trustCards.map((card) => ({ top: card.top, left: card.left, width: card.width, right: card.right })),
        locationCard: locationCard && { top: locationCard.top, left: locationCard.left, right: locationCard.right, bottom: locationCard.bottom, width: locationCard.width },
        locationLayout: locationLayout && { left: locationLayout.left, right: locationLayout.right, width: locationLayout.width },
        locationSectionWidth: locationSection?.width,
        locationCenterOffset: locationLayout && locationSection ? Math.abs((locationLayout.left + locationLayout.right) / 2 - (locationSection.left + locationSection.right) / 2) : Number.POSITIVE_INFINITY,
        mapPanel: mapPanel && { top: mapPanel.top, left: mapPanel.left, right: mapPanel.right, bottom: mapPanel.bottom, width: mapPanel.width },
        addressFits: address ? address.scrollWidth <= address.clientWidth && address.scrollHeight <= address.clientHeight : false,
        mapActions: mapActions.map((action) => ({ height: action.getBoundingClientRect().height, left: action.getBoundingClientRect().left, right: action.getBoundingClientRect().right })),
        locationActions: locationActions && { width: locationActions.width },
        heroPhoto: heroPhoto && { top: heroPhoto.top, left: heroPhoto.left, right: heroPhoto.right, bottom: heroPhoto.bottom, width: heroPhoto.width },
        heroDescription: heroDescription && { top: heroDescription.top, left: heroDescription.left, right: heroDescription.right, bottom: heroDescription.bottom },
        videoOverflow: videoList ? videoList.scrollWidth - videoList.clientWidth : 0,
        videoWindow: videoList?.clientWidth,
        videoCards: videoCards.map((card) => ({ top: card.top, width: card.width })),
      };
    });
    assert(homepageLayout.trustCards.length === 4, `Trust item count changed at ${viewport.width}px`);
    assert(homepageLayout.locationCard && homepageLayout.locationLayout, `Location layout is missing at ${viewport.width}px`);
    assert(Boolean(homepageLayout.mapPanel) === embedMode, `Map panel does not match configured mode at ${viewport.width}px`);
    assert(homepageLayout.addressFits, `Location address is clipped at ${viewport.width}px`);
    assert(homepageLayout.mapActions.length === 1, `Location must have one Maps CTA at ${viewport.width}px`);
    assert(homepageLayout.mapActions.every((action) => action.height >= 44), `Maps CTA is shorter than 44px at ${viewport.width}px: ${homepageLayout.mapActions.map((action) => action.height).join(", ")}`);
    assert(homepageLayout.mapActions.every((action) => action.left >= -1 && action.right <= viewport.width + 1), `Maps CTA overflows at ${viewport.width}px`);
    assert(homepageLayout.heroPhoto && homepageLayout.heroDescription, `Hero geometry is missing at ${viewport.width}px`);
    if (viewport.width < 768) {
      const trustRows = [...new Set(homepageLayout.trustCards.map((card) => Math.round(card.top)))];
      assert(trustRows.length === 2 && homepageLayout.trustCards.filter((card) => Math.round(card.top) === trustRows[0]).length === 2, `Trust strip must use a 2-column mobile grid at ${viewport.width}px`);
      assert(Math.abs(homepageLayout.locationCard.width - homepageLayout.locationLayout.width) <= 1, `Mobile location card must fill its layout at ${viewport.width}px`);
      assert(homepageLayout.locationActions && Math.abs((homepageLayout.mapActions[0].right - homepageLayout.mapActions[0].left) - homepageLayout.locationActions.width) <= 1, `Mobile location CTA must fill its content area at ${viewport.width}px`);
      assert(homepageLayout.videoOverflow > 0, `Mobile video list must remain horizontally scrollable at ${viewport.width}px`);
    } else {
      if (!embedMode) {
        assert(Math.abs(homepageLayout.locationLayout.width - homepageLayout.locationSectionWidth) <= 1, `No-key location must follow the content axis at ${viewport.width}px`);
        if (viewport.width === 1440) assert(homepageLayout.locationLayout.width >= 800, `Desktop no-key location is too narrow at ${viewport.width}px: ${homepageLayout.locationLayout.width}px`);
        assert(homepageLayout.locationCenterOffset <= 1, `Desktop no-key location card is not centered at ${viewport.width}px`);
      } else {
        assert(homepageLayout.mapPanel && homepageLayout.mapPanel.width > 0, `Desktop map panel has no width at ${viewport.width}px`);
      }
      assert(Math.max(...homepageLayout.trustCards.map((card) => card.top)) - Math.min(...homepageLayout.trustCards.map((card) => card.top)) <= 1, `Desktop trust items are not on one row at ${viewport.width}px`);
      const columns = viewport.width >= 1024 ? 3 : 2;
      assert(Math.abs(homepageLayout.videoCards[0].width * columns + (columns - 1) * 20 - homepageLayout.videoWindow) < 2, "Unexpected video column width");
      assert(homepageLayout.videoOverflow > 0 && homepageLayout.videoCards.length === 7, `Missing video carousel slides at ${viewport.width}px`);
      assert(Math.abs(homepageLayout.videoCards[0].top - homepageLayout.videoCards[1].top) <= 1, `Desktop videos are not on one row at ${viewport.width}px`);
    }
    assert(await page.locator('[data-testid="contact-actions"] a').count() === 2, `Contact action count changed at ${viewport.width}px`);
    assert(await page.locator('a[href^="tel:"]').count() === 0, `tel link exists at ${viewport.width}px`);
    assert(await page.locator('[data-testid="program-list"] article').count() === 3, `Program count changed at ${viewport.width}px`);
    assert(await page.locator('[data-testid="testimonial-list"] figure').count() === 3, `Testimonial count changed at ${viewport.width}px`);
    const sliderMetrics = await page.evaluate(() => {
      const list = document.querySelector('[data-testid="testimonial-list"]');
      const section = document.querySelector("#feedback");
      const cardElements = [...document.querySelectorAll('[data-testid="testimonial-list"] figure')];
      const cards = cardElements.map((card) => card.getBoundingClientRect());
      const contents = [...document.querySelectorAll('[data-testid="testimonial-list"] .MuiCardContent-root')];
      const quotes = [...document.querySelectorAll('[data-testid="testimonial-list"] blockquote')];
      const dots = document.querySelector('[data-testid="testimonial-dots"]');
      const contact = document.querySelector('[data-testid="contact-section"] > div > div');
      const actions = [...document.querySelectorAll('[data-testid="contact-actions"] a')];
      const heading = document.querySelector("#feedback h2");
      const listRect = list?.getBoundingClientRect();
      const sectionRect = section?.getBoundingClientRect();
      const dotsRect = dots?.getBoundingClientRect();
      const contactRect = contact?.getBoundingClientRect();
      const actionRects = actions.map((action) => action.getBoundingClientRect());
      return listRect && sectionRect && dotsRect && contactRect ? {
        listWidth: listRect.width,
        cards: cards.map((card) => ({ width: card.width, height: card.height, top: card.top, left: card.left, right: card.right })),
        visibleCardCount: cards.filter((card) => Math.min(card.right, listRect.right) - Math.max(card.left, listRect.left) >= card.width - 1).length,
        cardAriaHidden: cardElements.map((card) => card.parentElement.getAttribute("aria-hidden")),
        listOverflow: list.scrollWidth - list.clientWidth,
        sectionWidth: section.querySelector(".MuiContainer-root").clientWidth - 2 * parseFloat(window.getComputedStyle(section.querySelector(".MuiContainer-root")).paddingLeft),
        fullWidth: sectionRect.width === document.documentElement.clientWidth,
        centerOffset: Math.abs((listRect.left + listRect.right) / 2 - (sectionRect.left + sectionRect.right) / 2),
        contentWidths: contents.map((content) => content.getBoundingClientRect().width),
        contentPaddingLeft: contents.map((content) => Number.parseFloat(window.getComputedStyle(content).paddingLeft)),
        contentMinHeights: contents.map((content) => window.getComputedStyle(content).minHeight),
        quoteFontSizes: quotes.map((quote) => Number.parseFloat(window.getComputedStyle(quote).fontSize)),
        dotsWidth: dotsRect.width,
        dotsGap: dotsRect.top - listRect.bottom,
        dotsCenterOffset: Math.abs((dotsRect.left + dotsRect.right) / 2 - (listRect.left + listRect.right) / 2),
        dotsDisplay: window.getComputedStyle(dots).display,
        headingDisplay: heading ? window.getComputedStyle(heading).display : "",
        contactWidth: contactRect.width,
        contactCenterOffset: Math.abs((contactRect.left + contactRect.right) / 2 - (sectionRect.left + sectionRect.right) / 2),
        actionRects: actionRects.map((action) => ({ top: action.top, height: action.height })),
        actionWhiteSpace: actions.map((action) => window.getComputedStyle(action).whiteSpace),
      } : null;
    });
    assert(sliderMetrics !== null, `Testimonial slider is missing at ${viewport.width}px`);
    if (viewport.width < 768) {
      assert(sliderMetrics.cards.every((card) => Math.abs(card.width - sliderMetrics.listWidth) <= 1), `Each mobile testimonial slide must fill the slider at ${viewport.width}px`);
      assert(sliderMetrics.fullWidth, "Feedback background must span the page");
      assert(sliderMetrics.listOverflow > sliderMetrics.listWidth, `Mobile testimonial track is not wider than one slide at ${viewport.width}px`);
      assert(sliderMetrics.visibleCardCount === 1, `Mobile must show exactly one testimonial at ${viewport.width}px`);
      assert(sliderMetrics.dotsDisplay !== "none", `Mobile testimonial dots are hidden at ${viewport.width}px`);
      assert(sliderMetrics.headingDisplay !== "none", `Mobile testimonial heading is missing at ${viewport.width}px`);
      assert(sliderMetrics.dotsGap >= 10 && sliderMetrics.dotsGap <= 14, `Testimonial dots must sit directly below the card at ${viewport.width}px`);
      assert(sliderMetrics.dotsCenterOffset <= 1, `Testimonial dots are not centered below the card at ${viewport.width}px`);
    } else {
      const expectedCardWidth = (sliderMetrics.listWidth - 20) / 2;
      assert(sliderMetrics.cards.every((card) => Math.abs(card.width - expectedCardWidth) <= 1), `Desktop testimonial cards do not use two equal columns at ${viewport.width}px`);
      assert(sliderMetrics.visibleCardCount === 2, `Desktop must show two testimonials at ${viewport.width}px`);
      assert(Math.max(...sliderMetrics.cards.map((card) => card.top)) - Math.min(...sliderMetrics.cards.map((card) => card.top)) <= 1, `Desktop testimonials are not on one row at ${viewport.width}px`);
      assert(Math.max(...sliderMetrics.cards.map((card) => card.height)) - Math.min(...sliderMetrics.cards.map((card) => card.height)) <= 1, `Desktop testimonial heights are not equal at ${viewport.width}px`);
      assert(sliderMetrics.listOverflow > 0, `Desktop testimonial track must scroll at ${viewport.width}px`);
      assert(sliderMetrics.dotsDisplay !== "none", `Desktop testimonial controls are missing at ${viewport.width}px`);
      assert(sliderMetrics.headingDisplay !== "none", `Desktop testimonial heading is hidden at ${viewport.width}px`);
      assert(sliderMetrics.cardAriaHidden.filter((value) => value === "false").length === 2, `Desktop must expose exactly two testimonials at ${viewport.width}px`);
    }
    if (viewport.width <= 430) {
      assert(Math.abs(sliderMetrics.listWidth - sliderMetrics.sectionWidth) <= 1, `Mobile testimonial must fill its section at ${viewport.width}px`);
      assert(Math.abs(sliderMetrics.contactWidth - sliderMetrics.sectionWidth) <= 1, `Mobile contact must fill its section at ${viewport.width}px`);
      assert(sliderMetrics.contentPaddingLeft.every((padding) => padding >= 20 && padding <= 22), `Mobile testimonial padding is incorrect at ${viewport.width}px`);
      assert(sliderMetrics.quoteFontSizes.every((fontSize) => fontSize >= 15.5), `Mobile testimonial quote is too small at ${viewport.width}px`);
      assert(sliderMetrics.contentMinHeights.every((height) => height === "0px"), `Mobile testimonial must size to its content at ${viewport.width}px`);
      assert(sliderMetrics.actionRects.length === 2, `Mobile contact must have two actions at ${viewport.width}px`);
      assert(Math.abs(sliderMetrics.actionRects[0].top - sliderMetrics.actionRects[1].top) <= 1, `Mobile contact actions are not on one row at ${viewport.width}px`);
      assert(sliderMetrics.actionRects.every((action) => action.height >= 44), `Mobile contact actions are shorter than 44px at ${viewport.width}px`);
      assert(sliderMetrics.actionWhiteSpace.every((whiteSpace) => whiteSpace === "nowrap"), `Mobile contact action label wraps at ${viewport.width}px`);
    }
    if (viewport.width === 1440) {
      assert(Math.abs(sliderMetrics.listWidth - sliderMetrics.sectionWidth) <= 1, `Desktop testimonial must fill the 1152px container: ${sliderMetrics.listWidth}px`);
      assert(sliderMetrics.listWidth >= 1147 && sliderMetrics.listWidth <= 1152, `Desktop testimonial width is not approximately 1152px: ${sliderMetrics.listWidth}px`);
      assert(sliderMetrics.centerOffset <= 1, `Desktop testimonial is not centered: ${sliderMetrics.centerOffset}px`);
      assert(sliderMetrics.contentWidths.every((width, index) => sliderMetrics.cards[index].width - width >= 1 && sliderMetrics.cards[index].width - width <= 2), "Desktop testimonial content must fill each card content box");
      assert(sliderMetrics.contentPaddingLeft.every((padding) => padding >= 28 && padding <= 32), "Desktop testimonial padding must remain within 28–32px");
      assert(sliderMetrics.contentMinHeights.every((height) => height === "0px"), "Desktop testimonial content must not use a minimum height");
      assert(Math.abs(sliderMetrics.contactWidth - sliderMetrics.sectionWidth) <= 1, `Desktop contact must fill the 1152px container: ${sliderMetrics.contactWidth}px`);
      assert(sliderMetrics.contactWidth >= 1147 && sliderMetrics.contactWidth <= 1152, `Desktop contact width is not approximately 1152px: ${sliderMetrics.contactWidth}px`);
      assert(sliderMetrics.contactCenterOffset <= 1, `Desktop contact is not centered: ${sliderMetrics.contactCenterOffset}px`);
    }
    if (artifactPolicy.mode === "review" && screenshotWidths.has(viewport.width)) {
      await page.screenshot({ path: path.join(screenshotDir, `homepage-${viewport.width}x${viewport.height}.png`), fullPage: true });
      if (viewport.width === 360 || viewport.width === 400) await page.locator("#hero").screenshot({ path: path.join(screenshotDir, `hero-${viewport.width}.png`) });
      if (viewport.width === 400) {
        await page.getByTestId("homepage-hero-features").screenshot({ path: path.join(screenshotDir, "hero-features-mobile-400.png") });
        await locationSection.screenshot({ path: path.join(screenshotDir, "location-mobile-400.png") });
      }
    }
  }

  // Route transitions must shed the Homepage theme, including after navigating back.
  for (const route of ["/hoc", "/hoc/alphabet", "/hoc/ipa", "/sach"]) {
    await page.goto(`${origin}${route}`, { waitUntil: "networkidle" });
    await page.locator("h1").waitFor();
    const routeStyles = await page.evaluate(() => ({
      primary: getComputedStyle(document.querySelector('[data-testid="header-learning"]')).backgroundColor,
      brandFont: getComputedStyle(document.querySelector('[data-testid="header-brand"]')).fontFamily,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      meaningful: document.querySelector("main")?.textContent.length > 20,
      overlay: !!document.querySelector("vite-error-overlay"),
    }));
    assert(routeStyles.primary === "rgb(8, 122, 114)", `Homepage rose leaked into ${route}`);
    assert(routeStyles.brandFont.includes("Times New Roman"), `Homepage brand font leaked into ${route}`);
    assert(!routeStyles.overflow && routeStyles.meaningful && !routeStyles.overlay, `Public route smoke failed: ${route}`);
  }
  // Isolate build-time Maps configuration without editing .env or using a real key.
  mapsChild = spawn(process.execPath, [path.join(root, "node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", "--port", "5179", "--strictPort"], {
    cwd: clientRoot,
    env: { ...process.env, VITE_GOOGLE_MAPS_EMBED_API_KEY: "homepage-e2e-not-a-real-key" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  mapsChild.stderr.on("data", chunk => process.stderr.write(chunk));
  await waitUrl("http://127.0.0.1:5179");
  await page.route("https://www.google.com/maps/embed/**", route => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Maps fixture</title>" }));
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:5179", { waitUntil: "networkidle" });
    const panel = page.getByTestId("homepage-map-panel");
    await panel.waitFor();
    const map = panel.locator("iframe");
    assert((await map.getAttribute("src")).includes("q=16.4484035%2C107.5651237"), "Maps embed coordinates changed");
    assert(await page.getByTestId("google-maps-directions-link").getAttribute("href") === googleMapsDirectionsUrl, "Configured Maps directions link changed");
    const geometry = await page.getByTestId("homepage-location-layout").evaluate(el => {
      const [info, map] = [...el.children].map(child => child.getBoundingClientRect());
      return { stacked: map.top >= info.bottom, sideBySide: map.left >= info.right, fits: el.scrollWidth <= el.clientWidth };
    });
    assert(geometry.fits && (width < 768 ? geometry.stacked : geometry.sideBySide), "Configured map layout must fit both viewports");
    // Cross-origin provider failures are opaque; exercise the existing iframe error handler.
    await map.dispatchEvent("error", { bubbles: false });
    await panel.waitFor({ state: "detached" });
    assert(await page.getByTestId("google-maps-place-link").getAttribute("href") === googleMapsPlaceUrl, "Map errors must restore the place link");
    assert(await page.locator('iframe[src*="google.com/maps"]').count() === 0, "Map errors must remove the map panel");
  }
  noMapsChild = spawn(process.execPath, [path.join(root, "node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", "--port", "5180", "--strictPort"], {
    cwd: clientRoot,
    env: { ...process.env, VITE_GOOGLE_MAPS_EMBED_API_KEY: " " },
    stdio: ["ignore", "pipe", "pipe"],
  });
  noMapsChild.stderr.on("data", chunk => process.stderr.write(chunk));
  await waitUrl("http://127.0.0.1:5180");
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:5180", { waitUntil: "networkidle" });
    await page.getByTestId("google-maps-place-link").waitFor();
    assert(await page.getByTestId("homepage-map-panel").count() === 0, "No-key mode must not render a map placeholder");
    assert(await page.getByTestId("google-maps-place-link").getAttribute("href") === googleMapsPlaceUrl, "No-key mode must retain the canonical Maps link");
  }
  assert(pageErrors.length === 0, `Browser runtime errors: ${pageErrors.join("; ")}`);
  await context.close();
  if (artifactPolicy.mode === "review") console.log(`Homepage screenshots saved to ${screenshotDir}`);
  console.log("Public Homepage local SEO E2E passed");
  artifactRunPassed = true;
} finally {
  await finalizePlaywrightArtifacts(browser, artifactPolicy, artifactRunPassed);
  if (browser) await browser.close();
  if (child) child.kill();
  if (mapsChild) mapsChild.kill();
  if (noMapsChild) noMapsChild.kill();
  await new Promise((resolve) => setTimeout(resolve, 300));
}
