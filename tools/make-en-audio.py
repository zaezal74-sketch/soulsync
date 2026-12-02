#!/usr/bin/env python3
"""SoulSync — tools/make-en-audio.py

Regenerates the recorded English prayer voices in audio/en-male/ and
audio/en-female/ from the text the app shows when EN is chosen. Needs
`pip install edge-tts` (online: it uses Microsoft's edge TTS service) and
network access.

    node tools/export-voices-en.js > tools/voices-en.json
    python3 tools/make-en-audio.py          # both voices
    python3 tools/make-en-audio.py male     # only audio/en-male/
    python3 tools/make-en-audio.py female   # only audio/en-female/

    # --only re-records just the named files:
    python3 tools/make-en-audio.py --only=creed.mp3,hailMary.mp3

The Korean voices are slowed to -20% so a prayer reads as a prayer rather
than a newsreader; English already carries its own sentence rhythm, so it
takes -14% and almost no pitch shift (a lowered English voice turns boomy).
`ourFather.mp3` and `hailMary.mp3` are recorded phrase by phrase and joined at
the MP3 frame level, the way the Korean ones are, so the rosary breathes at
its own commas instead of edge-tts's long sentence gaps.
"""
import asyncio
import json
import os
import sys

import edge_tts

VOICES = {
    "male": {
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "-14%",
        "pitch": "-2Hz",
        "dir": "en-male",
    },
    "female": {
        "voice": "en-US-AvaMultilingualNeural",
        "rate": "-14%",
        "pitch": "+0Hz",
        "dir": "en-female",
    },
}

# The two prayers the rosary repeats: (phrases, indexes after which a stanza
# break follows). Concatenated they are exactly data.js's English text.
PHRASE_PRAYERS = {
    "ourFather.mp3": (
        [
            "Our Father, who art in heaven,",
            "hallowed be thy name;",
            "thy kingdom come;",
            "thy will be done on earth as it is in heaven.",
            "Give us this day our daily bread;",
            "and forgive us our trespasses as we forgive those who trespass against us;",
            "and lead us not into temptation,",
            "but deliver us from evil.",
            "Amen.",
        ],
        {3},
    ),
    "hailMary.mp3": (
        [
            "Hail Mary, full of grace,",
            "the Lord is with thee.",
            "Blessed art thou among women,",
            "and blessed is the fruit of thy womb, Jesus.",
            "Holy Mary, Mother of God,",
            "pray for us sinners,",
            "now and at the hour of our death.",
            "Amen.",
        ],
        {3},
    ),
}

PHRASE_GAP_FRAMES = 0    # inside a line: the phrase's own pause is enough
STANZA_FRAMES = 7        # 7 x 24ms = 0.168s between the two halves of a prayer

HERE = os.path.dirname(os.path.abspath(__file__))
JOBS = os.path.join(HERE, "voices-en.json")
OUT = os.path.join(HERE, "..", "audio")
TMP = os.path.join(HERE, ".en-phrase-tmp")
CONCURRENCY = 3

BR_MPEG2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
SR_MPEG2 = [22050, 24000, 16000]


# ---------------------------------------------------------------- mp3 frames
# (same frame walker as tools/make-phrase-audio.py, so a joined prayer keeps
# one continuous stream without a gap the phone has to decode around)
def frame_len(buf, i):
    if i + 4 > len(buf) or buf[i] != 0xFF or (buf[i + 1] & 0xE0) != 0xE0:
        return 0
    if (buf[i + 1] >> 3) & 3 != 2:  # MPEG-2
        return 0
    if (buf[i + 1] >> 1) & 3 != 1:  # Layer III
        return 0
    bitrate = BR_MPEG2_L3[buf[i + 2] >> 4] * 1000
    sr = SR_MPEG2[(buf[i + 2] >> 2) & 3]
    pad = (buf[i + 2] >> 1) & 1
    if not bitrate or not sr:
        return 0
    return 72 * bitrate // sr + pad


def audio_frames(data):
    i = 0
    if data[:3] == b"ID3":
        sz = data[6:10]
        i = 10 + ((sz[0] << 21) | (sz[1] << 14) | (sz[2] << 7) | sz[3])
    frames = []
    while i + 4 <= len(data):
        n = frame_len(data, i)
        if not n:
            i += 1
            continue
        frames.append(data[i:i + n])
        i += n
    if frames and (b"Xing" in frames[0] or b"Info" in frames[0]):
        frames = frames[1:]
    return frames


def silence_frames(sample_frame, count):
    return [sample_frame[:4] + b"\x00" * (len(sample_frame) - 4)] * count


# ------------------------------------------------------------------- speaking
async def say(text, path, spec, sem):
    """Record one phrase. A failed request leaves only a .part file behind, so
    a half-written MP3 can never be mistaken for a finished prayer."""
    part = path + ".part"
    async with sem:
        for attempt in range(5):
            try:
                await edge_tts.Communicate(
                    text, spec["voice"], rate=spec["rate"], pitch=spec["pitch"]
                ).save(part)
                if os.path.getsize(part) > 1000:
                    os.replace(part, path)
                    return True
                print("  small %-22s %6d bytes, retrying" % (os.path.basename(path), os.path.getsize(part)), flush=True)
            except Exception as exc:  # noqa: BLE001 - report and retry
                print("  err   %-22s %s" % (os.path.basename(path), exc), flush=True)
            try:
                os.remove(part)
            except OSError:
                pass
            await asyncio.sleep(2 + attempt * 2)
    return False


async def build_phrased(name, gender, sem, cache=False):
    spec = VOICES[gender]
    phrases, stanzas = PHRASE_PRAYERS[name]
    os.makedirs(TMP, exist_ok=True)
    parts = []
    for idx, text in enumerate(phrases):
        path = os.path.join(TMP, "%s-%s-%02d.mp3" % (gender, name, idx))
        if cache and os.path.exists(path) and os.path.getsize(path) > 1000:
            pass
        elif not await say(text, path, spec, sem):
            print("  failed phrase %d of %s (%s)" % (idx + 1, name, text), flush=True)
            return False
        frames = audio_frames(open(path, "rb").read())
        if not frames:
            print("  no frames for phrase %d of %s" % (idx + 1, name), flush=True)
            return False
        print("  %-6s %-14s %2d/%d  %5.2fs  %s" % (
            gender, name, idx + 1, len(phrases), len(frames) * 0.024, text), flush=True)
        parts.extend(frames)
        if idx in stanzas:
            parts.extend(silence_frames(frames[-1], STANZA_FRAMES))
        elif idx < len(phrases) - 1 and PHRASE_GAP_FRAMES:
            parts.extend(silence_frames(frames[-1], PHRASE_GAP_FRAMES))
    out_dir = os.path.join(OUT, spec["dir"])
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, name)
    with open(out_path, "wb") as fh:
        fh.write(b"".join(parts))
    size = os.path.getsize(out_path)
    print("%-6s %-14s -> %s  %d bytes  %.1fs" % (
        gender, name, out_path, size, len(parts) * 0.024), flush=True)
    return size > 5000


async def main(gender, only=None, cache=False, skip_existing=False):
    with open(JOBS, encoding="utf-8") as fh:
        jobs = json.load(fh)
    if only:
        missing = only - {job["file"] for job in jobs}
        if missing:
            print("not in voices-en.json:", ", ".join(sorted(missing)))
            return 1
        jobs = [job for job in jobs if job["file"] in only]
    spec = VOICES[gender]
    out_dir = os.path.join(OUT, spec["dir"])
    os.makedirs(out_dir, exist_ok=True)
    if skip_existing:
        jobs = [job for job in jobs if not os.path.exists(os.path.join(out_dir, job["file"]))]
    print("%s — %s (%s, %s) — %d files" % (gender, spec["voice"], spec["rate"], spec["pitch"], len(jobs)))
    sem = asyncio.Semaphore(CONCURRENCY)
    ok = True
    for job in jobs:
        name, text = job["file"], job["text"]
        if name in PHRASE_PRAYERS:
            ok = await build_phrased(name, gender, sem, cache) and ok
            continue
        path = os.path.join(OUT, spec["dir"], name)
        if not await say(text, path, spec, sem):
            print("  FAILED %s" % name, flush=True)
            ok = False
            continue
        print("  ok  %-22s %6d bytes" % (name, os.path.getsize(path)), flush=True)
    print("\n%s: %s" % (gender, "all files ready" if ok else "some files failed"))
    return 0 if ok else 1


if __name__ == "__main__":
    plain = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
    wanted = plain[0] if plain else "all"
    only = set()
    for arg in sys.argv[1:]:
        if arg.startswith("--only="):
            only = {name.strip() for name in arg.split("=", 1)[1].split(",") if name.strip()}
    if wanted == "all":
        genders = list(VOICES)
    elif wanted in VOICES:
        genders = [wanted]
    else:
        print("usage: make-en-audio.py [male|female|all] [--only=file.mp3] [--cache]")
        sys.exit(2)
    code = 0
    for g in genders:
        if asyncio.run(main(g, only or None, "--cache" in sys.argv[1:], "--skip-existing" in sys.argv[1:])) != 0:
            code = 1
    sys.exit(code)
