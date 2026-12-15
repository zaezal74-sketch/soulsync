#!/usr/bin/env python3
"""SoulSync — tools/shoot-tabbar.py

Local-only screenshot pass for the bottom bar after its one step up
(2026-12-15: label 10 → 11px, weight 600 → 700, ink #6f6b78 → #665f70, glyph
19px in a 21px box, stroke 1.7 → 1.85). Shoots the bar itself as an element
capture, in all five languages and both modes, at 390×844 and 320×568, plus a
"before" strip rebuilt from the old numbers as an in-page override so the two
can sit side by side without touching git.

Starts nothing itself: point it at a running static server of this folder.

    python3 -m http.server 8199 -d projects/soulsync
    python3 tools/shoot-tabbar.py http://127.0.0.1:8199

Writes strips into ../../browser/ and the deliverable phone shot into
../../downloads/soulsync-tabbar-preview-390.png.
"""
import asyncio
import os
import sys

from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199"
CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome"
OUT = "/workspace/browser"
DOWN = "/workspace/downloads"

LANGS = ["ko", "en", "zh", "vi", "ja"]
MODES = ["catholic", "mind"]
PHONES = [(390, 844), (320, 568)]

SEED = """([lang, mode]) => {
  try {
    localStorage.setItem('soulsync_welcome_seen', '1');
    localStorage.setItem('soulsync_mode_chosen', '1');
    localStorage.setItem('soulsync.v1', JSON.stringify({lang: lang, mode: mode}));
  } catch (e) {}
}"""

# The bar exactly as it stood before 2026-12-15, as an override so the same page
# can be shot twice.
BEFORE = """
() => {
  const s = document.createElement('style');
  s.textContent = `
    :root { --tab-ink: #6f6b78; }
    .tab { font-size: 10px !important; font-weight: 600 !important; }
    .tab.is-active, .tab[aria-current="page"] { font-weight: 800 !important; }
    .tab svg { height: 20px !important; stroke-width: 1.7 !important; }
    .tab.is-active svg, .tab[aria-current="page"] svg { stroke-width: 2.05 !important; }
    @media (max-width: 360px) { .tab { font-size: 9.5px !important; } .tab svg { height: 20px !important; } }
  `;
  document.head.appendChild(s);
}
"""


async def shoot(page, path):
    """The bar as a crisp strip.

    An element screenshot of the bar itself comes back soft on this Chromium
    (the box sits on the very bottom edge of the viewport), while a capture of
    the whole phone frame is sharp — so the frame is captured and the bar's own
    strip is cut out of it at the device's 2×.
    """
    frame_path = path.replace("-after.png", "-frame.png").replace("-before.png", "-frame.png")
    await page.locator("#phoneFrame").screenshot(path=frame_path)
    box = await page.locator("#tabbar").bounding_box()
    img = Image.open(frame_path)
    dpr = img.width / await page.evaluate("() => innerWidth")
    top = int(round(box["y"] * dpr))
    img.crop((0, max(0, top), img.width, img.height)).save(path)


async def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(DOWN, exist_ok=True)
    strips = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME)
        for width, height in PHONES:
            ctx = await browser.new_context(viewport={"width": width, "height": height},
                                            device_scale_factor=2, is_mobile=True,
                                            has_touch=True, locale="ko-KR")
            page = await ctx.new_page()
            for lang in LANGS:
                for mode in MODES:
                    await page.goto(BASE + "/index.html")
                    await page.evaluate(SEED, [lang, mode])
                    await page.reload()
                    await page.wait_for_timeout(320)
                    # The home tab is the current one out of the box, so the
                    # shot already carries one violet tab; switching tabs by
                    # hand would also raise the attendance sheet over the bar.
                    await page.wait_for_timeout(200)
                    # Any sheet the app raised on start-up (the day's attendance
                    # bead, the day's card) is closed, so the bar is shot bare.
                    # The attendance overlay carries a blurred backdrop of its
                    # own, so leaving it open would blur the bar in the shot.
                    await page.evaluate("""() => {
                      document.querySelectorAll('.sheet-overlay').forEach((o) => { o.hidden = true; });
                      const a = document.getElementById('attendOverlay');
                      if (a && !a.hidden) a.hidden = true;
                    }""")
                    await page.wait_for_timeout(150)
                    path = f"{OUT}/tabbar-{width}-{lang}-{mode}-after.png"
                    await shoot(page, path)
                    strips[(width, lang, mode, "after")] = path
                    if width == 390 and lang == "ko" and mode == "catholic":
                        shot = f"{OUT}/tabbar-full-390-ko-catholic-after.png"
                        await page.locator("#phoneFrame").screenshot(path=shot)
                        strips[("phone",)] = shot
                        await page.evaluate(BEFORE)
                        await page.wait_for_timeout(260)
                        await page.locator("#phoneFrame").screenshot(path=f"{OUT}/tabbar-full-390-ko-catholic-before.png")
                        await shoot(page, f"{OUT}/tabbar-390-ko-catholic-before.png")
                        strips[(390, "ko", "catholic", "before")] = f"{OUT}/tabbar-390-ko-catholic-before.png"
                        strips[("phone_before",)] = f"{OUT}/tabbar-full-390-ko-catholic-before.png"
            await ctx.close()
        await browser.close()

    # ---- the deliverable: the phone at 390×844 with the bar in view --------
    phone = Image.open(strips[("phone",)]).convert("RGB")
    phone.save(f"{DOWN}/soulsync-tabbar-preview-390.png")
    print("wrote", f"{DOWN}/soulsync-tabbar-preview-390.png", phone.size)

    # ---- before / after strips, one under the other ------------------------
    FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"

    def label(width, text, pad=14):
        bar = Image.new("RGB", (width + 2 * pad, 36), (247, 245, 250))
        d = ImageDraw.Draw(bar)
        try:
            font = ImageFont.truetype(FONT, 16)
        except Exception:
            font = ImageFont.load_default()
        d.text((pad, 10), text, fill=(70, 62, 92), font=font)
        return bar

    before_img = Image.open(strips[(390, "ko", "catholic", "before")]).convert("RGB")
    after_img = Image.open(strips[(390, "ko", "catholic", "after")]).convert("RGB")
    ba = []
    ba.append(label(before_img.width, "before — 10px / 600 · glyph 18px · stroke 1.7 · ink #6f6b78"))
    ba.append(before_img)
    ba.append(label(after_img.width, "after — 11px / 700 · glyph 19px · stroke 1.85 · ink #665f70"))
    ba.append(after_img)
    width = max(i.width for i in ba)
    height = sum(i.height for i in ba)
    sheet = Image.new("RGB", (width, height), (255, 255, 255))
    y = 0
    for part in ba:
        sheet.paste(part, ((width - part.width) // 2, y))
        y += part.height
    sheet.save(f"{DOWN}/soulsync-tabbar-before-after-390.png")
    print("wrote", f"{DOWN}/soulsync-tabbar-before-after-390.png", sheet.size)

    # ---- five languages, both widths, one sheet ----------------------------
    # Column per phone width, row per language: the reader's eye can compare a
    # label against itself at 390px and 320px without hunting.
    pad = 12
    picks = [(lang, {w: Image.open(strips[(w, lang, "catholic", "after")]).convert("RGB") for w in (390, 320)}) for lang in LANGS]
    colw = max(img.width for _, pair in picks for img in pair.values()) + 2 * pad
    rowh = 30 + max(img.height for _, pair in picks for img in pair.values()) + pad
    sheet = Image.new("RGB", (colw * 2, rowh * len(picks)), (250, 249, 252))
    d = ImageDraw.Draw(sheet)
    try:
        capfont = ImageFont.truetype(FONT, 16)
    except Exception:
        capfont = ImageFont.load_default()
    for row, (lang, pair) in enumerate(picks):
        for col, w in enumerate((390, 320)):
            x = col * colw + pad
            y = row * rowh
            sheet.paste(pair[w], (x, y + 30))
    # Captions last, so a taller strip can never paint over the next row's.
    for row, (lang, pair) in enumerate(picks):
        for col, w in enumerate((390, 320)):
            x = col * colw + pad
            y = row * rowh
            d.text((x, y + 9), f"{lang} · {w}px", fill=(70, 62, 92), font=capfont)
    sheet.save(f"{DOWN}/soulsync-tabbar-5lang-390-320.png")
    print("wrote", f"{DOWN}/soulsync-tabbar-5lang-390-320.png", sheet.size)

    # ---- the two modes, one beside the other, at 390px --------------------
    pairs = [(lang, {m: Image.open(strips[(390, lang, m, "after")]).convert("RGB") for m in ("catholic", "mind")}) for lang in LANGS]
    colw = max(img.width for _, pair in pairs for img in pair.values()) + 2 * pad
    rowh = 30 + max(img.height for _, pair in pairs for img in pair.values()) + pad
    sheet = Image.new("RGB", (colw * 2, rowh * len(pairs)), (250, 249, 252))
    d = ImageDraw.Draw(sheet)
    for row, (lang, pair) in enumerate(pairs):
        for col, m in enumerate(("catholic", "mind")):
            sheet.paste(pair[m], (col * colw + pad, row * rowh + 30))
    for row, (lang, pair) in enumerate(pairs):
        for col, m in enumerate(("catholic", "mind")):
            d.text((col * colw + pad, row * rowh + 9), f"{lang} · {m} · 390px",
                   fill=(70, 62, 92), font=capfont)
    sheet.save(f"{DOWN}/soulsync-tabbar-2mode-390.png")
    print("wrote", f"{DOWN}/soulsync-tabbar-2mode-390.png", sheet.size)


asyncio.run(main())
