/* =========================================================================
   SoulSync — tools/shoot-flip-v4.mjs
   Local-only screenshot pass for the flip card (2026-12-14 v4): the painting's
   full-bleed side, the word on the other side, the chooser's 직접 고르기 /
   랜덤 뽑기 switch, the sealed draw, and the shelf of full-bleed thumbs.
   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8199 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-flip-v4.mjs http://127.0.0.1:8199

   It seeds the demo save through tools/seed-preview.html (a seeder, not a page
   of the app), opens the app in a 390×844 phone at 2× and writes into
   ../../browser/. Every shot is an element capture, because a plain
   page.screenshot() of this Chromium comes back from the frame before a pure
   inner scroll.
   ========================================================================= */
import { chromium } from "/workspace/scratch/promo/node_modules/playwright/index.mjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8199";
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
  await page.waitForTimeout(280);
  await page.locator(selector).screenshot({ path: file });
  console.log("saved", file);
};
/* Header and tab bar are siblings of the scroller, so the phone view is their
   three element captures stacked back in order (see tools/compose-shot.py). */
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
/* How much of a dialog is off the phone: 0 means every line and the button fit
   a 390×844 screen without scrolling. */
const fit = async (sel) => page.evaluate((s) => {
  const n = document.querySelector(s);
  return {
    over: Math.round(n.scrollHeight - n.clientHeight),
    scrollH: n.scrollHeight,
    clientH: n.clientHeight
  };
}, sel);

/* 1 — the shelf on the routine tab: three paintings, each in its grade. */
await page.evaluate(() => { document.querySelector('[data-tab="routine"]').click(); });
await page.waitForTimeout(500);
await scrollMainTo(520);
await shotPhone("soulsync-shelf-v4.png");

/* 2 — one card, opened: the painting's side. */
await page.evaluate(() => document.querySelector('.collection-strip [data-card="comfort-gp-1"]').click());
await page.waitForTimeout(700);
await shot("#cardviewOverlay", "soulsync-flip-art-v4.png");
console.log("detail fit", JSON.stringify(await fit("#cardviewModal")));

/* 3 — the same card, turned: the word. */
await page.evaluate(() => document.querySelector("#cardviewSheet .nft-flip").click());
await page.waitForTimeout(900);
await shot("#cardviewOverlay", "soulsync-flip-verse-v4.png");
await page.evaluate(() => document.getElementById("cardviewClose").click());
await page.waitForTimeout(300);

/* 4 — the chooser: 직접 고르기, eight themes four across. */
await page.evaluate(() => document.getElementById("gemGiftBtn").click());
await page.waitForTimeout(700);
await shot("#giftOverlay", "soulsync-claim-mode-v4.png");
console.log("chooser fit", JSON.stringify(await fit("#giftModal")));

/* 5 — the chooser: 랜덤 뽑기, card sealed. */
await page.evaluate(() => document.getElementById("giftModeRandom").click());
await page.waitForTimeout(500);
await shot("#giftOverlay", "soulsync-claim-random-sealed-v4.png");
console.log("sealed fit", JSON.stringify(await fit("#giftModal")));

/* 6 — the draw lands, painting up; then turned. */
await page.evaluate(() => document.getElementById("giftMintBtn").click());
await page.waitForTimeout(900);
await shot("#giftOverlay", "soulsync-claim-random-drawn-v4.png");
console.log("drawn fit", JSON.stringify(await fit("#giftModal")));
await page.evaluate(() => document.querySelector("#giftPreview .nft-flip").click());
await page.waitForTimeout(900);
await shot("#giftOverlay", "soulsync-claim-random-verse-v4.png");

/* 7 — every language: does the chooser still fit the phone? */
const langs = ["ko", "en", "vi", "ja", "zh"];
const report = {};
for (const lang of langs) {
  await page.evaluate((l) => {
    document.getElementById("giftClose").click();
    window.SoulSync.setLanguage(l);
    document.getElementById("gemGiftBtn").click();
  }, lang);
  await page.waitForTimeout(600);
  const direct = await fit("#giftModal");
  const mode = await page.evaluate(() => window.SoulSync.giftState().mode);
  if (mode !== "direct") {
    await page.evaluate(() => document.getElementById("giftModeDirect").click());
    await page.waitForTimeout(400);
  }
  const shotFile = path.join(OUT, "soulsync-claim-" + lang + "-v4.png");
  await page.waitForTimeout(200);
  await page.locator("#giftOverlay").screenshot({ path: shotFile });
  const after = await fit("#giftModal");
  const tiles = await page.evaluate(() => document.querySelectorAll("#themeGrid [data-theme]").length);
  const rows = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll("#themeGrid [data-theme]")];
    // The chosen tile lifts 1px; group by 8px so that lift is not a row of its own.
    const tops = [...new Set(tiles.map((t) => Math.round((t.getBoundingClientRect().top + (t.classList.contains("is-selected") ? 1 : 0)) / 8)))];
    return tops.length;
  });
  const mintVisible = await page.evaluate(() => {
    const b = document.getElementById("giftMintBtn").getBoundingClientRect();
    const m = document.getElementById("giftModal").getBoundingClientRect();
    return b.bottom <= m.bottom + 1 && b.top >= m.top - 1;
  });
  report[lang] = { directOver: direct.over, over: after.over, tiles, rows, mintVisible };
  console.log(lang, JSON.stringify(report[lang]), "shot:", shotFile);
}
await page.evaluate(() => { document.getElementById("giftClose").click(); window.SoulSync.setLanguage("ko"); });

/* 8 — the shelf at the card's own size, for a close look. */
await page.evaluate(() => { document.querySelector('[data-tab="routine"]').click(); });
await page.waitForTimeout(400);
await scrollMainTo(520);
await shot("#collectionCard", "soulsync-shelf-strip-v4.png");

fs.writeFileSync(path.join(OUT, "_flip-v4-fit.json"), JSON.stringify(report, null, 2));
await browser.close();
console.log("done");
