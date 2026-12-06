#!/usr/bin/env python3
# One-time migration used to add zh/vi/ja to every copy object in data.js;
# data.js is the single source of truth now, so the authored translation
# batches (tools/i18n/out-*.json) were removed once they were injected.
"""Merge authored translations and inject zh/vi/ja into data.js literals.

Usage: python3 tools/i18n_apply.py data.js
Reads tools/i18n/out-*.json (index -> [zh, vi, ja]) and rewrites data.js.
"""
import glob
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import i18n_scan as S  # noqa: E402


def load_out():
    out = {}
    for f in sorted(glob.glob(os.path.join(HERE, "i18n", "out-*.json"))):
        d = json.load(open(f, encoding="utf-8"))
        for k, v in d.items():
            i = int(k)
            if i in out:
                raise SystemExit("duplicate index %d in %s" % (i, f))
            if not isinstance(v, list) or len(v) != 3:
                raise SystemExit("bad value for %d in %s" % (i, f))
            out[i] = v
    return out


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "data.js")
    path = os.path.abspath(path)
    src = open(path, encoding="utf-8").read()
    es = S.entries(src)
    out = load_out()
    if len(out) != len(es):
        missing = [i for i in range(len(es)) if i not in out]
        extra = [i for i in out if i >= len(es)]
        raise SystemExit("count mismatch: entries=%d translated=%d missing=%s extra=%s"
                         % (len(es), len(out), missing[:10], extra[:10]))

    # Splice from the end so earlier offsets stay valid.
    edits = []
    for i, e in enumerate(es):
        text = src[e["start"]:e["end"] + 1]
        body = text[1:-1]
        pairs = S.top_level_pairs(text)
        if "en" not in pairs:
            raise SystemExit("entry %d has no en key" % i)
        en_v_start, en_v_end = pairs["en"]
        while en_v_end > en_v_start and body[en_v_end - 1] in " \t\r\n":
            en_v_end -= 1
        abs_end = e["start"] + 1 + en_v_end
        en_key_abs = e["start"] + 1 + en_v_start
        line_start = src.rfind("\n", 0, en_key_abs) + 1
        indent = src[line_start:en_key_abs]
        zh, vi, ja = (json.dumps(s, ensure_ascii=False) for s in out[i])
        if "\n" in text and indent.strip() == "":
            ins = ",\n%s zh: %s,\n%s vi: %s,\n%s ja: %s" % (indent, zh, indent, vi, indent, ja)
        else:
            ins = ", zh: %s, vi: %s, ja: %s" % (zh, vi, ja)
        edits.append((abs_end, ins))

    for pos, ins in sorted(edits, reverse=True):
        src = src[:pos] + ins + src[pos:]

    open(path, "w", encoding="utf-8").write(src)
    print("injected %d entries into %s" % (len(edits), path))


if __name__ == "__main__":
    main()
