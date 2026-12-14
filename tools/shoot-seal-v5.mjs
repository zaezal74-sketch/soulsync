/* =========================================================================
   SoulSync — tools/shoot-seal-v5.mjs
   Local-only screenshot pass for the sealed draw's stone (2026-12-14): the
   crescent is gone and each grade sets its own jewel in the card back. One
   shot per grade — GP, Ruby, Diamond — at 390×844, 2×.

   Starts nothing itself: point it at a running static server of this folder.

     python3 -m http.server 8123 -d projects/soulsync
     LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
       node tools/shoot-seal-v5.mjs http://127.0.0.1:8123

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
  { key: "gp", challenge: ["week", 7, 100], out: "soulsync-sealed-gp-v5.png" },
  { key: "ruby", challenge: ["fortnight", 14, 250], out: "soulsync-sealed-ruby-v5.png" },
  { key: "diamond", challenge: ["month", 30, 600], out: "soulsync-sealed-diamond-v5.png" }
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
  await page.evaluate(() => {
    document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
    document.getElementById("attendOverlay")?.setAttribute("hidden", "");
  });
  await page.evaluate(() => { window.SoulSync.openPinGift(); });
  await page.waitForTimeout(400);
  await page.locator("#giftModeRandom").click();
  await page.waitForTimeout(700);
  // The jewel is a photograph: wait for it to decode before the capture.
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("#giftPreview .sealed-jewel-img"));
    await Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
  });
  await page.waitForTimeout(300);
  const file = path.join(OUT, tier.out);
  await page.locator("#giftOverlay").screenshot({ path: file });
  console.log("saved", file);
  const box = await page.evaluate(() => {
    const card = document.querySelector("#giftPreview .nft-sealed");
    const jewel = document.querySelector("#giftPreview .sealed-jewel");
    const label = document.querySelector("#giftPreview .sealed-label");
    const r = (el) => { const b = el.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
    const c = card.getBoundingClientRect();
    return { card: r(card), jewel: jewel ? r(jewel) : null, label: r(label), overflow: Math.round(card.scrollHeight - card.clientHeight) };
  });
  console.log(tier.key, JSON.stringify(box));
}

await browser.close();
console.log("done");
