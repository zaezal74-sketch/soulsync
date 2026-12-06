#!/usr/bin/env python3
"""Scan data.js for object literals that carry top-level ko/en keys.

Exports a numbered list (source order) so translations can be authored
against stable indices, and can inject zh/vi/ja back into the same literals.
"""
import json
import re
import sys


def scan_objects(src):
    """Return list of dicts: {start, end, text, keys, values}.

    start/end are offsets of the '{' and the matching '}'.
    """
    objs = []
    stack = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        if c in "\"'`":
            q = c
            i += 1
            while i < n:
                if src[i] == "\\":
                    i += 2
                    continue
                if src[i] == q:
                    break
                i += 1
            i += 1
            continue
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            i = n if j == -1 else j + 1
            continue
        if c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2)
            i = n if j == -1 else j + 2
            continue
        if c == "{":
            stack.append(i)
        elif c == "}":
            if stack:
                start = stack.pop()
                objs.append((start, i))
        i += 1
    return objs


def top_level_pairs(text):
    """Parse a JS object literal body (text includes braces) into key -> raw value text."""
    body = text[1:-1]
    pairs = {}
    i = 0
    n = len(body)
    depth = 0
    key = None
    key_start = None
    while i < n:
        c = body[i]
        if c in "\"'`":
            q = c
            i += 1
            while i < n:
                if body[i] == "\\":
                    i += 2
                    continue
                if body[i] == q:
                    break
                i += 1
            i += 1
            continue
        if c == "/" and i + 1 < n and body[i + 1] in "/*":
            if body[i + 1] == "/":
                j = body.find("\n", i)
                i = n if j == -1 else j + 1
            else:
                j = body.find("*/", i + 2)
                i = n if j == -1 else j + 2
            continue
        if depth == 0 and (c.isalpha() or c in "_$"):
            j = i
            while j < n and (body[j].isalnum() or body[j] in "_$"):
                j += 1
            word = body[i:j]
            k = j
            while k < n and body[k] in " \t\r\n":
                k += 1
            if k < n and body[k] == ":":
                # find value extent
                v = k + 1
                while v < n and body[v] in " \t\r\n":
                    v += 1
                ve = v
                d = 0
                while ve < n:
                    ch = body[ve]
                    if ch in "\"'`":
                        q = ch
                        ve += 1
                        while ve < n:
                            if body[ve] == "\\":
                                ve += 2
                                continue
                            if body[ve] == q:
                                break
                            ve += 1
                        ve += 1
                        continue
                    if ch in "{[(":
                        d += 1
                    elif ch in "}])":
                        if d == 0:
                            break
                        d -= 1
                    elif ch == "," and d == 0:
                        break
                    ve += 1
                pairs[word] = (v, ve)
                i = ve
                continue
            i = j
            continue
        if c in "{([":
            depth += 1
        elif c in "})]":
            depth -= 1
        i += 1
    return pairs


def decode_js_string(raw):
    """Decode a single- or double-quoted JS string literal (JSON-compatible escapes)."""
    raw = raw.strip()
    if not raw or raw[0] not in "\"'":
        return None
    q = raw[0]
    if raw[-1] != q:
        return None
    body = raw[1:-1]
    out = []
    i = 0
    while i < len(body):
        c = body[i]
        if c == "\\" and i + 1 < len(body):
            nxt = body[i + 1]
            table = {"n": "\n", "t": "\t", "r": "\r", "\\": "\\", "'": "'", '"': '"', "/": "/", "b": "\b", "f": "\f"}
            if nxt in table:
                out.append(table[nxt])
                i += 2
                continue
            if nxt == "u":
                out.append(chr(int(body[i + 2:i + 6], 16)))
                i += 6
                continue
            out.append(nxt)
            i += 2
            continue
        out.append(c)
        i += 1
    return "".join(out)


def entries(src):
    out = []
    for start, end in scan_objects(src):
        text = src[start:end + 1]
        body = text[1:-1]
        pairs = top_level_pairs(text)
        if "ko" not in pairs:
            continue
        ko = decode_js_string(body[pairs["ko"][0]:pairs["ko"][1]])
        if ko is None:
            continue
        en = decode_js_string(body[pairs["en"][0]:pairs["en"][1]]) if "en" in pairs else None
        line = src.count("\n", 0, start) + 1
        ctx = src[max(0, start - 90):start].replace("\n", " ")
        out.append({"start": start, "end": end, "line": line, "ko": ko, "en": en,
                    "has_en": "en" in pairs, "ctx": ctx})
    out.sort(key=lambda e: e["start"])
    return out


if __name__ == "__main__":
    src = open(sys.argv[1], encoding="utf-8").read()
    es = entries(src)
    mode = sys.argv[2] if len(sys.argv) > 2 else "list"
    if mode == "list":
        print(len(es))
        for i, e in enumerate(es):
            print("#%d L%d [%s]" % (i, e["line"], e["ctx"][-40:]))
