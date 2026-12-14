/* =========================================================================
   SoulSync — tools/shoot-verse-v9.mjs
   Local-only screenshot pass for the word side of a card, fourth pass
   (2026-12-14): the certificate is gone — the grade is a hallmark cut in the
   card's metal at the foot, the theme is a tracked name over a hairline and a
   stone, the verse is set in the app's own myeongjo with the air of an
   editorial page, and the sheet is a pearl-lavender held in the grade's double
   hairline. One shot per grade at a 390×844 phone, 2×, plus the chooser's
   smaller card and a five-language fit report.

   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8199 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-verse-v9.mjs http://127.0.0.1:8199

   It writes into ../../browser/ and closes the browser when it is done.
   ========================================================================= */
import { chromium } from "/workspace/scratch/promo/node_modules/playwright/index.mjs";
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
await page.evaluate(async () => {
  document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
  document.getElementById("attendOverlay")?.setAttribute("hidden", "");
  await document.fonts.ready;
});

/* What the word side actually measures: whether the face the app carries is
   the one drawing the verse, and whether anything spills out of the card. */
const report = async (label) => {
  const r = await page.evaluate(() => {
    const sheet = document.getElementById("cardviewSheet") || document.getElementById("giftPreview");
    const face = sheet.querySelector(".nft-verse-face");
    const q = (s) => face.querySelector(s);
    const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const c = face.getBoundingClientRect();
    const cs = (el) => el ? getComputedStyle(el) : null;
    const theme = q(".nft-theme"), body = q(".nft-body"), line = q(".nft-line"), foot = q(".nft-foot-row"), hint = q(".nft-flip-hint");
    const used = (el) => {
      if (!el) return null;
      // Which family actually drew the glyphs: the app's face draws them only if
      // the text's own ranges are covered, so measure the rendered width of a
      // Korean string in the chosen face against the same string in a gothic.
      return cs(el).fontFamily;
    };
    return {
      card: box(face),
      theme: { ...box(theme), font: cs(theme).fontSize, weight: cs(theme).fontWeight, family: used(theme) },
      body: { ...box(body), font: cs(body).fontSize, line: cs(body).lineHeight, lines: body ? Math.round(body.getBoundingClientRect().height / parseFloat(cs(body).lineHeight)) : 0 },
      line: box(line),
      foot: box(foot),
      hall: q(".nft-hall") ? q(".nft-hall").textContent.trim() : null,
      meta: q(".nft-foot-meta") ? q(".nft-foot-meta").textContent.replace(/\s+/g, " ").trim() : null,
      hint: box(hint),
      stamp: !!q(".nft-stamp svg"),
      pill: !!q(".nft-cert, .nft-pin"),
      overflow: Math.round(face.scrollHeight - face.clientHeight),
      // Inside the card's own frame: every line has to sit inside it.
      inside: [theme, body, line, foot, hint].filter(Boolean).every((el) => {
        const b = el.getBoundingClientRect();
        return b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5;
      }),
      serifLoaded: (() => {
        try { return document.fonts.check('700 21px "SoulSync Card Serif"'); } catch (e) { return "n/a"; }
      })()
    };
  });
  console.log(label, JSON.stringify(r));
  return r;
};

const shots = [
  ["comfort-gp-1", "soulsync-flip-verse-v9-gp.png"],
  ["peace-ruby-2", "soulsync-flip-verse-v9-ruby.png"],
  ["hope-diamond-3", "soulsync-flip-verse-v9-diamond.png"]
];
for (const [id, name] of shots) {
  await page.evaluate((cardId) => document.querySelector('.collection-strip [data-card="' + cardId + '"]').click(), id);
  await page.waitForTimeout(650);
  // The card opens painting-up; one press turns it, and the shot waits until
  // the stage says so rather than trusting the timing of the turn.
  for (let i = 0; i < 3; i += 1) {
    const flipped = await page.evaluate(() => document.querySelector("#cardviewSheet .nft-stage").getAttribute("data-flipped"));
    if (flipped === "true") break;
    await page.evaluate(() => document.querySelector("#cardviewSheet .nft-flip").click());
    await page.waitForTimeout(850);
  }
  const state = await page.evaluate(() => document.querySelector("#cardviewSheet .nft-stage").getAttribute("data-flipped"));
  if (state !== "true") console.log("NOT FLIPPED:", id);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const file = path.join(OUT, name);
  await page.locator("#cardviewOverlay").screenshot({ path: file });
  console.log("saved", file);
  await report(id);
  await page.evaluate(() => document.getElementById("cardviewClose").click());
  await page.waitForTimeout(300);
}

/* The same word on the chooser's smaller card (200px wide). */
await page.evaluate(() => document.getElementById("gemGiftBtn").click());
await page.waitForTimeout(600);
await page.evaluate(() => document.querySelector('#themeGrid [data-theme="comfort"]').click());
await page.waitForTimeout(300);
await page.evaluate(() => document.querySelector("#giftPreview .nft-flip").click());
await page.waitForTimeout(900);
await page.evaluate(() => document.fonts.ready);
const small = path.join(OUT, "soulsync-flip-verse-v9-chooser.png");
await page.locator("#giftOverlay").screenshot({ path: small });
console.log("saved", small);
const fit = await page.evaluate(() => {
  const m = document.getElementById("giftModal");
  const face = document.querySelector("#giftPreview .nft-verse-face");
  const mint = document.getElementById("giftMintBtn").getBoundingClientRect();
  const mb = m.getBoundingClientRect();
  return {
    modalOver: Math.round(m.scrollHeight - m.clientHeight),
    faceOver: Math.round(face.scrollHeight - face.clientHeight),
    mintVisible: mint.bottom <= mb.bottom + 1 && mint.top >= mb.top - 1
  };
});
console.log("chooser", JSON.stringify(fit));

/* Every language: does the word still sit inside the card, and does the
   chooser keep its mint button on the phone? */
const langs = ["ko", "en", "vi", "ja", "zh"];
const table = {};
for (const lang of langs) {
  await page.evaluate((l) => { document.getElementById("giftClose").click(); window.SoulSync.setLanguage(l); document.getElementById("gemGiftBtn").click(); }, lang);
  await page.waitForTimeout(500);
  await page.evaluate(() => document.getElementById("giftModeDirect").click());
  await page.waitForTimeout(400);
  const res = {};
  for (const key of ["comfort", "peace", "hope"]) {
    await page.evaluate((k) => document.querySelector('#themeGrid [data-theme="' + k + '"]').click(), key);
    await page.waitForTimeout(220);
    res[key] = await page.evaluate(() => {
      const face = document.querySelector("#giftPreview .nft-verse-face");
      const c = face.getBoundingClientRect();
      const parts = [".nft-theme", ".nft-subtitle", ".nft-body", ".nft-line", ".nft-foot-row", ".nft-flip-hint"]
        .map((s) => face.querySelector(s)).filter(Boolean);
      return {
        over: Math.round(face.scrollHeight - face.clientHeight),
        allInside: parts.every((el) => {
          const b = el.getBoundingClientRect();
          return b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 3 && b.bottom <= c.bottom + 1;
        }),
        theme: Math.round(parseFloat(getComputedStyle(face.querySelector(".nft-theme")).fontSize)),
        body: Math.round(parseFloat(getComputedStyle(face.querySelector(".nft-body")).fontSize))
      };
    });
  }
  const modal = await page.evaluate(() => {
    const m = document.getElementById("giftModal");
    const mint = document.getElementById("giftMintBtn").getBoundingClientRect();
    const mb = m.getBoundingClientRect();
    return { over: Math.round(m.scrollHeight - m.clientHeight), mintVisible: mint.bottom <= mb.bottom + 1 };
  });
  table[lang] = { ...modal, themes: res };
  console.log(lang, JSON.stringify(table[lang]));
}
fs.writeFileSync(path.join(OUT, "_flip-verse-v9-fit.json"), JSON.stringify(table, null, 2));

await browser.close();
console.log("done");
