/* =========================================================================
   SoulSync — pad.js
   The mind mode's background sound: a warm, low breathing pad that lies under
   a meditation like a blanket rather than a tune. No samples and no
   dependencies — every note is drawn with Web Audio, so it loops for as long
   as the session runs and lets go the moment the session does.

   The sound is the one picked from the three healing samples: a soft
   Cmaj9 → Am9 → Fmaj7 loop, five seconds a chord, each chord swelling in as
   the one before lets go. It is deliberately dark — almost nothing above
   2 kHz, most of its weight under 250 Hz — so it never covers a voice, and a
   pair of sines a few cents apart on every note gives it the slow, vocal
   beating that makes a pad feel alive.

   API
     SS_PAD.play(ctx)          start (or keep) the pad on a running context
     SS_PAD.stop()             fade out and release the notes
     SS_PAD.isPlaying()        true while the pad is running
     SS_PAD.isFading()         true while a fade-out is still letting go
     SS_PAD.status()           { playing, state, gain, chords } for tests
     SS_PAD.nodes()            the master GainNode, to meter the real output
     SS_PAD.renderTest(sec)    render the same graph offline (a silent check)
   ========================================================================= */
(function (root) {
  "use strict";

  /* Three chords, five seconds each: the sample's fifteen-second loop. The
     voicings stay low and open — root, fifth, seventh, ninth, third — so the
     colours (the 9th of C, the 7th of F) are heard as warmth rather than as a
     chord change. MIDI note numbers. */
  var CHORDS = [
    { name: "Cmaj9", notes: [48, 52, 59, 62, 64] }, // C3  E3  B3  D4  E4
    { name: "Am9", notes: [45, 52, 55, 59, 60] },   // A2  E3  G3  B3  C4
    { name: "Fmaj7", notes: [41, 48, 52, 57, 60] }  // F2  C3  E3  A3  C4
  ];

  /* Two sines a few cents apart on every note beat slowly against each other
     (about half a cycle a second) — the chorus of voices that keeps a pad from
     sounding like a held organ pipe. The faint upper ranks only add body; the
     filter below keeps them from ever turning bright. */
  var RANKS = [
    { ratio: 1, gain: 0.15, wave: "sine", detune: 3.4 },
    { ratio: 1, gain: 0.12, wave: "sine", detune: -3.4 },
    { ratio: 2, gain: 0.03, wave: "triangle", detune: 1.6 },
    { ratio: 3, gain: 0.012, wave: "sine", detune: -1.2 }
  ];

  var VOLUME = 0.2;        // master level: a bed under a voice, never a subject
  var STEP = 5;            // a new chord every 5 s — the sample's own pace
  var ATTACK = 2;          // each chord swells in over two seconds
  var ATTACK_FIRST = 1.2;  // the first one sooner, so a tap is heard at once
  var HOLD = 2.6;          // held while the next chord begins to rise
  var RELEASE = 4.8;       // and lets go under it, so the pad never falls silent
  var FADE_IN = 2.2;       // master fade when the pad starts
  var FADE_OUT = 2.4;      // master fade on pause / leaving the screen
  var CUTOFF = 1150;       // very little above this: the pad stays dark
  var CUTOFF_SWAY = 190;   // 0.043 Hz, so the top of the pad breathes slowly
  var DRY = 0.58;          // some of the pad itself
  var WET = 0.5;           // and a soft room around it

  var LEAD = 2;            // the next chord is laid in two seconds before its time

  var ctxRef = null;
  var nodes = null;
  var playing = false;
  var fadingOut = false;   // a fade-out is under way (the notes are still sounding)
  var chordIndex = 0;
  var chordTimer = null;
  var stopTimer = null;
  var impulse = null;      // the generated room, reused every time

  function midiToHz(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /* A short, dark, soft tail: enough room for the chords to melt into each
     other, and no sparkle of its own. Kept cheap for a phone. The noise is
     drawn from a fixed seed, so the room sounds the same on every visit
     instead of being rebuilt differently each time. */
  function buildImpulse(ctx) {
    if (impulse && impulse.sampleRate === ctx.sampleRate) return impulse;
    var seconds = 2.2;
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    var predelay = Math.floor(ctx.sampleRate * 0.02);
    var seed = 0x5eed1e;
    function rand() {
      // a small, fixed linear congruential generator: the same room every time
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return (seed / 0x7fffffff) * 2 - 1;
    }
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      var lp = 0;
      var tilt = ch === 0 ? 1 : 0.95; // barely any width: the sound stays one thing
      for (var i = predelay; i < len; i++) {
        var t = (i - predelay) / (len - predelay);
        var env = Math.pow(1 - t, 2.2) * Math.exp(-2.1 * t);
        var white = rand();
        lp = lp * 0.52 + white * 0.48; // darker as it decays
        data[i] = lp * env * tilt;
      }
    }
    impulse = buf;
    return buf;
  }

  /* The whole chain: notes → bus (with a slow swell) → dark filter → dry +
     room → master. */
  function build(ctx) {
    var master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    var bus = ctx.createGain();
    bus.gain.value = 1;

    var tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = CUTOFF;
    tone.Q.value = 0.35;

    bus.connect(tone);

    var dry = ctx.createGain();
    dry.gain.value = DRY;
    tone.connect(dry);
    dry.connect(master);

    var wet = ctx.createGain();
    wet.gain.value = WET;
    var verb = ctx.createConvolver();
    verb.normalize = true;
    try { verb.buffer = buildImpulse(ctx); } catch (e) { /* dry only */ }
    tone.connect(verb);
    verb.connect(wet);
    wet.connect(master);

    // One slow breath every ~23 s: the pad rises and settles by itself.
    var swell = ctx.createOscillator();
    swell.frequency.value = 0.043;
    var swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.13;
    swell.connect(swellDepth);
    swellDepth.connect(bus.gain);

    // The filter's own slow sway, so the air around the notes moves too.
    var sway = ctx.createOscillator();
    sway.frequency.value = 0.037;
    var swayDepth = ctx.createGain();
    swayDepth.gain.value = CUTOFF_SWAY;
    sway.connect(swayDepth);
    swayDepth.connect(tone.frequency);

    return {
      ctx: ctx, master: master, bus: bus, tone: tone, dry: dry, wet: wet,
      verb: verb, swell: swell, sway: sway, chords: [], lfosOn: false
    };
  }

  /* Lay one chord down at an absolute time. Every note keeps its own envelope
     and is released before it can pile up with the chord after next. */
  function scheduleChord(n, chord, at, attack) {
    var ctx = n.ctx;
    var until = at + attack + HOLD + RELEASE + 0.3;
    var group = { gains: [], oscs: [], until: until };
    chord.notes.forEach(function (midi, i) {
      var hz = midiToHz(midi);
      var noteGain = ctx.createGain();
      // Linear in amplitude, not in decibels: an exponential tail would sink
      // away so fast that a hole opened between two chords every five seconds.
      noteGain.gain.setValueAtTime(0, at);
      noteGain.gain.linearRampToValueAtTime(1, at + attack);
      noteGain.gain.setValueAtTime(1, at + attack + HOLD);
      noteGain.gain.linearRampToValueAtTime(0, at + attack + HOLD + RELEASE);
      noteGain.connect(n.bus);
      group.gains.push(noteGain);
      RANKS.forEach(function (rank, r) {
        var osc = ctx.createOscillator();
        var rankGain = ctx.createGain();
        osc.type = rank.wave;
        osc.frequency.value = hz * rank.ratio;
        // neighbouring voices a few cents apart, and each note leaning its own
        // way, so no two notes beat in step
        osc.detune.value = rank.detune + (i % 2 ? 1.4 : -1.4) + (r === 2 ? 0.8 : 0);
        rankGain.gain.value = rank.gain;
        osc.connect(rankGain);
        rankGain.connect(noteGain);
        osc.start(at);
        osc.stop(until);
        group.oscs.push(osc, rankGain);
      });
    });
    n.chords.push(group);
    return group;
  }

  /* Drop the notes that have finished, so a ten-minute sit keeps a flat node
     count instead of growing one chord every five seconds. */
  function prune(n) {
    if (!n) return;
    var now = n.ctx.currentTime;
    n.chords = n.chords.filter(function (g) {
      if (g.until > now) return true;
      g.gains.concat(g.oscs).forEach(function (node) {
        try { node.disconnect(); } catch (e) { /* already gone */ }
      });
      return false;
    });
  }

  /* The next chord is laid in two seconds before it is due, not one: a phone
     that stalls (a long frame, a timer the tab slowed down) then still has
     room to place it on time instead of dropping it in late and leaving a
     hole where the pad was. */
  function armNext(at, index) {
    var delay = Math.max(40, (at - ctxRef.currentTime - LEAD) * 1000);
    chordTimer = setTimeout(function () {
      if (!playing || !nodes) return;
      prune(nodes);
      var now = ctxRef.currentTime;
      var when = at;
      if (when < now + 0.08) {
        // More than the lead late: step onto the next slot of the same grid
        // rather than pouring every missed chord in at once.
        when = now + 0.08;
        index += Math.max(0, Math.round((now - at) / STEP));
      }
      scheduleChord(nodes, CHORDS[index % CHORDS.length], when, ATTACK);
      armNext(when + STEP, index + 1);
    }, delay);
  }

  /* Freeze a gain where it is and let the next ramp start from there.
     A ramp is drawn from the previous event on the param's own timeline, so a
     bare cancel leaves the curve anchored in the past and the value drops to
     whatever that old anchor gives — measured in Chrome, a gain of 0.2 fell to
     0.006 in one sample. That step is the noise a listener calls "지직". So the
     master's schedule is kept here, and every fade starts from the exact level
     it is at right now, pinned with an event of its own. */
  var gFrom = 0.0001, gTo = 0.0001, gAt = 0, gSpan = 0;

  function masterNow(now) {
    if (gSpan <= 0) return gTo;
    var k = (now - gAt) / gSpan;
    if (k >= 1) return gTo;
    if (k <= 0) return gFrom;
    if (gFrom > 0 && gTo > 0) return gFrom * Math.pow(gTo / gFrom, k);
    return gFrom + (gTo - gFrom) * k;
  }

  function rampMaster(param, to, now, secs) {
    var from = Math.max(0.0001, masterNow(now));
    param.cancelScheduledValues(now);
    param.setValueAtTime(from, now);
    param.exponentialRampToValueAtTime(Math.max(0.0001, to), now + secs);
    gFrom = from; gTo = Math.max(0.0001, to); gAt = now; gSpan = secs;
    return from;
  }

  function play(ctx) {
    if (!ctx) return false;
    var Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx && !ctx.destination) return false;
    ctxRef = ctx;
    if (ctx.state === "suspended" && ctx.resume) {
      try { ctx.resume(); } catch (e) { /* a later gesture will retry */ }
    }
    if (playing) return true;

    if (!nodes || nodes.ctx !== ctx) {
      nodes = build(ctx);
      gFrom = 0.0001; gTo = 0.0001; gAt = 0; gSpan = 0; // a fresh master starts silent
    }
    var now = ctx.currentTime;
    // A fade-out that a pause began may still be running: take the pad back
    // over from where its gain stands now, and cancel the release that would
    // otherwise tear the notes out halfway up.
    clearTimeout(stopTimer);
    stopTimer = null;
    fadingOut = false;
    rampMaster(nodes.master.gain, VOLUME, now, FADE_IN);

    try {
      if (!nodes.lfosOn) {
        nodes.swell.start(now);
        nodes.sway.start(now);
        nodes.lfosOn = true;
      }
    } catch (e) { /* already running */ }

    playing = true;
    prune(nodes);
    scheduleChord(nodes, CHORDS[chordIndex % CHORDS.length], now + 0.06, ATTACK_FIRST);
    armNext(now + 0.06 + STEP, chordIndex + 1);
    chordIndex += 1;
    return true;
  }

  function silence(n) {
    if (!n) return;
    n.chords.forEach(function (g) {
      g.gains.concat(g.oscs).forEach(function (node) {
        try { node.disconnect(); } catch (e) { /* already gone */ }
      });
    });
    n.chords = [];
  }

  /* Let the notes go. Called only once the master has already faded to its
     floor: at any audible level, unhooking a sounding note is a step, and the
     step is the click. */
  function releaseNotes() {
    stopTimer = null;
    if (playing) return; // a play() took the pad back while the fade ran
    fadingOut = false;
    var n = nodes;
    if (!n) return;
    n.chords.forEach(function (g) {
      g.oscs.forEach(function (node) {
        if (node.stop) { try { node.stop(); } catch (e) { /* already stopped */ } }
      });
    });
    silence(n);
  }

  function stop() {
    clearTimeout(chordTimer);
    chordTimer = null;
    if (!playing) {
      // Already letting go (a pause, a finish, closing the sheet, the screen
      // going dark): a second call must not cut that fade short. The app calls
      // this from several places for one room change, and a cut is a click.
      if (fadingOut) return;
      silence(nodes); // genuinely silent already: nothing to hear
      return;
    }
    playing = false;
    fadingOut = true;
    var ctx = nodes.ctx;
    var now = ctx.currentTime;
    rampMaster(nodes.master.gain, 0.0001, now, FADE_OUT);
    clearTimeout(stopTimer);
    stopTimer = setTimeout(releaseNotes, (FADE_OUT + 0.15) * 1000);
  }

  function status() {
    return {
      playing: playing,
      fading: fadingOut,
      state: nodes ? nodes.ctx.state : null,
      gain: nodes ? nodes.master.gain.value : 0,
      chords: nodes ? nodes.chords.length : 0
    };
  }

  /* ---- a small spectrum reader, used only by renderTest ------------------- */
  function fft(re, im) {
    var n = re.length;
    for (var i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        var tr = re[i]; re[i] = re[j]; re[j] = tr;
        var ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = (-2 * Math.PI) / len;
      var wr = Math.cos(ang), wi = Math.sin(ang);
      for (var s = 0; s < n; s += len) {
        var cr = 1, ci = 0;
        for (var k = 0; k < len / 2; k++) {
          var ur = re[s + k], ui = im[s + k];
          var vr = re[s + k + len / 2] * cr - im[s + k + len / 2] * ci;
          var vi = re[s + k + len / 2] * ci + im[s + k + len / 2] * cr;
          re[s + k] = ur + vr; im[s + k] = ui + vi;
          re[s + k + len / 2] = ur - vr; im[s + k + len / 2] = ui - vi;
          var ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr;
          cr = ncr;
        }
      }
    }
  }

  var PC_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

  /* What the rendered pad actually sounds like: level, brightness, where its
     weight sits, and which pitch classes it holds. Measured, not asserted. */
  function describe(buf) {
    var data = buf.getChannelData(0);
    var sr = buf.sampleRate;
    var sum = 0, peak = 0;
    for (var i = 0; i < data.length; i++) {
      var v = data[i];
      sum += v * v;
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    var rms = Math.sqrt(sum / data.length);

    var N = 8192;
    var hop = Math.floor(sr * 0.25);
    var re = new Float64Array(N), im = new Float64Array(N), hann = new Float64Array(N);
    for (var h = 0; h < N; h++) hann[h] = 0.5 - 0.5 * Math.cos((2 * Math.PI * h) / (N - 1));
    var chroma = new Float64Array(12);
    var wCent = 0, wMag = 0, low = 0, mid = 0, high = 0, all = 0;
    var mags = new Float64Array(N / 2);
    var binHz = sr / N;
    // The magnitude of one exact frequency, read between two bins. Chroma has
    // to be read this way: at 87 Hz a semitone is narrower than a bin, so a
    // bin rounded to its nearest note would invent notes that are not there.
    function magAt(f) {
      var x = f / binHz;
      var i0 = Math.floor(x);
      if (i0 < 1 || i0 + 1 >= N / 2) return 0;
      return mags[i0] + (mags[i0 + 1] - mags[i0]) * (x - i0);
    }
    for (var start = 0; start + N <= data.length; start += hop) {
      for (var a = 0; a < N; a++) { re[a] = data[start + a] * hann[a]; im[a] = 0; }
      fft(re, im);
      for (var k = 1; k < N / 2; k++) {
        mags[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
        var f = k * binHz;
        if (f < 30 || f > 8000) continue;
        var mag = mags[k];
        if (mag < 1e-7) continue;
        var p = mag * mag;
        wCent += f * mag; wMag += mag;
        all += p;
        if (f < 250) low += p; else if (f < 2000) mid += p; else high += p;
      }
      // The twelve pitch classes, over four octaves: what the pad is made of.
      for (var pc = 0; pc < 12; pc++) {
        for (var oct = 2; oct <= 5; oct++) {
          chroma[pc] += magAt(440 * Math.pow(2, (12 * (oct + 1) + pc - 69) / 12));
        }
      }
    }
    var totalChroma = 0;
    for (var c = 0; c < 12; c++) totalChroma += chroma[c];
    var ranked = [];
    for (var q = 0; q < 12; q++) {
      ranked.push({ note: PC_NAMES[q], weight: Math.round((chroma[q] / Math.max(totalChroma, 1e-9)) * 1000) / 1000 });
    }
    ranked.sort(function (x, y) { return y.weight - x.weight; });
    return {
      rms: Math.round(rms * 10000) / 10000,
      dbfs: Math.round(20 * Math.log10(Math.max(rms, 1e-8)) * 10) / 10,
      peak: Math.round(peak * 1000) / 1000,
      centroidHz: Math.round(wCent / Math.max(wMag, 1e-9)),
      band: {
        low250: Math.round((low / Math.max(all, 1e-9)) * 1000) / 1000,
        mid: Math.round((mid / Math.max(all, 1e-9)) * 1000) / 1000,
        high2k: Math.round((high / Math.max(all, 1e-9)) * 1000) / 1000
      },
      pitches: ranked.slice(0, 6)
    };
  }

  /* A silent proof that the graph really makes sound, that the sound is warm,
     and that it is the chord it claims to be: the same chords through the same
     chain in an OfflineAudioContext (where no speaker is needed), measured. */
  function renderTest(seconds) {
    var OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error("offline_audio_unavailable"));
    var secs = Math.max(4, seconds || 20);
    var oc = new OAC(2, Math.ceil(48000 * secs), 48000);
    var n = build(oc);
    n.master.gain.setValueAtTime(VOLUME, 0);
    var at = 0.05;
    var i = 0;
    while (at < secs - 0.01) {
      scheduleChord(n, CHORDS[i % CHORDS.length], at, i === 0 ? ATTACK_FIRST : ATTACK);
      at += STEP;
      i += 1;
    }
    return oc.startRendering().then(function (buf) {
      var out = describe(buf);
      out.seconds = secs;
      out.chords = i;
      return out;
    });
  }

  root.SS_PAD = {
    CHORDS: CHORDS,
    VOLUME: VOLUME,
    STEP: STEP,
    play: play,
    stop: stop,
    isPlaying: function () { return playing; },
    isFading: function () { return fadingOut; },
    status: status,
    nodes: function () { return nodes; },
    renderTest: renderTest
  };
})(typeof window !== "undefined" ? window : globalThis);
