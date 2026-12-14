#!/usr/bin/env python3
"""SoulSync — tools/build-preview.py

Builds soulsync-preview.html, the one-file copy of the app that can be sent in
a chat and opened without a server: index.html with styles.css and the local
scripts inlined in place, and the local photographs and the theme
drawings carried inside as data URIs. Remote <script src="https://..."> tags
stay as they are.

    python3 tools/build-preview.py
"""
import base64
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def read(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as fh:
        return fh.read()


def data_uri(name, mime):
    with open(os.path.join(ROOT, name), "rb") as fh:
        return "data:%s;base64,%s" % (mime, base64.b64encode(fh.read()).decode("ascii"))


def main():
    html = read("index.html")

    def style_tag(match):
        css = read(match.group(1))
        # The home hero's photographs are the local images the CSS points at,
        # one per time of day, and the house mark the sealed card etches behind
        # its stone; a shared single file has no assets folder beside it, so
        # they travel inside the stylesheet as data URIs.
        for name, mime in (("hero-morning.webp", "image/webp"),
                           ("hero-day.webp", "image/webp"),
                           ("hero-evening.webp", "image/webp"),
                           ("soulsync-mark.png", "image/png")):
            css = css.replace('url("assets/%s")' % name,
                              'url("%s")' % data_uri("assets/" + name, mime))
        # The two faces the cards are set in (2026-12-14): the serif of the
        # sealed card's one sentence, and the myeongjo the word side is set in.
        # A shared single file has no assets folder beside it, and without
        # them the Korean would fall back to the phone's gothic.
        for font, mime in (("sealed-label.woff", "font/woff"),
                           ("card-serif.woff2", "font/woff2")):
            css = css.replace('url("assets/fonts/%s")' % font,
                              'url("%s")' % data_uri("assets/fonts/" + font, mime))
        return "<style>\n%s\n</style>" % css.rstrip()

    html = re.sub(r'<link rel="stylesheet" href="([^"]+\.css)" />', style_tag, html)

    def script_tag(match):
        js = read(match.group(1))
        return "<script>\n%s\n</script>" % js.rstrip()

    html = re.sub(r'<script src="([^"/]+\.js)"></script>', script_tag, html)

    # The theme drawings (five from 2026-12-13, three more on 2026-12-14) and
    # the three stones a sealed card is set with (2026-12-14) are named in
    # data.js and app.js, so they are inlined by path once the scripts are in
    # place: the shared single file has no assets folder beside it.
    cards_dir = os.path.join(ROOT, "assets", "cards")
    for name in sorted(os.listdir(cards_dir)):
        if name.endswith(".jpg"):
            html = html.replace("assets/cards/" + name,
                                data_uri("assets/cards/" + name, "image/jpeg"))

    out = os.path.join(ROOT, "soulsync-preview.html")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(html)
    print("wrote %s (%d bytes)" % (out, len(html.encode("utf-8"))))


if __name__ == "__main__":
    main()
