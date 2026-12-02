#!/usr/bin/env node
/* =========================================================================
   SoulSync — tools/export-voices-en.js
   Writes the English text of every prayer, rosary meditation and 1-minute
   prayer step into one JSON job list, so the English audio generator reads
   the exact same words the app shows when EN is chosen.

   The keys are the same as tools/voices.json (the Korean list): `sign`,
   `creed`, `ourFather`, `hailMary`, `glory`, `fatima`, `<mystery>-<n>` and
   `minute-<mood|default>-<n>`, so the en-male and en-female folders can be
   dropped in beside the Korean ones with no other change.

   Run:  node tools/export-voices-en.js  > tools/voices-en.json
   ========================================================================= */
"use strict";

const path = require("path");
const DATA = require(path.resolve(__dirname, "..", "data.js"));

/* Spoken citations: a voice reading "Matthew 11:28" says "eleven
   twenty-eight", which loses the reference. Say it the way a person reading
   a prayer aloud would, while the screen keeps the printed form. */
function spoken(text) {
  return String(text || "")
    .replace(/\(([A-Z][A-Za-z ]+?) (\d+):(\d+)(?:[–-](\d+))?\)/g, function (_m, book, ch, verse, verse2) {
      const v = verse2 ? "verses " + verse + " to " + verse2 : "verse " + verse;
      return "(" + book + ", chapter " + ch + ", " + v + ")";
    });
}

/* A trailing period keeps sentences from running together in the voice; the
   prayers already end with one, so only add it when it is missing. */
function sentence(text) {
  const t = String(text || "").trim();
  if (!t) return "";
  return /[.!?…”"』」]$/.test(t) ? t : t + ".";
}

const jobs = [];

Object.keys(DATA.prayers).forEach((kind) => {
  const p = DATA.prayers[kind];
  jobs.push({ file: kind + ".mp3", text: spoken(p.text.en) });
});

Object.keys(DATA.mysteries).forEach((key) => {
  DATA.mysteries[key].items.forEach((item, idx) => {
    jobs.push({
      file: key + "-" + idx + ".mp3",
      text: spoken(sentence(item.name.en) + " " + item.meditation.en)
    });
  });
});

function pushMinute(prefix, steps) {
  steps.forEach((step, idx) => {
    jobs.push({ file: prefix + "-" + idx + ".mp3", text: spoken(step.text.en) });
  });
}

pushMinute("minute-default", DATA.minute.steps);
Object.keys(DATA.minute.byMood).forEach((key) => {
  pushMinute("minute-" + key, DATA.minute.byMood[key]);
});

process.stdout.write(JSON.stringify(jobs, null, 2) + "\n");
