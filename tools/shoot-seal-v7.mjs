/* =========================================================================
   SoulSync — tools/shoot-seal-v7.mjs
   Local-only screenshot pass for the sealed draw, third pass (2026-12-14):
   the back is a midnight velvet (indigo cloth, starlight, a faint weave), the
   sentence is set in the recorded Korean serif, the house name is a hallmark
   cut into the metal with the initials stamped at the foot, the grade is
   engraved instead of badged, the three stones are modern solitaires in plain
   bezels, and the press under the card is a slim ink panel. One shot per grade
   — GP, Ruby, Diamond — at 390×844, 2×.

   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8123 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-seal-v7.mjs http://127.0.0.1:8123

   It writes into ../../browser/ and closes the browser when it is done.
   ========================================================================= */
import { chromium } from "/workspace/scratch/promo/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8123";
const OUT = path.resolve(process.cwd(), "../../browser");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome";

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("pageerror:", e.message));

const pad2 = (n) => (n < 10 ? "0" : "") + n;
const dayKey = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() - (offset || 0));
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
};
const challenge = (id, days, sp) => {
  const checked = [];
  for (let i = days - 1; i >= 0; i -= 1) checked.push(dayKey(i));
  return {
    id, status: "claimed", round: 1, startedOn: dayKey(days + 1),
    joinedAt: dayKey(days + 1) + "T07:10:00.000Z", checkedDays: checked.sort(),
    days, sp, mode: "sp", claimedAt: dayKey(1) + "T21:05:00.000Z", bonus: sp
  };
};

const tiers = [
  { key: "gp", challenge: ["week", 7, 100], out: "soulsync-sealed-gp-v7.png" },
  { key: "ruby", challenge: ["fortnight", 14, 250], out: "soulsync-sealed-ruby-v7.png" },
  { key: "diamond", challenge: ["month", 30, 600], out: "soulsync-sealed-diamond-v7.png" }
];

for (const tier of tiers) {
  const [id, days, sp] = tier.challenge;
  const state = {
    version: 1,
    lang: "ko",
    mode: "catholic",
    routine: {},
    challenges: { [id]: challenge(id, days, sp) },
    nft: { cards: [], pending: [tier.key], serial: 0 }
  };
  await page.goto(BASE + "/index.html", { waitUntil: "load" });
  await page.evaluate((saved) => {
    localStorage.setItem("soulsync.v1", JSON.stringify(saved));
    localStorage.setItem("soulsync_welcome_seen", "1");
    localStorage.setItem("soulsync_mode_chosen", "catholic");
  }, state);
  await page.goto(BASE + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(700);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
    document.getElementById("attendOverlay")?.setAttribute("hidden", "");
  });
  await page.evaluate(() => { window.SoulSync.openPinGift(); });
  await page.waitForTimeout(400);
  await page.locator("#giftModeRandom").click();
  await page.waitForTimeout(700);
  // The jewel is a photograph, and the mark behind it is a masked image: wait
  // for both to decode before the capture.
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("#giftPreview .sealed-jewel-img"));
    await Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
    const mark = document.querySelector("#giftPreview .sealed-mark");
    if (mark) {
      const bg = getComputedStyle(mark).backgroundImage || "";
      const url = (bg.match(/url\("?([^")]+)"?\)/) || [])[1];
      if (url) await new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = url; });
    }
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const file = path.join(OUT, tier.out);
  await page.locator("#giftOverlay").screenshot({ path: file });
  console.log("saved", file);
  const box = await page.evaluate(() => {
    const q = (s) => document.querySelector("#giftPreview " + s);
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const card = q(".nft-sealed");
    const jewel = q(".sealed-jewel");
    const mark = q(".sealed-mark");
    const label = q(".sealed-label");
    const cs = mark ? getComputedStyle(mark) : null;
    const csImg = q(".sealed-jewel-img") ? getComputedStyle(q(".sealed-jewel-img")) : null;
    const c = card.getBoundingClientRect();
    return {
      card: r(card), jewel: r(jewel), mark: r(mark), label: r(label),
      jewelPct: jewel ? +(jewel.getBoundingClientRect().width / c.width * 100).toFixed(1) : null,
      markPct: mark ? +(mark.getBoundingClientRect().width / c.width * 100).toFixed(1) : null,
      markOpacity: cs ? cs.opacity : null,
      markTint: cs ? cs.backgroundColor : null,
      markMask: cs ? (cs.maskImage || cs.webkitMaskImage || "").slice(0, 60) : null,
      jewelZ: csImg ? csImg.zIndex : null,
      overflow: Math.round(card.scrollHeight - card.clientHeight)
    };
  });
  console.log(tier.key, JSON.stringify(box));
}

await browser.close();
console.log("done");
