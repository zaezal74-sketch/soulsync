#!/usr/bin/env python3
"""SoulSync — tools/shoot-verse-v10.py

Local-only screenshot pass for the word side of a card, fifth pass
(2026-12-14, evening), plus the shelf toggle and the solidarity card.

The reader turned the card over on their phone and asked for the word side to
be read more darkly and cleanly ("뒷부분 글씨를 좀 진하게 또렷히 해줘야겠어").
This pass measures the ink every line of the word side actually composites to
on the paper, and shoots the same faces before and after the change — in the
chooser (200px card), in the detail view, the routine tab's shelf both
collapsed and open, and the global-care card — at a 390×844 phone, 2×.

Starts nothing itself: point it at a running static server of this folder.

    python3 -m http.server 8199 -d projects/soulsync
    LD_LIBRARY_PATH=/workspace/scratch/sysroot/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/scratch/chromedeps/root/lib/x86_64-linux-gnu \
      python3 tools/shoot-verse-v10.py http://127.0.0.1:8199 before

Writes into ../../browser/ and closes the browser when it is done.
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199"
TAG = sys.argv[2] if len(sys.argv) > 2 else "shot"
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "browser"))
os.makedirs(OUT, exist_ok=True)
CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome"

INK = """
(sel) => {
  const face = document.querySelector(sel + " .nft-verse-face");
  if (!face) return null;
  const lines = {
    brand: ".nft-brand", serial: ".nft-serial", theme: ".nft-theme",
    subtitle: ".nft-subtitle", body: ".nft-body", ref: ".nft-line",
    hall: ".nft-hall-name", meta: ".nft-foot-meta", hint: ".nft-flip-hint"
  };
  const rows = {};
  for (const [k, s] of Object.entries(lines)) {
    const el = face.querySelector(s);
    if (!el) { rows[k] = null; continue; }
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    rows[k] = {
      color: cs.color, weight: cs.fontWeight,
      size: +parseFloat(cs.fontSize).toFixed(1),
      shadow: cs.textShadow === "none" ? "" : cs.textShadow,
      w: Math.round(b.width), h: Math.round(b.height)
    };
  }
  const fb = face.getBoundingClientRect();
  return { card: { w: Math.round(fb.width), h: Math.round(fb.height) }, rows };
}
"""


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME)
        page = await browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page.on("pageerror", lambda e: print("pageerror:", e))

        await page.goto(BASE + "/tools/seed-preview.html", wait_until="load")
        await page.wait_for_url("**/index.html", timeout=10000)
        await page.wait_for_timeout(900)
        await page.evaluate("""async () => {
          document.getElementById("welcomeOverlay")?.setAttribute("hidden", "");
          document.getElementById("attendOverlay")?.setAttribute("hidden", "");
          await document.fonts.ready;
        }""")

        async def shot(locator, name):
            path = os.path.join(OUT, name)
            await locator.screenshot(path=path)
            print("saved", path)

        # ---------------------------------------------------- the routine tab
        await page.evaluate("""() => document.querySelector('.tab[data-tab="routine"]').click()""")
        await page.wait_for_timeout(600)
        shelf_state = await page.evaluate("""() => {
          const head = document.querySelector(".collection-head");
          const strip = document.getElementById("collectionStrip");
          const card = document.getElementById("collectionCard");
          const toggle = document.getElementById("collectionToggle");
          const b = card.getBoundingClientRect();
          return {
            headText: head ? head.innerText.replace(/\\s+/g, " ").trim() : null,
            toggle: !!toggle,
            expanded: toggle ? toggle.getAttribute("aria-expanded") : null,
            stripHidden: strip ? strip.hidden : null,
            stripH: strip ? Math.round(strip.getBoundingClientRect().height) : null,
            cardH: Math.round(b.height),
            cardTop: Math.round(b.top)
          };
        }""")
        print("shelf-collapsed", json.dumps(shelf_state, ensure_ascii=False))
        await shot(page.locator("#collectionCard"), f"soulsync-shelf-collapsed-{TAG}.png")

        # the SP card and the gem card, folded and open
        for cid, name in [("spCard", "sp"), ("gemCard", "gem")]:
            folded = await page.evaluate("""(cid) => {
              const c = document.getElementById(cid);
              const t = c.querySelector(".card-fold");
              const b = c.getBoundingClientRect();
              return {
                h: Math.round(b.height),
                text: t.innerText.replace(/\\s+/g, " ").trim(),
                expanded: t.getAttribute("aria-expanded"),
                panelHidden: t.getAttribute("aria-controls")
                  ? document.getElementById(t.getAttribute("aria-controls")).hidden : null
              };
            }""", cid)
            print(name + "-folded", json.dumps(folded, ensure_ascii=False))
            await shot(page.locator("#" + cid), f"soulsync-{name}-folded-{TAG}.png")
            await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
            await page.wait_for_timeout(420)
            opened = await page.evaluate("""(cid) => {
              const c = document.getElementById(cid);
              const t = c.querySelector(".card-fold");
              const b = c.getBoundingClientRect();
              return {
                h: Math.round(b.height),
                expanded: t.getAttribute("aria-expanded"),
                panelHidden: document.getElementById(t.getAttribute("aria-controls")).hidden
              };
            }""", cid)
            print(name + "-open", json.dumps(opened))
            await shot(page.locator("#" + cid), f"soulsync-{name}-open-{TAG}.png")
            await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
            await page.wait_for_timeout(300)

        # the whole first screen with all three folded
        await page.evaluate("""() => document.getElementById("view-routine").scrollIntoView({block: "start"})""")
        await page.wait_for_timeout(300)
        await shot(page, f"soulsync-routine-top-{TAG}.png")

        # and with all three open, to see the accordion
        for cid in ["spCard", "gemCard", "collectionCard"]:
            await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
            await page.wait_for_timeout(220)
        await page.evaluate("""() => document.getElementById("view-routine").scrollIntoView({block: "start"})""")
        await page.wait_for_timeout(300)
        await shot(page, f"soulsync-routine-open-{TAG}.png")
        for cid in ["spCard", "gemCard", "collectionCard"]:
            await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
            await page.wait_for_timeout(150)

        # open it the way a reader would
        opened = None
        if await page.query_selector("#collectionToggle"):
            await page.evaluate("""() => document.getElementById("collectionToggle").click()""")
            await page.wait_for_timeout(420)
            opened = await page.evaluate("""() => {
              const strip = document.getElementById("collectionStrip");
              const card = document.getElementById("collectionCard");
              const toggle = document.getElementById("collectionToggle");
              return {
                expanded: toggle.getAttribute("aria-expanded"),
                stripHidden: strip.hidden,
                stripH: Math.round(strip.getBoundingClientRect().height),
                minis: strip.querySelectorAll(".mini-card").length,
                cardH: Math.round(card.getBoundingClientRect().height)
              };
            }""")
            print("shelf-open", json.dumps(opened, ensure_ascii=False))
            await shot(page.locator("#collectionCard"), f"soulsync-shelf-open-{TAG}.png")

        # ------------------------------------------- the global care card
        solid = await page.evaluate("""() => {
          const c = document.querySelector(".solidarity-card");
          const b = c.getBoundingClientRect();
          const n = c.querySelector(".solid-count");
          const nb = n.getBoundingClientRect();
          return {
            cardH: Math.round(b.height),
            countSize: getComputedStyle(n).fontSize,
            countH: Math.round(nb.height),
            pad: getComputedStyle(c).padding,
            text: c.innerText.replace(/\\s+/g, " ").trim()
          };
        }""")
        print("solidarity", json.dumps(solid, ensure_ascii=False))
        await shot(page.locator(".solidarity-card"), f"soulsync-solidarity-{TAG}.png")
        await page.evaluate("""() => document.querySelector(".solidarity-card").scrollIntoView({block: "center"})""")
        await page.wait_for_timeout(350)
        await shot(page, f"soulsync-solidarity-screen-{TAG}.png")

        # ---------------------------------------------- the chooser's small card
        await page.evaluate("""() => document.getElementById("gemGiftBtn").click()""")
        await page.wait_for_timeout(650)
        await page.evaluate("""() => document.getElementById("giftModeDirect")?.click()""")
        await page.wait_for_timeout(350)
        await page.evaluate("""() => document.querySelector('#themeGrid [data-theme="gratitude"]')?.click()
                                    || document.querySelector('#themeGrid [data-theme="comfort"]')?.click()""")
        await page.wait_for_timeout(400)
        for _ in range(3):
            flipped = await page.evaluate("""() => document.querySelector("#giftPreview .nft-stage")?.getAttribute("data-flipped")""")
            if flipped == "true":
                break
            await page.evaluate("""() => document.querySelector("#giftPreview .nft-flip")?.click()""")
            await page.wait_for_timeout(800)
        print("chooser-ink", json.dumps(await page.evaluate(INK, "#giftPreview"), ensure_ascii=False))
        await shot(page.locator("#giftPreview .nft-stage"), f"soulsync-verse-v10-chooser-{TAG}.png")
        await shot(page.locator("#giftOverlay"), f"soulsync-verse-v10-chooser-screen-{TAG}.png")
        fit = await page.evaluate("""() => {
          const m = document.getElementById("giftModal");
          const face = document.querySelector("#giftPreview .nft-verse-face");
          const mint = document.getElementById("giftMintBtn").getBoundingClientRect();
          const mb = m.getBoundingClientRect();
          return {
            modalOver: Math.round(m.scrollHeight - m.clientHeight),
            faceOver: Math.round(face.scrollHeight - face.clientHeight),
            mintVisible: mint.bottom <= mb.bottom + 1 && mint.top >= mb.top - 1
          };
        }""")
        print("chooser-fit", json.dumps(fit))
        await page.evaluate("""() => document.getElementById("giftClose").click()""")
        await page.wait_for_timeout(300)

        # --------------------------------------------------------- the detail view
        await page.evaluate("""() => document.querySelector('.collection-strip [data-card="comfort-gp-1"]')?.click()""")
        await page.wait_for_timeout(650)
        for _ in range(3):
            flipped = await page.evaluate("""() => document.querySelector("#cardviewSheet .nft-stage")?.getAttribute("data-flipped")""")
            if flipped == "true":
                break
            await page.evaluate("""() => document.querySelector("#cardviewSheet .nft-flip")?.click()""")
            await page.wait_for_timeout(850)
        print("detail-ink", json.dumps(await page.evaluate(INK, "#cardviewSheet"), ensure_ascii=False))
        await shot(page.locator("#cardviewSheet .nft-stage"), f"soulsync-verse-v10-detail-{TAG}.png")
        await page.evaluate("""() => document.getElementById("cardviewClose").click()""")
        await page.wait_for_timeout(300)

        # ------------------------- every language, every theme: does it still fit
        table = {}
        for lang in ["ko", "en", "vi", "ja", "zh"]:
            await page.evaluate("""(l) => { window.SoulSync.setLanguage(l); document.getElementById("gemGiftBtn").click(); }""", lang)
            await page.wait_for_timeout(500)
            await page.evaluate("""() => document.getElementById("giftModeDirect")?.click()""")
            await page.wait_for_timeout(400)
            res = {}
            for key in ["comfort", "peace", "hope"]:
                await page.evaluate("""(k) => document.querySelector('#themeGrid [data-theme="' + k + '"]')?.click()""", key)
                await page.wait_for_timeout(240)
                res[key] = await page.evaluate("""() => {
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
                }""")
            modal = await page.evaluate("""() => {
              const m = document.getElementById("giftModal");
              const mint = document.getElementById("giftMintBtn").getBoundingClientRect();
              const mb = m.getBoundingClientRect();
              return { over: Math.round(m.scrollHeight - m.clientHeight), mintVisible: mint.bottom <= mb.bottom + 1 };
            }""")
            table[lang] = {**modal, "themes": res}
            print(lang, json.dumps(table[lang], ensure_ascii=False))
            await page.evaluate("""() => document.getElementById("giftClose").click()""")
            await page.wait_for_timeout(300)
        with open(os.path.join(OUT, f"_verse-v10-fit-{TAG}.json"), "w") as fh:
            json.dump(table, fh, ensure_ascii=False, indent=2)

        await browser.close()
        print("done")


asyncio.run(main())
