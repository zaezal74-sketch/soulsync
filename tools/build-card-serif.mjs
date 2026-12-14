#!/usr/bin/env node
/* =========================================================================
   SoulSync — tools/build-card-serif.mjs
   Cuts assets/fonts/card-serif.woff2, the face the verse side of a card is set
   in (2026-12-14).

   Why it exists: a Korean phone pairs its `serif` with Latin only, so Korean
   set in a serif font-family fell through to the gothic and the word side read
   like a printed certificate. The app now carries its own myeongjo — Noto Serif
   CJK KR cut down to exactly the glyphs the word side can show in the five
   languages, so the verse is a fine serif on any phone, and the shared one-file
   preview carries it inside itself.

   What it does: boots the app in jsdom (the same way tests/gem-pin-cards.test.js
   does), opens the chooser for every theme in every language, reads every
   character the word side actually prints, adds the Latin a hallmark, a serial
   and a date need, and runs pyftsubset against the source face.

     node tools/build-card-serif.mjs [path/to/NotoSerifCJKkr-Regular.ttf]

   Rebuild it when a theme, a verse, a language or a hallmark label changes:
   a glyph outside the cut falls back to the phone's own serif, which is the
   gothic this file exists to avoid.
   ========================================================================= */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const require = createRequire(import.meta.url);
const { JSDOM } = require(path.join(ROOT, "node_modules/jsdom"));
const { koreanPhone } = require(path.join(ROOT, "tests/support/device-language"));

const SOURCE = process.argv[2] || "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.ttf";
const OUT = path.join(ROOT, "assets/fonts/card-serif.woff2");
const LANGS = ["ko", "en", "vi", "ja", "zh"];

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const html = read("index.html");
const scripts = ["data.js", "rosary.js", "coach.js", "pi-adapter.js", "app.js"].map(read);

const glyphs = new Set();

/* One boot per language: the chooser draws the word side of all eight themes,
   so clicking each tile reads every title, subtitle, verse, reference, date,
   hallmark and hint that language can put on the card. */
for (const lang of LANGS) {
  const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  koreanPhone(dom.window);
  dom.window.localStorage.setItem("soulsync_welcome_seen", "1");
  dom.window.localStorage.setItem("soulsync_mode_chosen", "catholic");
  dom.window.localStorage.setItem("soulsync.v1", JSON.stringify({
    mode: "catholic",
    lang,
    challenges: {
      week: { id: "week", status: "claimed", round: 1, checkedDays: [], days: 7, sp: 100, bonus: 100, claimedAt: "2026-12-10T10:00:00.000Z" }
    }
  }));
  scripts.forEach((code) => dom.window.eval(code));
  const S = dom.window.SoulSync;
  const doc = dom.window.document;
  S.setLanguage(lang);
  S.openPinGift();
  const themes = [...doc.querySelectorAll("#themeGrid [data-theme]")].map((t) => t.getAttribute("data-theme"));
  for (const key of themes) {
    doc.querySelector('#themeGrid [data-theme="' + key + '"]')
      .dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    const face = doc.querySelector("#giftPreview .nft-verse-face");
    if (!face) throw new Error(lang + "/" + key + ": the word side did not draw");
    for (const ch of face.textContent.replace(/\s/g, "")) glyphs.add(ch);
  }
  dom.window.close();
}

/* The Latin a card is signed with — the hallmark (GP · GOLD PIN, RUBY PIN,
   DIAMOND PIN), the house name, the serial, the maker's stamp and every digit a
   date and a reference can hold — plus the punctuation the layout draws.
   Latin and Vietnamese verses are included above; they cost a few KB. */
const SIGNATURE = "SOULSYNC GP·GOLDPINRUBYDIAMOND SS # 0123456789.,:-—◆✦☾↻‘’“”";
for (const ch of SIGNATURE) glyphs.add(ch);

const text = [...glyphs].sort().join("");
const listFile = path.join(HERE, ".card-serif-glyphs.txt");
fs.writeFileSync(listFile, text);
console.log("glyphs:", glyphs.size, "from", LANGS.join("/"));

if (!fs.existsSync(SOURCE)) {
  console.error("source face not found: " + SOURCE);
  process.exit(1);
}
try {
  execFileSync("pyftsubset", [
    SOURCE,
    "--text-file=" + listFile,
    "--output-file=" + OUT,
    "--flavor=woff2",
    "--layout-features=",
    "--no-hinting",
    "--name-IDs=1,2"
  ], { stdio: "inherit" });
} catch (err) {
  console.error("pyftsubset could not cut the face (it needs fontTools and brotli, e.g. `pip install brotli`):");
  throw err;
} finally {
  fs.rmSync(listFile, { force: true });
}
console.log("wrote " + path.relative(ROOT, OUT) + " (" + (fs.statSync(OUT).size / 1024).toFixed(1) + " KB)");
