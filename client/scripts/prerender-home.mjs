/* global console */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const clientRoot = path.resolve(import.meta.dirname, "..");
const outputPath = path.join(clientRoot, "dist", "index.html");
const serverEntryPath = path.join(clientRoot, ".prerender", "entry-server.js");
const { generateProductionSitemapXml, renderBookRoute, renderHomePage, renderLearningRoute, renderNotFoundPage, renderPublicToolsPage, publicToolsMetadata, stableBookRoutes, stableLearningRoutes } = await import(pathToFileURL(serverEntryPath).href);

const document = await fs.readFile(outputPath, "utf8");
const marker = '<div id="root"></div>';
if (!document.includes(marker)) throw new Error("Prerender root marker was not found in dist/index.html");

const rendered = document.replace(marker, `<div id="root" data-prerendered="true">${renderHomePage()}</div>`);
await fs.writeFile(outputPath, rendered, "utf8");

// A real /tools/index.html also supports direct requests with the existing Nginx try_files.
const toolsDocument = document
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${publicToolsMetadata.title}</title>`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${publicToolsMetadata.description}" />`)
  .replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${publicToolsMetadata.robots}" />`)
  .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${publicToolsMetadata.title}" />`)
  .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${publicToolsMetadata.description}" />`)
  .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${publicToolsMetadata.canonical}" />`)
  .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${publicToolsMetadata.canonical}" />`)
  .replace(/<script id="public-home-structured-data"[\s\S]*?<\/script>\s*/, "")
  .replace(marker, `<div id="root" data-prerendered="true">${renderPublicToolsPage()}</div>`);
await fs.mkdir(path.join(clientRoot, "dist", "tools"), { recursive: true });
await fs.writeFile(path.join(clientRoot, "dist", "tools", "index.html"), toolsDocument, "utf8");

const ipaStyle = (await fs.readdir(path.join(clientRoot, "dist/assets"))).find(file => /^IpaLab-.*\.css$/.test(file));
if (!ipaStyle) throw new Error("Missing IPA stylesheet");
for (const { pathname, metadata } of stableLearningRoutes) {
  const learningDocument = document
    .replace("</head>", pathname.startsWith("/hoc/ipa") ? `<link rel="stylesheet" href="/assets/${ipaStyle}" /></head>` : "</head>")
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${metadata.description}" />`)
    .replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${metadata.robots}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${metadata.title}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${metadata.description}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${metadata.canonical}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${metadata.canonical}" />`)
    .replace(/<script id="public-home-structured-data"[\s\S]*?<\/script>\s*/, "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${metadata.title}</title>`)
    .replace(marker, `<div id="root" data-prerendered="true">${renderLearningRoute(pathname)}</div>`);
  const outputDirectory = path.join(clientRoot, "dist", ...pathname.split("/").filter(Boolean));
  await fs.mkdir(outputDirectory, { recursive: true });
  await fs.writeFile(path.join(outputDirectory, "index.html"), learningDocument, "utf8");
}

for (const { pathname, metadata } of stableBookRoutes) {
  const bookDocument = document
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${metadata.description}" />`)
    .replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${metadata.robots}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${metadata.title}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${metadata.description}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${metadata.canonical}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${metadata.canonical}" />`)
    .replace(/<script id="public-home-structured-data"[\s\S]*?<\/script>\s*/, "")
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${metadata.title}</title>`)
    .replace(marker, `<div id="root" data-prerendered="true">${renderBookRoute(pathname)}</div>`);
  const outputDirectory = path.join(clientRoot, "dist", ...pathname.split("/").filter(Boolean));
  await fs.mkdir(outputDirectory, { recursive: true });
  await fs.writeFile(path.join(outputDirectory, "index.html"), bookDocument, "utf8");
}

const notFoundDocument = document
  .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="Trang bạn tìm không tồn tại. Quay về trang chủ lớp tiếng Anh cô Vy tại Huế." />')
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,follow" />')
  .replace(/<link rel="canonical"[^>]*>\s*/, "")
  .replace(/<script id="public-home-structured-data"[\s\S]*?<\/script>\s*/, "")
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Không tìm thấy trang | Lớp tiếng Anh cô Vy</title>")
  .replace(marker, `<div id="root" data-prerendered="true">${renderNotFoundPage()}</div>`);
await fs.writeFile(path.join(clientRoot, "dist", "404.html"), notFoundDocument, "utf8");
await fs.writeFile(path.join(clientRoot, "dist", "sitemap.xml"), generateProductionSitemapXml(), "utf8");
console.log(`Prerendered ${stableLearningRoutes.length + stableBookRoutes.length + 2} public pages and generated sitemap.xml.`);
await fs.rm(path.join(clientRoot, ".prerender"), { recursive: true, force: true });
