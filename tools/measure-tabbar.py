#!/usr/bin/env python3
"""SoulSync — tools/measure-tabbar.py

Measures the bottom bar the way a reader sees it: every one of the six tabs, in
all five languages, in both modes, at 390×844 and 320×568. For each tab it
records the label's own box, how much text had to be clipped (scrollWidth vs
clientWidth), whether the line folded in two (height vs line-height), the
computed type size, weight and ink, and the glyph's stroke width, so a change
to .tab / .tab svg can be checked against real pixels rather than assumed.

    python3 -m http.server 8199 -d projects/soulsync &
    python3 tools/measure-tabbar.py http://127.0.0.1:8199 before
"""
import asyncio
import json
import sys

from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8199"
TAG = sys.argv[2] if len(sys.argv) > 2 else "shot"
CHROME = "/workspace/.cache/ms-playwright/chromium-1140/chrome-linux/chrome"

LANGS = ["ko", "en", "zh", "vi", "ja"]
MODES = ["mind", "catholic"]
PHONES = [(390, 844), (320, 568)]

MEASURE = """
() => {
  const tabs = [...document.querySelectorAll('#tabbar .tab')];
  const bar = document.getElementById('tabbar');
  const out = tabs.map((t) => {
    const span = t.querySelector('span:not(.tab-ico)');
    const svg = t.querySelector('svg');
    const cs = getComputedStyle(t);
    const ss = span ? getComputedStyle(span) : null;
    const lineH = ss ? parseFloat(ss.lineHeight) || parseFloat(ss.fontSize) * 1.3 : 0;
    const box = span ? span.getBoundingClientRect() : null;
    return {
      tab: t.getAttribute('data-tab'),
      label: span ? span.textContent.trim() : '',
      tabW: +t.getBoundingClientRect().width.toFixed(2),
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      color: cs.color,
      svgStroke: svg ? +getComputedStyle(svg).strokeWidth.replace('px','') : null,
      svgBox: svg ? [+svg.getBoundingClientRect().width.toFixed(2), +svg.getBoundingClientRect().height.toFixed(2)] : null,
      labelW: box ? +box.width.toFixed(2) : null,
      scrollW: span ? span.scrollWidth : null,
      clientW: span ? span.clientWidth : null,
      clipped: span ? span.scrollWidth > span.clientWidth + 1 : null,
      lineH: +lineH.toFixed(2),
      spanH: span ? +span.getBoundingClientRect().height.toFixed(2) : null,
      lines: span ? Math.round(span.getBoundingClientRect().height / lineH) : null,
      tabH: +t.getBoundingClientRect().height.toFixed(2),
    };
  });
  const barBox = bar.getBoundingClientRect();
  return {
    tabs: out,
    barH: +barBox.height.toFixed(2),
    barW: +barBox.width.toFixed(2),
    docOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    barOverflowX: bar.scrollWidth - bar.clientWidth,
    barScrollW: bar.scrollWidth,
    barClientW: bar.clientWidth,
  };
}
"""


async def main():
    report = {}
    problems = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME)
        for width, height in PHONES:
            ctx = await browser.new_context(viewport={"width": width, "height": height},
                                            device_scale_factor=2, is_mobile=True, has_touch=True,
                                            locale="ko-KR")
            page = await ctx.new_page()
            for lang in LANGS:
                for mode in MODES:
                    await page.goto(BASE + "/index.html")
                    await page.evaluate(
                        """([lang, mode]) => {
                          try {
                            localStorage.setItem('soulsync_welcome_seen', '1');
                            localStorage.setItem('soulsync_mode_chosen', '1');
                            localStorage.setItem('soulsync.v1', JSON.stringify({lang: lang, mode: mode}));
                          } catch (e) {}
                        }""",
                        [lang, mode],
                    )
                    await page.reload()
                    await page.wait_for_timeout(320)
                    data = await page.evaluate(MEASURE)
                    key = f"{width}x{height}/{lang}/{mode}"
                    report[key] = data
                    worst_clip = max((t["scrollW"] - t["clientW"]) for t in data["tabs"])
                    max_lines = max(t["lines"] for t in data["tabs"])
                    if worst_clip > 1 or max_lines > 1 or data["barOverflowX"] > 0 or data["docOverflowX"] > 0:
                        problems.append((key, worst_clip, max_lines,
                                         data["barOverflowX"], data["docOverflowX"],
                                         [t["label"] for t in data["tabs"] if t["clipped"] or t["lines"] > 1]))
            await ctx.close()
        await browser.close()

    path = f"/workspace/browser/tabbar-measure-{TAG}.json"
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)

    print(f"== {TAG} ==")
    sample = report["390x844/ko/catholic"]
    print("390x844 ko/catholic: bar h %.1f, tab h %.1f, tab w %.1f, font %s/%s, ink %s, stroke %s, glyph %s"
          % (sample["barH"], sample["tabs"][0]["tabH"], sample["tabs"][0]["tabW"],
             sample["tabs"][0]["fontSize"], sample["tabs"][0]["fontWeight"],
             sample["tabs"][0]["color"], sample["tabs"][0]["svgStroke"], sample["tabs"][0]["svgBox"]))
    # widest label per phone/language, as a share of its column
    print("\nlabel width / column width (clip = scrollW-clientW):")
    for width, height in PHONES:
        for lang in LANGS:
            for mode in MODES:
                d = report[f"{width}x{height}/{lang}/{mode}"]
                w = max(d["tabs"], key=lambda t: (t["labelW"] or 0))
                clip = max(t["scrollW"] - t["clientW"] for t in d["tabs"])
                print("  %dx%d %-2s %-8s %-11s %5.1f/%5.1f clip %+d  lines %d  bar %s/%s"
                      % (width, height, lang, mode, w["label"] + "'",
                         w["labelW"] or 0, w["tabW"], clip,
                         max(t["lines"] for t in d["tabs"]),
                         d["barScrollW"], d["barClientW"]))
    print("\nproblems:", len(problems))
    for pr in problems:
        print("  ", pr)
    print("json:", path)


asyncio.run(main())
