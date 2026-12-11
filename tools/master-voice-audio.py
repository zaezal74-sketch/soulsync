#!/usr/bin/env python3
"""SoulSync — tools/master-voice-audio.py

Brings a freshly recorded Korean voice file up to the level and format every
other recording in `audio/` already has, so a meditation never plays louder or
thinner than the prayer in front of it.

edge-tts hands back a 24 kHz / 48 kb/s stream at about -18 LUFS; the prayers,
the minute steps and the English voices in this app are 48 kHz / 128 kb/s mono
at about -21.7 LUFS with peaks near -8 dBFS. This pass measures each file with
ebur128, applies one constant gain (no compression, no limiter — the voice
keeps its own dynamics), and encodes it once at 48 kHz / 128 kb/s.

    pip install edge-tts            # for recording
    python3 tools/make-voice-audio.py --only=joyful-0.mp3
    python3 tools/master-voice-audio.py joyful-0.mp3 glorious-3.mp3
    python3 tools/master-voice-audio.py            # the twenty decades, both voices

Only the files named are touched; the recording's duration and words do not
change.
"""
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "audio")

TARGET_LUFS = -21.7   # what the rest of audio/ sits at (measured, -21.5 .. -22.1)
CEILING_DBFS = -6.5   # no recording in audio/ peaks above about -7 dBFS
ENCODER_BIAS = 0.5    # mp3 encoding lands this much below the gain worked out on the wav
SAMPLE_RATE = "48000"
BITRATE = "128k"

SETS = ("joyful", "luminous", "sorrowful", "glorious")


def measure(path):
    """One-pass ebur128 reading: (integrated LUFS, true peak dBFS)."""
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path,
         "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    text = res.stderr
    loud = re.findall(r"I:\s+(-?\d+\.\d+) LUFS", text)
    peak = re.findall(r"Peak:\s+(-?\d+\.\d+) dBFS", text)
    if not loud or not peak:
        raise RuntimeError("could not read the loudness of " + path)
    return float(loud[-1]), float(peak[-1])


def encode(src, dst, gain_db):
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src,
         "-af", "volume=%.2fdB" % gain_db,
         "-ar", SAMPLE_RATE, "-ac", "1", "-c:a", "libmp3lame", "-b:a", BITRATE,
         dst],
        check=True,
    )


def master(path):
    before_i, before_tp = measure(path)
    gain = TARGET_LUFS - before_i + ENCODER_BIAS
    if before_tp + gain > CEILING_DBFS:
        gain = CEILING_DBFS - before_tp
    # The rewrite happens beside the file: /tmp can be another device, and a
    # move across devices is not an atomic replace.
    fd, tmp = tempfile.mkstemp(suffix=".mp3", dir=os.path.dirname(path))
    os.close(fd)
    try:
        encode(path, tmp, gain)
        after_i, after_tp = measure(tmp)
        if abs(after_i - TARGET_LUFS) > 0.4:  # the bias was off for this take
            gain += TARGET_LUFS - after_i + ENCODER_BIAS
            if before_tp + gain > CEILING_DBFS:
                gain = CEILING_DBFS - before_tp
            encode(path, tmp, gain)
            after_i, after_tp = measure(tmp)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print("  %-24s %6.1f -> %6.1f LUFS  peak %5.1f dBFS  gain %+5.2f dB"
          % (os.path.basename(os.path.dirname(path)) + "/" + os.path.basename(path),
             before_i, after_i, after_tp, gain), flush=True)
    return after_i, after_tp


def main(argv):
    names = [a for a in argv if not a.startswith("--")]
    if not names:
        names = ["%s-%d.mp3" % (s, i) for s in SETS for i in range(5)]
    files = []
    for name in names:
        for gender in ("ko-male", "ko-female"):
            path = os.path.join(OUT, gender, name)
            if os.path.exists(path):
                files.append(path)
            else:
                print("  skip %s/%s (not recorded yet)" % (gender, name))
    if not files:
        print("nothing to master")
        return 1
    print("target %.1f LUFS, ceiling %.1f dBFS, %s mono %s" % (TARGET_LUFS, CEILING_DBFS, SAMPLE_RATE, BITRATE))
    bad = 0
    for path in files:
        try:
            i, tp = master(path)
        except Exception as exc:  # noqa: BLE001 - report and carry on
            print("  err  %s: %s" % (path, exc))
            bad += 1
            continue
        if abs(i - TARGET_LUFS) > 0.4:
            print("       still %.1f LUFS — off the target" % i)
            bad += 1
    print("\n%d/%d files at %.1f LUFS" % (len(files) - bad, len(files), TARGET_LUFS))
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
