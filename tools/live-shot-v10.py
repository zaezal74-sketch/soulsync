#!/usr/bin/env python3
"""SoulSync — tools/live-shot-v10.py

Live screenshots at a 390×844 phone, 2×, of the four places the app is
published, with the one demo save the local preview seeder writes — three
stones, a card of each grade — so the shelf and the accordions have something
in them.

    LD_LIBRARY_PATH=… python3 tools/live-shot-v10.py after

The save is read out of tools/seed-preview.html on a local server first, then
poured into each live origin's localStorage before the app is loaded.
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

LOCAL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199"
TAG = sys.argv[2] if len(sys.argv) > 2 else "after"
ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "browser"))
os.makedirs(OUT, exist_ok=True)
CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome"

SITES = [
    ("sandy", "https://soulsync-sandy.vercel.app/", True),
    ("main", "https://soulsync-main.vercel.app/", True),
    ("ghsoulsync", "https://zaezal74-sketch.github.io/soulsync/", False),
    ("ghroot", "https://zaezal74-sketch.github.io/", False),
]


async def seed_state(browser):
    page = await browser.new_page()
    await page.goto(LOCAL + "/tools/seed-preview.html", wait_until="load")
    await page.wait_for_timeout(1200)
    state = await page.evaluate("""() => localStorage.getItem("soulsync.v1")""")
    await page.close()
    if not state:
        raise SystemExit("no seed state")
    return state


async def shoot(browser, name, url, full):
    page = await browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    await page.goto(url, wait_until="load")
    await page.evaluate(
        """(s) => {
          localStorage.setItem("soulsync.v1", s);
          localStorage.setItem("soulsync_welcome_seen", "1");
          localStorage.setItem("soulsync_mode_chosen", "catholic");
        }""", state_seed[0])
    await page.goto(url + "?v=" + TAG, wait_until="load")
    await page.wait_for_timeout(1500)

    async def shot(loc, fname):
        """A page shot, or the shot of one element taken out of the page's own
        surface: an element capture on these hosts needs a beyond-viewport
        surface that crashes the renderer here, so the box is clipped instead."""
        p = os.path.join(OUT, fname)
        if hasattr(loc, "bounding_box"):
            await loc.scroll_into_view_if_needed()
            await page.wait_for_timeout(120)
            box = await loc.bounding_box()
            await page.screenshot(path=p, clip=box, animations="disabled")
        else:
            await page.screenshot(path=p, animations="disabled")
        return p

    info = {}
    await shot(page, f"soulsync-live-{TAG}-{name}-home.png")
    print(name, "home shot ok")
    await page.evaluate("""() => document.querySelector('.tab[data-tab="routine"]').click()""")
    await page.wait_for_timeout(700)
    info["folded"] = await page.evaluate("""() => {
      const g = (id) => { const c = document.getElementById(id); return c ? Math.round(c.getBoundingClientRect().height) : null; };
      const t = (id) => document.getElementById(id).getAttribute("aria-expanded");
      return { sp: g("spCard"), gem: g("gemCard"), shelf: g("collectionCard"),
               spOpen: t("spToggle"), gemOpen: t("gemToggle"), shelfOpen: t("collectionToggle"),
               solid: Math.round(document.querySelector(".solidarity-card").getBoundingClientRect().height) };
    }""")
    print(name, "folded", json.dumps(info["folded"]))
    await shot(page, f"soulsync-live-{TAG}-{name}-routine-top.png")

    # each accordion, opened
    for cid, key in [("spCard", "sp"), ("gemCard", "gem"), ("collectionCard", "shelf")]:
        await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
        await page.wait_for_timeout(400)
        await shot(page.locator("#" + cid), f"soulsync-live-{TAG}-{name}-{key}-open.png")
        await page.evaluate("""(cid) => document.getElementById(cid).querySelector(".card-fold").click()""", cid)
        await page.wait_for_timeout(250)

    # the word side of a kept card, from the detail view
    await page.evaluate("""() => document.getElementById("collectionToggle").click()""")
    await page.wait_for_timeout(400)
    await page.evaluate("""() => document.querySelector('.collection-strip [data-card]').click()""")
    await page.wait_for_timeout(800)
    for _ in range(3):
        flipped = await page.evaluate("""() => document.querySelector("#cardviewSheet .nft-stage")?.getAttribute("data-flipped")""")
        if flipped == "true":
            break
        await page.evaluate("""() => document.querySelector("#cardviewSheet .nft-flip")?.click()""")
        await page.wait_for_timeout(900)
    await shot(page.locator("#cardviewOverlay"), f"soulsync-live-{TAG}-{name}-verse.png")
    info["verse"] = await page.evaluate("""() => {
      const f = document.querySelector("#cardviewSheet .nft-verse-face");
      const cs = (s) => { const el = f.querySelector(s); return el ? getComputedStyle(el).color : null; };
      return { flipped: document.querySelector("#cardviewSheet .nft-stage").getAttribute("data-flipped"),
               brand: cs(".nft-brand"), body: cs(".nft-body"), ref: cs(".nft-line"),
               meta: cs(".nft-foot-meta"), hint: cs(".nft-flip-hint") };
    }""")
    print(name, "verse", json.dumps(info["verse"]))
    await page.evaluate("""() => document.getElementById("cardviewClose").click()""")
    await page.wait_for_timeout(400)

    # the global-care card, in place
    await page.evaluate("""() => document.querySelector(".solidarity-card").scrollIntoView({block: "center"})""")
    await page.wait_for_timeout(350)
    await shot(page, f"soulsync-live-{TAG}-{name}-solidarity.png")

    if errs:
        print(name, "PAGE ERRORS", errs)
    await page.close()


state_seed = [None]


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=["--disable-gpu", "--disable-software-rasterizer"])
        state_seed[0] = await seed_state(browser)
        for name, url, full in SITES:
            if ONLY and name not in ONLY:
                continue
            for attempt in (1, 2):  # a renderer that dies once is given one more go
                try:
                    await shoot(browser, name, url, full)
                    break
                except Exception as exc:
                    print(name, "FAILED attempt", attempt, repr(exc))
        await browser.close()


asyncio.run(main())
