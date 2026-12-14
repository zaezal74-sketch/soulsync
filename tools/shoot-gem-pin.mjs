/* =========================================================================
   SoulSync — tools/shoot-gem-pin.mjs
   Local-only screenshot pass for the 보석 핀 · 소장 카드 preview (2026-12-13),
   including the drawing each theme card now prints at its head (2026-12-13).
   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8123 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-gem-pin.mjs http://127.0.0.1:8123

   It seeds the demo save through tools/seed-preview.html (a seeder, not a
   page of the app), opens the app in a 390×844 phone at 2× and writes the
   shots into ../../browser/.

   Note: page.screenshot() of this Chromium comes back from the frame before a
   pure inner scroll. An element screenshot re-captures the box, so every shot
   here is an element shot of the phone frame or of the open overlay.
   ========================================================================= */
import { chromium } from "/workspace/scratch/promo/node_modules/playwright/index.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8123";
const OUT = path.resolve(process.cwd(), "../../browser");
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
/* Header and tab bar are siblings of the scroller, so the phone view is their
   three element captures stacked back in order (see tools/compose-shot.py). */
const shotPhone = async (name) => {
  await page.waitForTimeout(250);
  const part = path.join(OUT, "_part");
  /* A plain capture first: after a pure inner scroll this Chromium only
     re-rasterises for a capture that follows another capture. */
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
  execFileSync("python3", ["tools/compose-shot.py", file, ...files], { stdio: "inherit" });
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

/* 1 — the home plate: ✦ SP and the Diamond stone side by side. */
await scrollMainTo(270);
await shotPhone("soulsync-gem-pin-home.png");
await shot("#homeTodoCard", "soulsync-gem-pin-home-badge.png");

/* The routine tab: the pin card and the three stones. */
await page.evaluate(() => { document.querySelector('[data-tab="routine"]').click(); });
await page.waitForTimeout(500);
await scrollMainTo(300);
await shotPhone("soulsync-gem-pin-routine-img.png");

/* The shelf below it, with both photo-print thumbs. */
await scrollMainTo(510);
await shotPhone("soulsync-collectible-shelf.png");

/* 2 — the gift: five themes under the Diamond preview. */
await page.evaluate(() => { document.getElementById("gemGiftBtn").click(); });
await page.waitForTimeout(700);
await shot("#giftOverlay", "soulsync-theme-card-modal.png");

/* Pick 위로 so the preview shows the theme a reader would choose, painting
   and all — this is the chooser shot kept as soulsync-theme-card-modal-img. */
await page.locator('#themeGrid [data-theme="comfort"]').click();
await page.waitForTimeout(400);
await shot("#giftOverlay", "soulsync-theme-card-modal-img.png");

/* 3 — the minted card, opened: face, NFT record and the active booster. */
await page.evaluate(() => {
  document.getElementById("giftClose").click();
  document.querySelector('.collection-strip [data-card="comfort-gp-1"]').click();
});
await page.waitForTimeout(700);
await page.evaluate(() => { document.getElementById("cardviewModal").scrollTop = 0; });
await shot("#cardviewOverlay", "soulsync-nft-card-detail-img.png");

/* The second card was minted in mind-care mode: same plate, a warm line and a
   breathing line instead of a verse. */
await page.evaluate(() => {
  document.getElementById("cardviewClose").click();
  document.querySelector('.collection-strip [data-card="peace-ruby-2"]').click();
});
await page.waitForTimeout(700);
await shot("#cardviewOverlay", "soulsync-nft-card-mind.png");

await page.evaluate(() => { document.getElementById("cardviewClose").click(); });

/* 4 — the starting state: no stone yet, the ladder locked, the shelf empty. */
await page.evaluate(() => { localStorage.removeItem("soulsync.v1"); });
await page.goto(BASE + "/index.html", { waitUntil: "load" });
await page.waitForTimeout(900);
await page.evaluate(() => {
  document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
  document.getElementById("attendOverlay")?.setAttribute("hidden", "");
  window.SoulSync.setLanguage("ko");
  document.querySelector('[data-tab="routine"]').click();
});
await page.waitForTimeout(500);
await scrollMainTo(250);
await shotPhone("soulsync-gem-pin-empty.png");

await browser.close();
console.log("done");
