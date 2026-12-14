#!/usr/bin/env python3
"""Stack element captures (header · mode bar · app main · tab bar) into one phone view.

The local Chromium's page.screenshot() can return the frame from before an
inner scroll, while element captures keep the scrolled content; the header,
the mode bar and the tab bar are siblings of the scroller, so they are captured
separately and stacked back in the order they sit on the phone.

    python3 tools/compose-shot.py out.png part1.png [part2.png ...]
"""
import sys
from PIL import Image

out = sys.argv[1]
parts = [Image.open(p).convert("RGB") for p in sys.argv[2:]]
width = max(p.width for p in parts)
height = sum(p.height for p in parts)
canvas = Image.new("RGB", (width, height), (255, 255, 255))
y = 0
for part in parts:
    canvas.paste(part, (0, y))
    y += part.height
canvas.save(out)
print("composed", out, canvas.size)
