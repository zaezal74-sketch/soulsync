/* =========================================================================
   SoulSync — tools/shoot-card-v3.mjs
   Local-only screenshot pass for the moonlit tarot card (2026-12-13 v3):
   the gift chooser, the kept card's detail view and the routine tab's shelf.
   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8123 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-card-v3.mjs http://127.0.0.1:8123

   It seeds the demo save through tools/seed-preview.html, opens the app in a
   390×844 phone at 2× and writes the shots into ../../browser/ (or the folder
   given as the second argument).
   ========================================================================= */
import { chromium } from "/workspace/scratch/promo/node_modules/playwright/index.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8123";
const OUT = path.resolve(process.argv[3] || path.join(process.cwd(), "../../browser"));
fs.mkdirSync(OUT, { recursive: true });
const CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome";

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("pageerror:", e.message));

await page.goto(BASE + "/tools/seed-preview.html", { waitUntil: "load" });
await page.waitForURL(/index\.html/, { timeout: 10000 });
await page.waitForTimeout(900);
await page.evaluate(() => {
  document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
  document.getElementById("attendOverlay")?.setAttribute("hidden", "");
});

const shot = async (selector, name) => {
  const file = path.join(OUT, name);
  await page.waitForTimeout(250);
  await page.locator(selector).screenshot({ path: file });
  console.log("saved", file);
};
const shotPhone = async (name) => {
  await page.waitForTimeout(250);
  const part = path.join(OUT, "_part");
  await page.screenshot({ path: part + "-warm.png" });
  await page.locator("#appMain").screenshot({ path: part + "-main.png" });
  await page.locator("#appMain").screenshot({ path: part + "-main.png" });
  await page.locator(".app-header").screenshot({ path: part + "-head.png" });
  const files = [part + "-head.png"];
  const modeH = await page.evaluate(() => {
    const m = document.getElementById("modeBar");
    return m ? m.getBoundingClientRect().height : 0;
  });
  if (modeH > 0) {
    await page.locator("#modeBar").screenshot({ path: part + "-mode.png" });
    files.push(part + "-mode.png");
  }
  files.push(part + "-main.png");
  await page.locator("#tabbar").screenshot({ path: part + "-tab.png" });
  files.push(part + "-tab.png");
  const file = path.join(OUT, name);
  execFileSync("python3", [path.join(process.cwd(), "tools/compose-shot.py"), file, ...files], { stdio: "inherit" });
  ["-warm", "-head", "-mode", "-main", "-tab"].forEach((s) => {
    try { fs.rmSync(part + s + ".png"); } catch (err) { /* not every state has a mode bar */ }
  });
  console.log("saved", file);
};
const scrollMainTo = async (y) => {
  await page.evaluate((top) => {
    const m = document.getElementById("appMain");
    m.scrollTop = top;
  }, y);
  await page.waitForTimeout(350);
};

/* The routine tab, scrolled to the shelf of kept cards. */
await page.evaluate(() => { document.querySelector('[data-tab="routine"]').click(); });
await page.waitForTimeout(500);
await scrollMainTo(510);
await shotPhone("soulsync-gem-pin-routine-v3.png");

/* 1 — the gift: one tarot card over five themes. */
await page.evaluate(() => { document.getElementById("gemGiftBtn").click(); });
await page.waitForTimeout(700);
await page.locator('#themeGrid [data-theme="comfort"]').click();
await page.waitForTimeout(400);
await shot("#giftOverlay", "soulsync-theme-card-modal-v3.png");
const giftBox = await page.evaluate(() => {
  const m = document.getElementById("giftModal");
  return { scroll: m.scrollHeight, client: m.clientHeight, inner: window.innerHeight };
});
console.log("gift modal:", JSON.stringify(giftBox));

/* 2 — the kept card, opened. */
await page.evaluate(() => {
  document.getElementById("giftClose").click();
  document.querySelector('.collection-strip [data-card="comfort-gp-1"]').click();
});
await page.waitForTimeout(700);
await page.evaluate(() => { document.getElementById("cardviewModal").scrollTop = 0; });
await shot("#cardviewOverlay", "soulsync-nft-card-detail-v3.png");

/* The other two grades, for the review: ruby and diamond on the same theme. */
for (const id of ["peace-ruby-2", "hope-diamond-3"]) {
  const exists = await page.evaluate((cardId) => !!document.querySelector(`.collection-strip [data-card="${cardId}"]`), id);
  if (!exists) continue;
  await page.evaluate((cardId) => {
    document.getElementById("cardviewClose").click();
    document.querySelector(`.collection-strip [data-card="${cardId}"]`).click();
  }, id);
  await page.waitForTimeout(600);
  await shot("#cardviewOverlay", "soulsync-nft-card-detail-v3-" + id.replace("hope-diamond-3", "diamond").replace("peace-ruby-2", "ruby") + ".png");
}

const cardBox = await page.evaluate(() => {
  const f = document.querySelector("#cardviewSheet .nft-face");
  if (!f) return null;
  const r = f.getBoundingClientRect();
  const art = f.querySelector(".nft-art-img")?.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), ratio: +(r.height / r.width).toFixed(2), artH: art ? Math.round(art.height) : 0 };
});
console.log("detail card:", JSON.stringify(cardBox));

await browser.close();
console.log("done");
