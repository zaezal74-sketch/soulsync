/* =========================================================================
   SoulSync — app.js
   Screen rendering, local persistence, the rosary session, voice/chime, the
   coach conversation and the Pi layer wiring.
   ========================================================================= */
(function () {
  "use strict";

  var D = window.SS_DATA;
  var STORE_KEY = "soulsync.v1";
  var DECADE_SECONDS = 9;
  // The five tiers of the daily attendance bead: a decade every ten days, the
  // whole string at fifty. Read from data.js so the card, the badge row and the
  // day's own card can never disagree about where a milestone falls.
  var ATTEND_MILESTONES = (D.attendance && D.attendance.milestones)
    ? D.attendance.milestones.slice()
    : [10, 20, 30, 40, 50];

  /* ------------------------------------------------------------- utilities */
  function $(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function addDays(d, n) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return x;
  }
  function dayOfYear(d) {
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }
  function fmt(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m;
    });
  }

  var lang = "ko";
  // Whether the header's five-language menu is open. applyI18n paints the
  // button's aria-expanded from this, so the two never disagree.
  var langMenuOpen = false;
  // The two ways into the app. `mind` is the default and carries no faith
  // language at all; `catholic` is the prayer life the app was built around.
  // The chosen one lives in localStorage with the rest of the state.
  var mode = "mind";
  function L(obj) {
    if (obj === null || obj === undefined) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] !== undefined ? obj[lang] : obj.ko;
  }
  function t(key, vars) {
    var entry = D.ui[key];
    return fmt(entry ? L(entry) : key, vars);
  }
  function locale() {
    var codes = { ko: "ko-KR", en: "en-US", zh: "zh-CN", vi: "vi-VN", ja: "ja-JP" };
    return codes[lang] || "en-US";
  }

  // Set when loadState() opened the app in the device's language because no
  // language had been stored yet; init() writes that first answer to the save.
  var langFromDevice = false;

  /* The phone's own language, for someone who has not chosen one yet. The app
     speaks five languages, so a first launch opens in the one the device is set
     to — matched on the language subtag alone, so ko-KR, en-GB and zh-Hant-TW
     all land — and anything outside those five falls back to English. A
     language already stored with the reader's data always wins over this. */
  function deviceLang() {
    var asked = [];
    try {
      var list = window.navigator && window.navigator.languages;
      if (list) for (var i = 0; i < list.length; i++) asked.push(list[i]);
    } catch (err) { /* no languages list on this browser */ }
    try {
      if (window.navigator && window.navigator.language) asked.push(window.navigator.language);
    } catch (err) { /* no language on this browser */ }
    for (var j = 0; j < asked.length; j++) {
      var tag = String(asked[j] || "").toLowerCase().split("-")[0];
      if (D.langs.indexOf(tag) !== -1) return tag;
    }
    return "en";
  }

  /* ------------------------------------------------------------------ state */
  function defaultState() {
    return {
      version: 1,
      lang: "ko",
      mode: "mind",
      moodByDate: {},
      routine: {},
      coach: [],
      // One record per challenge id: { status, startedOn, checkedDays[],
      // days, sp, mode, claimedAt }.
      challenges: {},
      pi: { connected: false, username: null, uid: null, offerings: [], mine: 0, rewards: null },
      // Voice guidance arrives on (2026-12-15): a reader who opens a bead hears
      // the prayer without hunting for the switch. A saved "off" is a choice and
      // stays off, so nobody who silenced the prayer is met by a voice again.
      // The two background sounds are the opposite by design (2026-12-22
      // midpoint feedback: "Make music opt-in"): the cathedral organ (ambient)
      // and the meditation pad (mindSound) stay silent until the reader turns
      // them on with their own switch. A saved "on" is kept as their choice.
      settings: { voice: true, voiceGender: "male", voicePace: "slow", focus: false, ambient: false, mindSound: false },
      // The felt piano under the whole app. Opt-in since 2026-12-22: a fresh
      // visit starts in silence, and only the reader's own tap on the ♫ note, a
      // track, or the BGM room starts it. That choice outlives the visit.
      bgmEnabled: false,
      // Which song of the playlist was last chosen: 0 '새로운 곳으로의 탈출',
      // 1 '호숫가의 물결 처럼', 2 '고요한 물', 3 'Dawn in the clearing',
      // 4 '겨울과 나'. Its own choice, saved like the switch.
      bgmTrack: 0,
      // 소울포인트 (SP): the app's own activity point, never Pi. `balance` is
      // the running total, `todayEarned` the day's slice (kept with the day it
      // belongs to, so a save opened tomorrow starts the day at zero), and
      // `earned` remembers which act already paid today — one key per act per
      // day, which is what stops a second tick from paying twice. `history` is
      // the short ledger the card can read back.
      sp: { balance: 0, todayEarned: 0, todayDate: null, earned: {}, history: [] },
      // 보석 핀 (gem pins): one record per earned tier — { date, challengeId,
      // round }. A finished free challenge raises the pin one stone, and the
      // stone is what the home header and the routine tab wear.
      pins: {},
      // The digital collectible cards a gem pin opens. `cards` is the shelf,
      // `pending` the tiers whose gift has not been chosen yet, and `serial`
      // the last number issued, so #GP-001 can only ever be minted once.
      nft: { cards: [], pending: [], serial: 0 },
      // The rosary opens on the mystery the Church gives this weekday, until
      // today's heart (or a tap on a tab) chooses another.
      rosary: { mystery: D.mysteryForDay(new Date()) },
      // One bead for every day the app is opened, never two: lastDate is the
      // day already counted, total the beads so far, badges the tiers reached.
      attendance: { total: 0, streak: 0, lastDate: null, badges: [] },
      best: 0
    };
  }

  var state = loadState();

  function loadState() {
    var base = defaultState();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) {
        // The very first launch: no record at all, so the device names the
        // language and init() writes the answer down.
        base.lang = deviceLang();
        langFromDevice = true;
        return base;
      }
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") {
        base.lang = deviceLang();
        langFromDevice = true;
        return base;
      }
      // shallow merge with defaults so old saves keep working
      var merged = Object.assign({}, base, saved);
      // No language in the save (a first launch, or a record from before the
      // language menu): the device chooses it, and it is written back at init.
      if (D.langs.indexOf(saved.lang) === -1) {
        merged.lang = deviceLang();
        langFromDevice = true;
      }
      merged.pi = Object.assign({}, base.pi, saved.pi || {});
      merged.settings = Object.assign({}, base.settings, saved.settings || {});
      merged.rosary = Object.assign({}, base.rosary, saved.rosary || {});
      merged.moodByDate = saved.moodByDate || {};
      merged.routine = saved.routine || {};
      merged.coach = Array.isArray(saved.coach) ? saved.coach : [];
      merged.pi.offerings = Array.isArray(merged.pi.offerings) ? merged.pi.offerings : [];
      // The Pi user id a reward is sent to. A record from before 2026-12-10 has
      // none, and a sign-in fills it in; it is never guessed from the handle.
      merged.pi.uid = typeof merged.pi.uid === "string" && merged.pi.uid ? merged.pi.uid : null;
      // Today's Test-Pi cheer, once a day. Only a record with a date counts; an
      // older one simply lets the button offer it again.
      merged.pi.rewards = (merged.pi.rewards && typeof merged.pi.rewards === "object" &&
        typeof merged.pi.rewards.date === "string") ? merged.pi.rewards : null;
      // Pretend receipts from before 2026-12-07 are dropped, never shown as if
      // money had moved. Only a payment the server completed stays on record.
      merged.pi.offerings = merged.pi.offerings.filter(function (o) {
        return o && o.mode === "pi" && o.amount > 0;
      });
      // A refund is a receipt with a date, or it is nothing: an entry that lost
      // its date (an older save, a hand edit) leaves the row refundable instead
      // of wearing 완료 for a transfer nobody can point to.
      merged.pi.offerings.forEach(function (o) {
        if (o.refund && !(typeof o.refund === "object" && typeof o.refund.at === "string")) {
          delete o.refund;
        }
      });
      // A challenge record from the Pi-reward era (a stake paid, an A2U claim
      // pending) is converted rather than kept as money: joining is free now,
      // the same daily check-ins still stand, and the completion bonus is SP.
      // The Pi payment fields go, so nothing on screen can promise a payout
      // that will never be sent.
      merged.challenges = (saved.challenges && typeof saved.challenges === "object") ? saved.challenges : {};
      Object.keys(merged.challenges).forEach(function (id) {
        var rec = merged.challenges[id];
        if (!rec || typeof rec !== "object") { delete merged.challenges[id]; return; }
        if (!Array.isArray(rec.checkedDays)) rec.checkedDays = [];
        rec.checkedDays = rec.checkedDays.filter(function (k) {
          return typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k);
        });
        if (rec.status !== "active" && rec.status !== "claimed") rec.status = "active";
        rec.mode = "sp";
        delete rec.amount;
        delete rec.reward;
        delete rec.paymentId;
        delete rec.txid;
        delete rec.payout;
        delete rec.payoutTxid;
      });
      if (D.langs.indexOf(merged.lang) === -1) merged.lang = "ko";
      // 보석 핀과 소장 카드 (2026-12-13): a save from before them simply has
      // none, and a save whose cards are not a list is read as an empty shelf.
      merged.pins = (saved.pins && typeof saved.pins === "object") ? saved.pins : {};
      merged.nft = Object.assign({ cards: [], pending: [], serial: 0 }, saved.nft || {});
      if (!Array.isArray(merged.nft.cards)) merged.nft.cards = [];
      if (!Array.isArray(merged.nft.pending)) merged.nft.pending = [];
      merged.nft.serial = Math.max(0, Math.floor(Number(merged.nft.serial) || 0));
      merged.nft.cards = merged.nft.cards.filter(function (c) {
        return c && typeof c === "object" && typeof c.theme === "string" && typeof c.tier === "string";
      });
      // A challenge claimed before the pins existed still earned its tier: the
      // record is read back into a pin, and a tier with no card yet leaves its
      // gift waiting on the shelf instead of vanishing.
      (D.challenges || []).forEach(function (def) {
        var rec = merged.challenges[def.id];
        if (!rec || rec.status !== "claimed") return;
        var pin = pinForChallenge(def.id);
        if (!pin) return;
        if (!merged.pins[pin.key]) {
          merged.pins[pin.key] = {
            date: String(rec.claimedAt || "").slice(0, 10) || todayKey(),
            challengeId: def.id,
            round: rec.round || 1
          };
        }
        var owned = merged.nft.cards.some(function (c) { return c.tier === pin.key; });
        if (!owned && merged.nft.pending.indexOf(pin.key) === -1) merged.nft.pending.push(pin.key);
      });
      if (merged.mode !== "mind" && merged.mode !== "catholic") merged.mode = base.mode;
      if (!D.mysteries[merged.rosary.mystery]) merged.rosary.mystery = D.mysteryForDay(new Date());
      // Attendance arrived after the first saves, so an older record simply has
      // none: it starts at zero instead of breaking the card. A total that is
      // already past a tier but has no badge for it gets the badge, so a save
      // from before the badge list existed still shows what was reached.
      merged.attendance = Object.assign({}, base.attendance, saved.attendance || {});
      var att = merged.attendance;
      att.total = Math.max(0, Math.floor(Number(att.total) || 0));
      att.streak = Math.max(0, Math.floor(Number(att.streak) || 0));
      if (typeof att.lastDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(att.lastDate)) att.lastDate = null;
      att.badges = (Array.isArray(att.badges) ? att.badges : []).map(Number)
        .filter(function (m) { return ATTEND_MILESTONES.indexOf(m) !== -1; });
      ATTEND_MILESTONES.forEach(function (m) {
        if (att.total >= m && att.badges.indexOf(m) === -1) att.badges.push(m);
      });
      att.badges.sort(function (a, b) { return a - b; });
      // Soul Point arrived after the first saves, so an older record simply has
      // none: it starts at zero instead of breaking the badge. Every field is
      // checked, because this is a number the reader watches.
      merged.sp = Object.assign({}, base.sp, (saved.sp && typeof saved.sp === "object") ? saved.sp : {});
      merged.sp.balance = Math.max(0, Math.floor(Number(merged.sp.balance) || 0));
      merged.sp.todayEarned = Math.max(0, Math.floor(Number(merged.sp.todayEarned) || 0));
      if (typeof merged.sp.todayDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(merged.sp.todayDate)) merged.sp.todayDate = null;
      merged.sp.earned = (merged.sp.earned && typeof merged.sp.earned === "object") ? merged.sp.earned : {};
      Object.keys(merged.sp.earned).forEach(function (day) {
        var row = merged.sp.earned[day];
        if (!row || typeof row !== "object") { delete merged.sp.earned[day]; return; }
        Object.keys(row).forEach(function (k) {
          var v = Math.floor(Number(row[k]) || 0);
          if (v > 0) row[k] = v; else delete row[k];
        });
      });
      merged.sp.history = (Array.isArray(merged.sp.history) ? merged.sp.history : []).filter(function (h) {
        return h && typeof h === "object" && Number(h.amount) > 0;
      }).slice(0, 300);
      // The day's slice belongs to its day. Opened on a new day, the balance
      // stays and only the day's own number starts over.
      if (merged.sp.todayDate !== dateKey(new Date())) merged.sp.todayEarned = 0;
      // Voice choices: keep an older save working, and never let a stale value
      // through to the speech profile. Only a real true/false is a saved choice;
      // a save with no voice field at all (or a broken one) takes the default,
      // which is now on. A reader who turned the voice off keeps it off.
      if (typeof merged.settings.voice !== "boolean") {
        merged.settings.voice = base.settings.voice;
      }
      if (merged.settings.voiceGender !== "female" && merged.settings.voiceGender !== "male") {
        merged.settings.voiceGender = base.settings.voiceGender;
      }
      // 남성 목소리가 기본입니다. 그 전에 저장된 기록(여성 기본 시절)은 일부러
      // 고른 적 없는 값을 들고 있을 수 있어 한 번만 새 기본값으로 넘겨 주고,
      // 그 뒤에 직접 고른 선택은 voicePicked로 남겨 그대로 지킵니다.
      if (!(saved.settings && saved.settings.voicePicked)) {
        merged.settings.voiceGender = base.settings.voiceGender;
      }
      if (["slow", "normal", "fast"].indexOf(merged.settings.voicePace) === -1) {
        merged.settings.voicePace = "slow";
      }
      // Music is opt-in (2026-12-22): only a saved "on" plays it. A fresh save
      // (or one with no answer) opens in silence, never auto-playing on the
      // first touch; an old save that already carried "on" is kept as it was.
      merged.bgmEnabled = saved.bgmEnabled === true;
      // The organ and the meditation pad follow the same rule: a boolean saved
      // choice is kept, and anything else takes the opt-in default (off).
      if (typeof merged.settings.ambient !== "boolean") merged.settings.ambient = base.settings.ambient;
      if (typeof merged.settings.mindSound !== "boolean") merged.settings.mindSound = base.settings.mindSound;
      // A saved track number that the playlist no longer has (an older save,
      // a broken value) opens on the first song; bgmTrackIndex() guards too.
      // loadState() runs before BGM_TRACKS is filled, so the last index is
      // written here: 4 is the fifth song, '겨울과 나' (bgm.test.js keeps it so).
      var trackNo = Math.floor(Number(saved.bgmTrack));
      merged.bgmTrack = trackNo >= 0 && trackNo <= 4 ? trackNo : 0;
      return merged;
    } catch (err) {
      return base;
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (err) { /* private mode: keep working in memory */ }
  }

  /* ----------------------------------------------------------- rosary state */
  var rosary = window.SS_ROSARY.create(state.rosary.mystery);
  // Two small memories for the rosary screen: the bead that was just offered
  // and the decade that was just finished. Both are lit once when the screen
  // is drawn again, then forgotten, so only a real step ever glows.
  var beadFlash = null;   // { decade, bead }
  var decadeFlash = null; // decade index
  var lastPrayerIndex = -1;
  // paused keeps its place: the step, the elapsed time and the voice stay put
  // until ▶ carries on from there.
  var auto = { on: false, timer: null, elapsed: 0, duration: 0, paused: false };

  /* ----------------------------------------------------------- minute state */
  var minute = { open: false, running: false, elapsed: 0, timer: null, finished: false };

  /* ----------------------------------------------------------- sign-in card */
  // The white Pi sign-in card in the middle of the app. It is a question, not a
  // gate: × closes it and the app carries on without an account.
  var piLogin = { open: false, returnFocus: null };

  /* ------------------------------------------------------------------- DOM */
  var el = {};
  function cacheEls() {
    [
      "phoneFrame", "langToggle", "langMenu", "langDropdown", "langToggleTag", "streakPill", "appMain", "todayLabel", "greeting",
      "bgmToggle", "bgmName", "bgmMarquee", "bgmTrack", "bgmNameEcho", "musicStage", "musicPlayBtn", "musicTrack", "musicFill", "musicThumb",
      "musicElapsed", "musicTotal", "musicTitle", "musicList",
      "guideBtn", "welcomeOverlay", "welcomePanel", "welcomeClose", "welcomeLang", "welcomeCards",
      "modeBar", "modeMindBtn", "modeCatholicBtn",
      "moodChips", "moodMessage", "homeMinuteLink", "homeVerseText", "homeVerseRef",
      "homeMindLineText", "verseCheckBtn", "mindLineCheckBtn",
      "todoList", "todoProgress", "todoHint", "startPrayerBtn", "startRosaryBtn",
      "startMeditationBtn",
      "medTopics", "medGuide", "medOrb", "medTime", "medPhase", "medBreathCount",
      "medRhythm", "medRhythmFill", "medDurations", "medStartBtn", "medResetBtn",
      "medDone", "medAgainBtn", "medRoutineBtn", "medFocusBtn",
      "medSoundBtn", "medSoundState", "medSoundIco", "medTriSvg", "medTriIn", "medTriHold", "medTriOut",
      "medTriDot", "medTriHalo",
      "mysteryTabs", "rosaryRecNote", "mysteryStrip", "decadeDots", "rosaryStepInfo",
      "beads", "prayerLabel", "beadCounter", "prayerText", "stepProgress", "beadBtn",
      "seekBar", "seekThumb", "prevStepBtn", "nextStepBtn",
      "beadBtnLabel", "autoBtn", "voiceBtn", "voicePanel", "voiceGender", "voicePace",
      "bgmBtn", "bgmState", "resetBtn", "focusBtn", "rosaryDone",
      "doneAgainBtn", "doneRoutineBtn", "coachThread", "coachChips", "coachInput",
      "coachSend", "streakValue", "streakUnit", "bestValue", "bestUnit", "weekGrid",
      "challengeSummary", "challengeList", "routineFeedback", "routineTodayLink",
      "routineTodayText", "routineTodayDone", "routineTodayDoneText", "homeTodoCard", "piModeBadge", "piUserLine", "piConnectBtn", "piLogoutBtn", "piHint", "piRow",
      "homeSpChip", "spChipNum", "spBalance", "spBalanceWrap", "spToday",
      "homePinChip", "homePinGem", "gemCard", "gemMedallion", "gemMedallionCore",
      "gemCurrent", "pinLadder", "gemGiftBtn", "collectionStrip", "collectionCount",
      "collectionEmpty", "giftOverlay", "giftModal", "giftClose", "giftPill",
      "giftModes", "giftModeDirect", "giftModeRandom", "giftHint",
      "giftPreview", "themeGrid", "giftMintBtn", "giftRedraw", "giftMore", "cardviewOverlay",
      "cardviewModal", "cardviewClose", "cardviewTitle", "cardviewSheet", "cardviewDone",
      "spToggle", "spDetail", "gemToggle", "gemDetail", "collectionToggle", "collectionCard",
      "spRuleAttend", "spRuleRoutine", "spRulePractice",
      "guideSpAttend", "guideSpRoutine", "guideSpPractice",
      "piAuthBtn", "piAuthLabel", "tabRoutine", "tabRoutineLabel", "tabPi", "tabPiLabel",
      "piLoginOverlay", "piLoginCard", "piLoginClose", "piLoginBtn", "piLoginDemoNote",
      "piAmountChips", "piMemo", "piOfferBtn", "piStatus", "piRecentToggle",
      "piA2uCard", "piA2uRow", "piA2uBtn", "piA2uStatus", "piA2uNote",
      "piRefundCard", "piRefundCount", "piRefundEmpty", "piRefundList", "piRefundStatus", "piRefundLoad",
      "piRefundToggle", "piRefundBody",
      "piRecentLabel", "piRecentCount", "piRecentSummary", "piRecentList",
      "piShareCard", "shareApps", "shareMusicGo", "musicCredit",
      "solidCount", "solidMine", "resetDataBtn", "minuteSheet", "minuteTitle",
      "minuteClose", "breathRing", "minuteTime", "minuteStep", "minuteText", "minuteFor",
      "minuteVoiceRow", "minuteVoiceBtn", "minuteSoundRow", "minuteSoundBtn", "minuteSoundIco",
      "minuteSoundState", "minuteStartBtn", "minuteDoneBtn", "toast", "tabbar",
      "attendOverlay", "attendModal", "attendClose", "attendStreak", "attendTitle",
      "attendPlus", "attendBeads", "attendProgress", "attendBless", "attendBlessLabel",
      "attendBlessText", "attendBlessRef", "attendDoneBtn", "attendSeal", "attendSealText",
      "attendTracker", "attBeads", "attStreak", "attTotal", "attBadges", "attendOpenBtn"
    ].forEach(function (id) { el[id] = $(id); });
  }

  /* ----------------------------------------------------------------- toast */
  var toastTimer = null;
  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2600);
  }

  function buzz(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { /* ignore */ }
  }

  /* ----------------------------------------------------------- touch polish */
  /* Decoration only: a soft light where the finger landed, and one short pulse
     on whatever a tap just changed. Nothing here decides what a tap does, and
     none of it runs when the reader has asked the system for less motion. */
  var reducedMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function motionOK() { return !reducedMotion; }

  // Controls whose own look does not change under a tap: the light gives the
  // thumb an answer. The mood chips and routine rows are not on this list —
  // they re-draw themselves and answer with a pulse of their own below.
  // The two dialog × buttons stay off it as well: .ripple-host makes a node
  // position: relative, and these × are absolutely placed in their panel's
  // corner — the glow's class would leave the button under a finger that had
  // already landed, so the release fell outside it and the dialog never shut.
  var RIPPLE_TARGETS = ".tab, .mode-opt, .mode-card, .seg, .med-dur, .quick-chip, " +
    ".amount-chip, .vseg, .btn, .chip-btn, .step-jump, .bead-btn, .icon-btn, " +
    ".help-btn, .lang-toggle, .pi-auth-pill, .login-btn, .text-link";

  function spawnRipple(node, x, y) {
    var rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (!node.classList.contains("ripple-host")) node.classList.add("ripple-host");
    var size = Math.max(rect.width, rect.height) * 2.4;
    var dot = document.createElement("span");
    dot.className = "tap-ripple";
    dot.setAttribute("aria-hidden", "true");
    dot.style.width = size + "px";
    dot.style.height = size + "px";
    dot.style.left = (x - rect.left - size / 2) + "px";
    dot.style.top = (y - rect.top - size / 2) + "px";
    node.appendChild(dot);
    window.setTimeout(function () {
      if (dot.parentNode) dot.parentNode.removeChild(dot);
    }, 560);
  }

  // Re-start a one-shot class on a node: remove, reflow, add — the same trick
  // the bead button uses for its flash. Timers here never touch app state.
  function flash(node, cls, ms) {
    if (!node || !motionOK()) return;
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    window.setTimeout(function () { node.classList.remove(cls); }, ms || 620);
  }

  // The routine's ticks live on the home plate only since 2026-12-09; the
  // routine tab's own copy of the list is gone, so this stays one list wide.
  function flashTodo(key, on) {
    [el.todoList].forEach(function (list) {
      if (!list) return;
      flash(list.querySelector('[data-todo="' + key + '"]'), on ? "is-just-on" : "is-just-off", 640);
    });
  }

  /* ------------------------------------------------------------- date logic */
  function greetingKey(hour) {
    if (hour < 5) return "greet.night";
    if (hour < 12) return "greet.morning";
    if (hour < 18) return "greet.afternoon";
    if (hour < 22) return "greet.evening";
    return "greet.night";
  }

  /* The home plate follows the clock: the garden shrine in the morning, the
     sunbeam chapel through the middle of the day, the blue-lit altar in the
     evening. The boundaries are the greeting's own (5 / 12 / 18); the late
     night keeps the evening plate, since the blue-lit altar is the one that
     belongs to the dark. styles.css maps each slot to its plate keyed on
     <body data-hero>. */
  function heroSlot(hour) {
    if (hour >= 5 && hour < 12) return "morning";
    if (hour >= 12 && hour < 18) return "day";
    return "evening";
  }
  function paintHeroSlot() {
    document.body.setAttribute("data-hero", heroSlot(new Date().getHours()));
  }

  function todayKey() { return dateKey(new Date()); }
  function todayMood() {
    return state.moodByDate[todayKey()] || null;
  }

  var VERSE_KEYS = ["rest", "peace", "trust", "forgive", "thanks", "hope", "stillness", "courage", "lonely"];
  function verseOfDay() {
    var d = new Date();
    return D.verses[VERSE_KEYS[dayOfYear(d) % VERSE_KEYS.length]];
  }

  // The mind mode's daily line: its own little table, one turning up each day.
  // (See mindLineOfDay below.)
  function mindLineOfDay() {
    var lines = D.mindLines || [];
    if (!lines.length) return { text: { ko: "", en: "" } };
    return lines[dayOfYear(new Date()) % lines.length];
  }

  // The word under the mood chips turns with the date rather than with the
  // visit. Each heart carries seven words per mode, and the day of the year
  // picks one: the same day always reads the same, and tomorrow brings a
  // different sentence for all six hearts. The heart's own place in the row
  // offsets where it starts, so the six do not all turn to their first word
  // on the same morning.
  function moodWordFor(moodKey, modeName, date) {
    var list = D.moodMessagesFor ? D.moodMessagesFor(moodKey, modeName) : [];
    if (!list.length) return "";
    var index = 0;
    D.moods.forEach(function (m, i) { if (m.key === moodKey) index = i; });
    var day = dayOfYear(date || new Date());
    return L(list[(day + index) % list.length]);
  }

  /* -------------------------------------------------------------- routine */
  /* The routine has room for both modes' small daily things in one day object,
     so a reader who visits both screens keeps one streak: the Catholic three
     (prayer · rosary · word) and the mind-care three (breath · the day's line ·
     journal). Each screen shows only its own three. A finished meditation is
     still recorded for the day (and the streak) but is not listed: the screen's
     own CTA already invites it, so the list does not repeat the same act. */
  var ROUTINE_KEYS = ["prayer", "rosary", "word", "breath", "mindLine", "meditation", "journal"];
  var TODO_KEYS = {
    catholic: ["prayer", "rosary", "word"],
    mind: ["breath", "mindLine", "journal"]
  };
  // A reflection note is never asked for (2026-12-22 midpoint feedback: "Keep
  // personal reflections optional" / "resume a short routine without requiring
  // a journal entry"): the note keeps its row as an optional practice, marked
  // 선택, and stays out of the day's N/M count — the breath and the line alone
  // complete the mind-care routine.
  var TODO_OPTIONAL = { mind: ["journal"] };
  function todoOptional(key) {
    var list = TODO_OPTIONAL[mode] || [];
    return list.indexOf(key) !== -1;
  }
  function todoRequiredKeys() {
    return todoKeys().filter(function (k) { return !todoOptional(k); });
  }
  var TODO_LABEL = {
    prayer: "home.todo.prayer",
    rosary: "home.todo.rosary",
    word: "home.todo.word",
    breath: "home.todo.breath",
    mindLine: "home.todo.mindLine",
    meditation: "home.todo.meditation",
    journal: "home.todo.journal"
  };
  function todoMeta(key) {
    // The size appears only where the label does not already carry it: the
    // rosary's label says "1단" / "one decade", and ten beads is what a decade
    // is. Everything else would repeat its own label ("마음 명상 10분 10분",
    // "One minute of breathing 1 min").
    return key === "rosary" ? t("rosary.beadCount") : "";
  }
  function todoKeys() { return TODO_KEYS[mode] || TODO_KEYS.mind; }

  /* One row of the small routine offers two doors: the circle ticks the day,
     and for the gratitude note the words themselves open the coach, where the
     note is actually written. The row that carries the second door says so with
     "data-go" so one delegated click can tell the two targets apart. */
  function todoGo(key) { return key === "journal" ? "coach" : ""; }

  function routineFor(key) {
    return state.routine[key] || {};
  }

  function hasAny(key) {
    var r = state.routine[key];
    if (!r) return false;
    for (var i = 0; i < ROUTINE_KEYS.length; i++) {
      if (r[ROUTINE_KEYS[i]]) return true;
    }
    return false;
  }

  function currentStreak() {
    var count = 0;
    var cursor = new Date();
    if (!hasAny(dateKey(cursor))) cursor = addDays(cursor, -1);
    while (hasAny(dateKey(cursor))) {
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  }

  function refreshBest() {
    var s = currentStreak();
    if (s > state.best) state.best = s;
    return s;
  }

  function recordRoutine(key, opts) {
    var k = todayKey();
    var day = state.routine[k] || (state.routine[k] = {});
    if (day[key]) return false;
    day[key] = true;
    refreshBest();
    save();
    // A finished act is what the routine itself is worth, and a prayed decade,
    // a breathed minute or a finished sit carries the practice bonus on top.
    // Both are credited once a day under their own key.
    spAward("routine:" + key, SP_RULES.routine);
    if (SP_PRACTICE_KEYS.indexOf(key) !== -1) spAward("practice:" + key, SP_RULES.practice);
    // A held theme card tops its own act up by a few points, once a day.
    awardBoosters(routineAct(key));
    renderHeader();
    renderHome();
    renderRoutine();
    if (opts && opts.silent !== true) {
      toast("✓ " + t(TODO_LABEL[key]));
    }
    return true;
  }

  function toggleRoutine(key) {
    var k = todayKey();
    var day = state.routine[k] || (state.routine[k] = {});
    day[key] = !day[key];
    // Ticking a row is worth the routine's own SP, once: unticking never takes
    // SP back, and ticking it again the same day cannot pay twice.
    if (day[key]) spAward("routine:" + key, SP_RULES.routine);
    if (day[key]) awardBoosters(routineAct(key));
    refreshBest();
    save();
    renderHeader();
    renderHome();
    renderRoutine();
    flashTodo(key, !!day[key]);
    var card = key === "word" ? el.verseCheckBtn : key === "mindLine" ? el.mindLineCheckBtn : null;
    if (card) flash(card, day[key] ? "is-just-on" : "is-just-off", 640);
  }

  /* ----------------------------------------------------------- soul points */
  /* 소울포인트 (SP) is the app's own activity point: it gathers from what is
     already done inside the app — the day's check-in, a small routine, a
     prayed decade or a finished sit — and it is never Pi. The three amounts
     below are the only source of SP, and every credit is filed under a stable
     key for its day, so a second tick of the same row, a reload, or a decade
     prayed twice cannot pay twice. */
  var SP_RULES = { attend: 10, routine: 10, practice: 15 };
  // A routine key that is also one of the three practice acts carries the
  // practice bonus on top of its own row: the rosary's decade, the minute's
  // breath, the finished meditation. Marking a word read or the one-minute
  // prayer is only its row.
  var SP_PRACTICE_KEYS = ["rosary", "breath", "meditation"];

  /* The day's ledger of what has already paid. The day rolls over here, on
     first use: the balance stays and the day's own number starts again. */
  function spToday() {
    var sp = state.sp;
    var today = todayKey();
    if (!sp.earned || typeof sp.earned !== "object") sp.earned = {};
    if (!Array.isArray(sp.history)) sp.history = [];
    if (sp.todayDate !== today) {
      sp.todayDate = today;
      sp.todayEarned = 0;
    }
    var row = sp.earned[today];
    if (!row || typeof row !== "object") row = sp.earned[today] = {};
    return row;
  }

  /* Old day ledgers are only there to stop a second credit; forty days is
     plenty, and the file stays small for someone who keeps the app for years. */
  function spPrune() {
    var days = Object.keys(state.sp.earned).sort();
    while (days.length > 40) delete state.sp.earned[days.shift()];
    if (state.sp.history.length > 300) state.sp.history.length = 300;
  }

  /* Credit `amount` under `key`, once a day. Returns what was added (0 when
     the act had already paid), so the caller can stay quiet about a repeat. */
  function spAward(key, amount) {
    var n = Math.max(0, Math.floor(Number(amount) || 0));
    if (!key || !n) return 0;
    var row = spToday();
    if (row[key]) return 0;
    row[key] = n;
    state.sp.balance = Math.max(0, Math.floor(Number(state.sp.balance) || 0)) + n;
    state.sp.todayEarned = Math.max(0, Math.floor(Number(state.sp.todayEarned) || 0)) + n;
    state.sp.history.unshift({
      date: state.sp.todayDate,
      key: key,
      amount: n,
      at: new Date().toISOString()
    });
    spPrune();
    save();
    renderSp();
    return n;
  }

  /* The home badge and the routine tab's card are two views of one number, so
     they are painted together whenever the balance or the day moves. */
  function renderSp() {
    var sp = state.sp;
    spToday();
    var balance = Math.max(0, Math.floor(Number(sp.balance) || 0));
    var today = Math.max(0, Math.floor(Number(sp.todayEarned) || 0));
    if (el.spChipNum) el.spChipNum.textContent = String(balance);
    if (el.homeSpChip) {
      el.homeSpChip.setAttribute("aria-label", t("sp.homeAria", { n: balance }));
      el.homeSpChip.setAttribute("title", t("sp.balanceAria", { n: balance }));
    }
    if (el.spBalance) el.spBalance.textContent = String(balance);
    if (el.spBalanceWrap) el.spBalanceWrap.setAttribute("aria-label", t("sp.balanceAria", { n: balance }));
    if (el.spToday) {
      el.spToday.textContent = today > 0 ? t("sp.today", { n: today }) : t("sp.todayNone");
      el.spToday.classList.toggle("is-zero", today <= 0);
    }
    // The routine tab's three rules and the ⓘ guide sheet's three chips are
    // the same three amounts, so both are painted from SP_RULES here.
    [[el.spRuleAttend, SP_RULES.attend],
      [el.spRuleRoutine, SP_RULES.routine],
      [el.spRulePractice, SP_RULES.practice],
      [el.guideSpAttend, SP_RULES.attend],
      [el.guideSpRoutine, SP_RULES.routine],
      [el.guideSpPractice, SP_RULES.practice]].forEach(function (pair) {
        if (pair[0]) pair[0].textContent = t("sp.ruleAmount", { n: pair[1] });
      });
    applyFold("sp");
  }

  /* -------------------------------------------------------- daily attendance */
  /* One bead a day, never two. The record is taken on the first load of the
     day — the count, the streak, and the tier the new bead completes — and both
     the routine card and the day's own card read that one record, so the ten
     beads in hand are always the ten beads of the decade today's bead fell in. */
  var attend = { open: false, info: null, pending: false, returnFocus: null };

  function attendanceToday() {
    return state.attendance.lastDate === todayKey();
  }

  /* Which decade the total lands in, and how many of its ten beads are filled.
     The tenth bead closes a decade, so day 10 fills all ten and day 11 starts
     the next one with a single bead. */
  function decadeView(total) {
    var n = Math.max(0, Number(total) || 0);
    if (!n) return { decade: 1, filled: 0 };
    var filled = ((n - 1) % 10) + 1;
    var decade = Math.min(ATTEND_MILESTONES.length, Math.floor((n - 1) / 10) + 1);
    return { decade: decade, filled: filled };
  }

  function milestoneTier(m) {
    var i = ATTEND_MILESTONES.indexOf(m);
    return i === -1 ? String(m) : t("attend.ms" + (i + 1));
  }

  function nextMilestone(total) {
    for (var i = 0; i < ATTEND_MILESTONES.length; i++) {
      if (ATTEND_MILESTONES[i] > total) return ATTEND_MILESTONES[i];
    }
    return null;
  }

  /* Counts today's bead, once. Returns what the day added, or null when today
     was already counted (a reload, a second visit, a screen restored). */
  function recordAttendance() {
    var a = state.attendance;
    var today = todayKey();
    if (a.lastDate === today) return null;
    var yesterday = dateKey(addDays(new Date(), -1));
    a.streak = a.lastDate === yesterday ? (Number(a.streak) || 0) + 1 : 1;
    a.total = (Number(a.total) || 0) + 1;
    a.lastDate = today;
    // The day's bead is also the day's first SP: one check-in, ten points.
    spAward("attend", SP_RULES.attend);
    awardBoosters("attend");
    var unlocked = [];
    ATTEND_MILESTONES.forEach(function (m) {
      if (a.total >= m && a.badges.indexOf(m) === -1) {
        a.badges.push(m);
        unlocked.push(m);
      }
    });
    a.badges.sort(function (x, y) { return x - y; });
    save();
    renderHeader();
    renderAttendanceCard();
    return {
      total: a.total,
      streak: a.streak,
      date: today,
      unlocked: unlocked,
      milestone: unlocked.length ? unlocked[unlocked.length - 1] : null
    };
  }

  /* Today's record as the card sees it, for the small button that opens the
     day's card again. A tier is celebrated on the day it is reached, not every
     time the card is opened afterwards. */
  function attendanceSnapshot() {
    var a = state.attendance;
    var onTier = a.lastDate === todayKey() && ATTEND_MILESTONES.indexOf(a.total) !== -1;
    return {
      total: a.total,
      streak: a.streak,
      date: a.lastDate,
      unlocked: [],
      milestone: onTier ? a.total : null
    };
  }

  /* Ten beads on a hairline of thread. The lit part of the thread reaches the
     middle of the last filled bead, so the beads and the thread agree about
     where the walk has got to. */
  function paintBeadRow(row, filled, opts) {
    if (!row) return;
    var f = Math.max(0, Math.min(10, Number(filled) || 0));
    var today = opts && opts.today ? opts.today : 0;
    row.style.setProperty("--fill-num", f > 1 ? String((f - 1) / 9) : "0");
    row.innerHTML = "";
    for (var i = 1; i <= 10; i++) {
      var bead = document.createElement("span");
      bead.className = "bead" + (i <= f ? " is-filled" : "") + (i === today ? " is-today" : "");
      row.appendChild(bead);
    }
  }

  function paintAttendance() {
    var info = attend.info || attendanceSnapshot();
    var mind = mode === "mind";
    var view = decadeView(info.total);

    if (el.attendStreak) {
      el.attendStreak.textContent = t(info.streak === 1 ? "attend.streakOne" : "attend.streak", { n: info.streak });
    }
    if (el.attendTitle) el.attendTitle.textContent = t(mind ? "attend.titleMind" : "attend.titleCatholic");
    if (el.attendPlus) el.attendPlus.textContent = t(mind ? "attend.plusMind" : "attend.plusCatholic");
    if (el.attendBeads) {
      el.attendBeads.setAttribute("aria-label", t("attend.beadsAria", { n: view.filled }));
      paintBeadRow(el.attendBeads, view.filled, { today: view.filled });
    }

    var m = info.milestone;
    if (el.attendSeal) {
      // The tier a new bead just completed, worn as a small gold seal between
      // the streak line and the blessing it comes with.
      el.attendSeal.hidden = !m;
      if (m && el.attendSealText) {
        el.attendSealText.textContent = milestoneTier(m) + " · " + t("attend.days", { n: m });
      }
    }
    if (el.attendProgress) {
      var html;
      if (m) {
        var tier = milestoneTier(m);
        var top = m === ATTEND_MILESTONES[ATTEND_MILESTONES.length - 1];
        var cheer = top
          ? t(mind ? "attend.celebrateFullMind" : "attend.celebrateFull")
          : t(mind ? "attend.celebrateMind" : "attend.celebrate", { tier: tier });
        var done = t(mind ? "attend.progressDoneMind" : "attend.progressDone", { total: info.total, tier: tier });
        html = '<em class="att-cheer">' + escapeHtml(cheer) + "</em>" +
          '<span class="att-count">' + escapeHtml(done) + "</span>";
      } else {
        var next = nextMilestone(info.total);
        var left = Math.max(0, (next === null ? info.total : next) - info.total);
        var line = mind
          ? t(info.total === 1 ? "attend.progressMindOne" : "attend.progressMind",
              { total: info.total, left: left })
          : t(info.total === 1 ? "attend.progressOne" : "attend.progress",
              { total: info.total, tier: milestoneTier(next), left: left });
        html = '<span class="att-count">' + escapeHtml(line) + "</span>";
      }
      el.attendProgress.innerHTML = html;
    }

    if (el.attendBless) {
      if (m) {
        var verse = mind ? null : D.verses[D.attendance.verse[m]];
        var ref = verse ? L(verse.ref) : "";
        el.attendBless.hidden = false;
        el.attendBlessLabel.textContent = t(mind ? "attend.blessMind" : "attend.blessCatholic");
        el.attendBlessText.textContent = verse ? L(verse.text) : L(D.attendance.quotes[m]);
        el.attendBlessRef.textContent = ref;
        el.attendBlessRef.hidden = !ref;
      } else {
        el.attendBless.hidden = true;
      }
    }
  }

  function renderAttendanceCard() {
    if (!el.attBeads) return;
    var a = state.attendance;
    var mind = mode === "mind";
    var view = decadeView(a.total);
    paintBeadRow(el.attBeads, view.filled, {});
    if (el.attStreak) el.attStreak.textContent = "🔥 " + t("attend.streakShort", { n: a.streak });
    if (el.attTotal) {
      var totalKey = mind
        ? (a.total === 1 ? "attend.totalDropsOne" : "attend.totalDrops")
        : (a.total === 1 ? "attend.totalBeadsOne" : "attend.totalBeads");
      el.attTotal.textContent = t(totalKey, { n: a.total });
    }
    if (!el.attBadges) return;
    el.attBadges.innerHTML = "";
    ATTEND_MILESTONES.forEach(function (m, i) {
      var on = a.badges.indexOf(m) !== -1;
      var tier = t("attend.ms" + (i + 1));
      var days = t("attend.days", { n: m });
      var chip = document.createElement("span");
      chip.className = "ms-chip" + (on ? " is-on" : "");
      chip.setAttribute("data-ms", String(m));
      chip.setAttribute("title", mind ? days : tier + " · " + days);
      // The day count leads and the tier's name follows, so the five counts
      // line up across the row even when "5단 한 꿰미" wraps to a second line.
      chip.innerHTML = '<i class="ms-dot" aria-hidden="true"></i>' +
        '<span class="ms-days">' + escapeHtml(days) + "</span>" +
        (mind ? "" : '<b class="ms-tier">' + escapeHtml(tier) + "</b>");
      el.attBadges.appendChild(chip);
    });
  }

  function openAttendance(info) {
    if (!el.attendOverlay) return;
    attend.info = info || attend.info || attendanceSnapshot();
    attend.open = true;
    attend.pending = false;
    el.attendOverlay.hidden = false;
    document.body.classList.add("attend-open");
    paintAttendance();
    if (el.attendModal && el.attendModal.focus) {
      try { el.attendModal.focus({ preventScroll: true }); } catch (err) { el.attendModal.focus(); }
    }
  }

  function closeAttendance() {
    if (!el.attendOverlay || !attend.open) return;
    attend.open = false;
    el.attendOverlay.hidden = true;
    document.body.classList.remove("attend-open");
    var back = attend.returnFocus;
    attend.returnFocus = null;
    if (back && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  /* The day's card waits for the first visit's welcome to finish, so two
     dialogs never sit on top of each other. */
  function showAttendanceIfDue() {
    if (!attend.pending) return;
    if (welcome.open || piLogin.open || minute.open) return;
    openAttendance();
  }

  function startAttendance() {
    var rec = recordAttendance();
    if (!rec) return;
    attend.info = rec;
    attend.pending = true;
    showAttendanceIfDue();
  }

  /* A phone left open overnight: the next day's bead is added when the app
     comes back to the front, and its card is offered then rather than waiting
     for a reload. The coach's composer is left alone mid-sentence. */
  function rolloverAttendance() {
    if (document.hidden || attendanceToday()) return;
    var rec = recordAttendance();
    if (!rec) return;
    attend.info = rec;
    attend.pending = true;
    if (activeTab !== "coach") showAttendanceIfDue();
  }

  function renderHeader() {
    var streak = currentStreak();
    el.streakPill.hidden = streak <= 0;
    el.streakPill.innerHTML = "🔥 <b>" + streak + "</b>";
  }

  /* ------------------------------------------------------------------ i18n */
  /* A node may carry one Korean/English key for each mode: data-i18n is the
     Catholic copy, data-i18n-mind the mind-care copy. Only the label changes,
     never the layout, so both modes share one DOM. */
  function keyFor(node) {
    var mindKey = node.getAttribute("data-i18n-mind");
    return mode === "mind" && mindKey ? mindKey : node.getAttribute("data-i18n");
  }

  function applyI18n() {
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(keyFor(nodes[i]));
    }
    var ph = document.querySelectorAll("[data-i18n-placeholder]");
    for (var j = 0; j < ph.length; j++) {
      var mindPh = ph[j].getAttribute("data-i18n-placeholder-mind");
      var key = mode === "mind" && mindPh ? mindPh : ph[j].getAttribute("data-i18n-placeholder");
      ph[j].setAttribute("placeholder", t(key));
    }
    var ar = document.querySelectorAll("[data-i18n-aria]");
    for (var k = 0; k < ar.length; k++) {
      ar[k].setAttribute("aria-label", t(ar[k].getAttribute("data-i18n-aria")));
    }
    document.documentElement.lang = lang;
    document.title = "SoulSync · " + t("common.docTitle");
    // The welcome sheet's music line names the note by its mark, so the mark is
    // set in its own violet span after each translation pass — the eye finds
    // where the music switch lives without reading the sentence twice.
    var hint = document.getElementById("welcomeBgmHint");
    if (hint) hint.innerHTML = escapeHtml(hint.textContent).replace(/♫/g, '<b class="hint-mark">♫</b>');
    // The compact button wears the current language's own tag (KR · EN · 中文 ·
    // VI · JP) and the menu marks the row that is already open.
    if (el.langToggleTag) el.langToggleTag.textContent = (D.langTags && D.langTags[lang]) || lang.toUpperCase();
    if (el.langToggle) {
      el.langToggle.setAttribute("aria-label", t("common.langSwitch"));
      el.langToggle.setAttribute("aria-expanded", langMenuOpen ? "true" : "false");
    }
    if (el.langDropdown) {
      var items = el.langDropdown.querySelectorAll("[data-lang]");
      for (var n = 0; n < items.length; n++) {
        items[n].setAttribute("aria-checked", items[n].getAttribute("data-lang") === lang ? "true" : "false");
      }
    }
    // The welcome sheet's language pill wears the same language as the header's
    // (its options are the native names, so only the selection has to move).
    if (el.welcomeLang) {
      el.welcomeLang.value = lang;
      el.welcomeLang.setAttribute("aria-label", t("common.langSwitch"));
    }
    // The account pill and the routine tab name carry state, not just copy, so
    // they are painted again after every label has been reset.
    syncPiChrome();
    // The header's note names the next tap in the language now chosen.
    renderBgm();
    // The deck under the wordmark is a long line in a narrow column beside
    // three pills: when it cannot sit whole it takes a second line instead of
    // ending in an ellipsis. Re-measured after every language change.
    fitBrandTagline();
  }

  /* The masthead's deck. On a 390px phone the brand column is about 143px wide
     beside three header pills, and "Mind, breath, and the rhythm of the day"
     needs about 194px: the line used to end in a mid-sentence ellipsis
     ("…the rhythm of…"), which reads as a mistake. When the phrase cannot sit on
     the one line the header was tuned to, the deck is given a second line and
     keeps every word; in Korean, which fits, nothing changes at all. */
  function fitBrandTagline() {
    var tag = document.querySelector(".brand-text p");
    if (!tag) return;
    tag.classList.remove("is-deck");
    tag.style.fontSize = "";
    if (tag.scrollWidth > tag.clientWidth + 0.5) tag.classList.add("is-deck");
  }

  /* ------------------------------------------------------------------ HOME */
  function renderHome() {
    var now = new Date();
    paintHeroSlot();
    el.todayLabel.textContent = new Intl.DateTimeFormat(locale(), {
      month: "long", day: "numeric", weekday: "long"
    }).format(now);
    el.greeting.textContent = t(greetingKey(now.getHours()));

    // mood chips
    el.moodChips.innerHTML = "";
    var selected = todayMood();
    D.moods.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mood-chip" + (selected === m.key ? " is-selected" : "");
      b.setAttribute("data-mood", m.key);
      b.setAttribute("aria-pressed", selected === m.key ? "true" : "false");
      b.innerHTML = '<span class="emoji" aria-hidden="true">' + m.emoji + "</span><span>" + L(m.label) + "</span>";
      el.moodChips.appendChild(b);
    });

    // message — the mind mode speaks without any faith language, and the word
    // turns with the date so a returning visitor is not met by the same line
    var mood = null;
    D.moods.forEach(function (m) { if (m.key === selected) mood = m; });
    var moodText = mood ? moodWordFor(mood.key, mode, now) : "";
    el.moodMessage.textContent = moodText || t("home.pickMoodFirst");

    // today's scripture (Catholic) or today's line (mind care)
    if (mode === "mind") {
      el.homeMindLineText.textContent = L(mindLineOfDay().text);
    } else {
      var v = verseOfDay();
      el.homeVerseText.textContent = v.text[lang];
      el.homeVerseRef.textContent = v.ref[lang];
    }

    // todo — optional rows (the gratitude note) carry their own 선택 tag and
    // stay out of the day's count, so no reflection is ever required.
    var day = routineFor(todayKey());
    var items = todoKeys().map(function (key) {
      return { key: key, label: t(TODO_LABEL[key]), meta: todoMeta(key), optional: todoOptional(key) };
    });
    var requiredTotal = todoRequiredKeys().length;
    var doneCount = 0;
    el.todoList.innerHTML = "";
    items.forEach(function (it) {
      var done = !!day[it.key];
      if (done && !it.optional) doneCount += 1;
      var li = document.createElement("li");
      li.className = "todo-item" + (done ? " is-done" : "") + (it.optional ? " is-optional" : "");
      li.setAttribute("data-todo", it.key);
      li.setAttribute("role", "checkbox");
      li.setAttribute("aria-checked", done ? "true" : "false");
      li.tabIndex = 0;
      var go = todoGo(it.key);
      if (go) {
        li.setAttribute("data-go", go);
        li.classList.add("has-go");
      }
      li.innerHTML =
        '<span class="check" aria-hidden="true">✓</span>' +
        '<span class="label">' + it.label + "</span>" +
        (it.optional ? '<span class="opt-tag">' + t("home.todoOptional") + "</span>" : "") +
        '<span class="meta">' + (done ? t("rosary.complete") : it.meta) + "</span>";
      el.todoList.appendChild(li);
    });
    el.todoProgress.textContent = t("home.todoProgress", { done: doneCount, total: requiredTotal });
    el.todoHint.textContent = doneCount === requiredTotal ? t("home.todoAllDone") : t("home.todoHint");

    paintCardChecks();
    renderHeader();
  }

  /* The two daily cards each carry the same tick as one of the routine rows:
     the Catholic word and the mind-care line. The card and the list are two
     views of one record, so neither can drift from the other. */
  var CARD_CHECKS = [
    { btn: "verseCheckBtn", key: "word", off: "home.verseCheckOff", on: "home.verseCheckOn" },
    { btn: "mindLineCheckBtn", key: "mindLine", off: "home.mindLineCheckOff", on: "home.mindLineCheckOn" }
  ];
  function paintCardChecks() {
    CARD_CHECKS.forEach(function (c) {
      var btn = el[c.btn];
      if (!btn) return;
      var done = !!routineFor(todayKey())[c.key];
      btn.classList.toggle("is-done", done);
      btn.setAttribute("aria-pressed", done ? "true" : "false");
      btn.setAttribute("aria-label", t(done ? c.on : c.off));
    });
  }

  function selectMood(key) {
    state.moodByDate[todayKey()] = key;
    save();
    buzz(8);
    renderHome();
    // The chosen chip breathes once: the answer lands before the message does.
    flash(el.moodChips.querySelector('[data-mood="' + key + '"]'), "is-bloom", 660);
    var mood = null;
    D.moods.forEach(function (m) { if (m.key === key) mood = m; });
    if (mood && mode === "catholic") {
      // Keep the rosary recommendation in sync with today's heart.
      state.rosary.mystery = mood.mystery;
      save();
      rosary = window.SS_ROSARY.create(mood.mystery);
      renderRosary();
    }
  }

  /* ---------------------------------------------------------------- ROSARY */
  function currentPrayerData() {
    var step = rosary.step;
    if (!step) return null;
    if (step.kind === "meditation") {
      var m = D.mysteries[rosary.mystery];
      var item = m.items[step.decade];
      return { title: L(item.name), text: L(item.meditation), seconds: 15, meditation: true };
    }
    var p = D.prayers[step.kind];
    return { title: L(p.title), text: L(p.text), seconds: p.seconds, meditation: false };
  }

  /* The progress line doubles as the seek control: it shows how far the current
     prayer has come, and a finger can pull the prayer itself forward or back. */
  function setProgress(frac) {
    var pct = Math.max(0, Math.min(1, frac || 0));
    el.stepProgress.style.width = (pct * 100).toFixed(2) + "%";
    if (el.seekThumb) {
      el.seekThumb.style.left = (pct * 100).toFixed(2) + "%";
      el.seekThumb.style.opacity = pct > 0.004 ? "1" : "0";
    }
    if (el.seekBar) el.seekBar.setAttribute("aria-valuenow", String(Math.round(pct * 100)));
  }

  function stepFraction() {
    if (auto.duration > 0) return Math.min(1, auto.elapsed / auto.duration);
    return rosary.total ? rosary.index / rosary.total : 0;
  }

  // A finger on the bar owns the clock meanwhile, so the auto timer does not
  // fight the hand.
  var seeking = false;
  function seekFromEvent(e) {
    var rect = el.seekBar.getBoundingClientRect();
    if (!rect.width) return;
    var point = (e.touches && e.touches.length) ? e.touches[0] : e;
    seekTo((point.clientX - rect.left) / rect.width);
  }
  function endSeek() {
    seeking = false;
    el.seekBar.classList.remove("is-touching");
  }

  // Move the prayer to a point on the bar: the clock, the bar and — when the
  // prayer's own recording is loaded — the voice all land on the same place.
  function seekTo(frac) {
    if (!rosary.step) return;
    var f = Math.max(0, Math.min(1, frac));
    if (!(auto.duration > 0)) auto.duration = stepSeconds() * 1000;
    auto.elapsed = Math.round(auto.duration * f);
    var a = prayerAudio;
    var name = rosaryAudioName();
    if (a && name && a.src && a.duration && a.src.indexOf(name + ".mp3") !== -1) {
      try {
        a.currentTime = Math.max(0, Math.min(a.duration - 0.05, a.duration * f));
      } catch (e) { /* ignore */ }
    }
    // A hand-placed position is worth keeping: ▶ carries on from here.
    if (!auto.on) auto.paused = true;
    setProgress(f);
  }

  // Step back or on by one prayer — for a bead that slipped past, or to begin
  // a particular prayer again.
  function jumpStep(delta) {
    var target = rosary.index + delta;
    if (target < 0 || target > rosary.total) return;
    beadFlash = null;
    decadeFlash = null;
    stopSpeech();
    rosary.setIndex(target);
    auto.elapsed = 0;
    auto.paused = false;
    if (auto.on) beginStepTimer();
    rosaryLive = !rosary.finished;
    renderRosary();
    if (auto.on) setProgress(0);
    syncAmbient();
    if (state.settings.voice) speakCurrent();
    buzz(6);
  }

  function renderRosary() {
    // mystery selector
    if (el.mysteryTabs.childElementCount !== 4) {
      el.mysteryTabs.innerHTML = "";
      Object.keys(D.mysteries).forEach(function (key) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "seg";
        b.setAttribute("data-mystery", key);
        el.mysteryTabs.appendChild(b);
      });
    }
    var tabs = el.mysteryTabs.querySelectorAll(".seg");
    for (var i = 0; i < tabs.length; i++) {
      var key = tabs[i].getAttribute("data-mystery");
      tabs[i].textContent = L(D.mysteries[key].short);
      tabs[i].classList.toggle("is-active", key === rosary.mystery);
      tabs[i].setAttribute("aria-pressed", key === rosary.mystery ? "true" : "false");
    }

    // recommendation line: the mystery's own days ride along in brackets, so
    // Sunday's Glorious set reads "영광의 신비 (수·일)" without the four short
    // tabs growing a character.
    var mood = todayMood();
    var rec = mood
      ? D.moods.filter(function (m) { return m.key === mood; })[0]
      : null;
    var shown = D.mysteries[rosary.mystery];
    function dayTagFor(set) { return set && set.days ? " (" + L(set.days) + ")" : ""; }
    if (rec) {
      var recMystery = D.mysteries[rec.mystery];
      el.rosaryRecNote.textContent =
        t("rosary.recLabel") + ": " + L(recMystery.label) + dayTagFor(recMystery) + " — " + t("rosary.recReason." + rec.mystery);
    } else {
      el.rosaryRecNote.textContent = t("rosary.dayLabel") + ": " + L(shown.label) + dayTagFor(shown);
    }

    // mystery list for this set
    var set = D.mysteries[rosary.mystery];
    var curDecade = rosary.currentDecade();
    var completed = rosary.completedDecades();
    el.mysteryStrip.innerHTML = "";
    set.items.forEach(function (item, idx) {
      var li = document.createElement("li");
      if (idx < completed) li.className = "is-done";
      else if (idx === curDecade) li.className = "is-current";
      li.innerHTML = '<span class="num">' + (idx + 1) + "</span><span>" + L(item.name) + "</span>";
      el.mysteryStrip.appendChild(li);
    });

    // decade dots
    var statuses = rosary.decadeStatus();
    el.decadeDots.innerHTML = "";
    statuses.forEach(function (st, idx) {
      var s = document.createElement("span");
      if (st === "done") s.className = "is-done";
      if (st === "current") s.className = "is-current";
      if (decadeFlash === idx) {
        s.className += " is-flash";
        decadeFlash = null;
      }
      el.decadeDots.appendChild(s);
    });

    // bead row
    var step = rosary.step;
    var beadsDone = rosary.beadsInDecade();
    el.beads.innerHTML = "";
    for (var b = 1; b <= 10; b++) {
      var dot = document.createElement("span");
      if (b <= beadsDone) dot.className = "is-done";
      else if (step && step.kind === "hailMary" && step.bead === b && step.decade !== null) dot.className = "is-now";
      // The bead just offered takes the light once, so a thumb can see where the
      // prayer has arrived even while the words say something new.
      if (beadFlash && beadFlash.decade === curDecade && beadFlash.bead === b) {
        if (b <= beadsDone) dot.className += " is-flash";
        beadFlash = null;
      }
      el.beads.appendChild(dot);
    }

    // labels
    var info = rosary.finished
      ? t("rosary.complete")
      : (curDecade < 0 ? t("rosary.opening") : t("rosary.decade", { n: curDecade + 1 }));
    el.rosaryStepInfo.textContent = info;

    // Every step reads at one size, so the text no longer swaps a size class.
    el.prayerText.classList.remove("is-compact");

    if (!step) {
      el.prayerLabel.textContent = t("rosary.complete");
      el.prayerText.textContent = t("rosary.closing");
      el.beadCounter.textContent = "5 / 5";
      el.beadBtn.disabled = true;
      el.beadBtnLabel.textContent = t("rosary.complete");
      el.rosaryDone.hidden = false;
    } else {
      var data = currentPrayerData();
      el.prayerLabel.textContent = data.title;
      el.prayerText.textContent = data.text;
      el.beadCounter.textContent = step.kind === "hailMary"
        ? t("rosary.bead", { n: step.bead })
        : (step.decade === null ? "" : t("rosary.decade", { n: step.decade + 1 }));
      el.beadBtn.disabled = false;
      el.beadBtnLabel.textContent = data.meditation ? t("rosary.beadBtnMed") : t("rosary.beadBtn");
      el.rosaryDone.hidden = true;
    }

    // The words arrive rather than appear: one short fade, and only when the
    // prayer itself changed — a settings tap must not disturb the text.
    if (rosary.index !== lastPrayerIndex) {
      lastPrayerIndex = rosary.index;
      flash(el.prayerText, "is-arriving", 340);
    }

    // A paused session keeps the bar exactly where it stopped; it only snaps to
    // a step boundary on a real step change, a reset or a fresh visit.
    if (!auto.on && !auto.paused) {
      setProgress(rosary.index / rosary.total);
    }
    if (el.prevStepBtn) {
      el.prevStepBtn.disabled = rosary.index <= 0;
      el.nextStepBtn.disabled = rosary.index >= rosary.total;
      el.prevStepBtn.setAttribute("aria-label", t("rosary.prevStep"));
      el.nextStepBtn.setAttribute("aria-label", t("rosary.nextStep"));
      el.seekBar.setAttribute("aria-label", t("rosary.seek"));
    }
    el.autoBtn.setAttribute("aria-pressed", auto.on ? "true" : "false");
    el.autoBtn.innerHTML = auto.on
      ? '<span aria-hidden="true">❚❚</span> <span>' + t("rosary.autoStop") + "</span>"
      : '<span aria-hidden="true">▶</span> <span>' + t("rosary.autoStart") + "</span>";
    el.voiceBtn.setAttribute("aria-pressed", state.settings.voice ? "true" : "false");
    el.voiceBtn.innerHTML = state.settings.voice
      ? '<span aria-hidden="true">🔊</span> <span>' + t("rosary.voiceOn") + "</span>"
      : '<span aria-hidden="true">🔈</span> <span>' + t("rosary.voiceOff") + "</span>";

    // The voice options unfold only while guidance is on, so the prayer card
    // stays quiet at rest.
    var voiceOn = !!state.settings.voice;
    el.voicePanel.hidden = !voiceOn;
    if (voiceOn !== voicePanelOpen) {
      voicePanelOpen = voiceOn;
      if (voiceOn) {
        el.voicePanel.classList.remove("is-open");
        void el.voicePanel.offsetWidth; // restart the unfold animation
        el.voicePanel.classList.add("is-open");
      }
    }
    markSeg(el.voiceGender, "data-gender", state.settings.voiceGender);
    markSeg(el.voicePace, "data-pace", state.settings.voicePace);

    // Cathedral background sound: on by default, one tap to silence it, with
    // its state written plainly so a glance is enough.
    var bgmOn = !!state.settings.ambient;
    el.bgmBtn.setAttribute("aria-pressed", bgmOn ? "true" : "false");
    el.bgmBtn.setAttribute("title", t("rosary.bgmLabel"));
    el.bgmBtn.setAttribute("aria-label", t("rosary.bgmLabel") + " · " + t(bgmOn ? "rosary.bgmOn" : "rosary.bgmOff"));
    el.bgmState.textContent = t(bgmOn ? "rosary.bgmOn" : "rosary.bgmOff");

    el.focusBtn.setAttribute("aria-pressed", state.settings.focus ? "true" : "false");
    el.phoneFrame.classList.toggle("focus-mode", !!state.settings.focus);
  }

  function markSeg(group, attr, value) {
    if (!group) return;
    var btns = group.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute(attr) === value ? "true" : "false");
    }
  }

  function advanceRosary(manual) {
    var before = rosary.step;
    if (!before) return;

    // Remember what has just been prayed, so the row can light that bead (or
    // that decade's dot) once when it is drawn again.
    if (before.kind === "hailMary" && before.decade !== null && before.bead) {
      beadFlash = { decade: before.decade, bead: before.bead };
    }
    if (before.kind === "fatima") decadeFlash = before.decade;

    rosary.next();
    buzz(6);

    // One decade prayed = today's rosary routine is complete (the MVP goal).
    if (before.kind === "hailMary" && before.stage === "decade" && before.bead === 10) {
      recordRoutine("rosary", { silent: true });
      chime("decade");
      addSolidarity(1);
      toast("🙏 " + t("rosary.decadeDone", { n: (before.decade + 1) }));
    }

    if (rosary.finished) {
      stopAuto();
      chime("finish");
      recordRoutine("rosary", { silent: true });
      try {
        if (el.rosaryDone.scrollIntoView) {
          el.rosaryDone.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (e) { /* older browsers */ }
    }

    rosaryLive = !rosary.finished;
    renderRosary();
    syncAmbient();
    if (auto.on && !rosary.finished) {
      beginStepTimer();
      speakCurrent();
    }
  }

  /* ------------------------------------------------------------ voice/chime */
  // A quiet register for prayer. The reader picks the voice's gender and the
  // pace; both live in settings, so an evening prayer keeps the same voice.
  //
  // When the device offers a voice of the chosen gender we use it and only
  // shade the pitch. When it offers a single ungendered voice (most Korean
  // phones), the pitch is the only lever left, so the two choices pull clearly
  // apart: a calm female register against a deep male one.
  var VOICE_PITCH = {
    female: { matched: 0.98, single: 0.90 },
    male: { matched: 0.84, single: 0.70 }
  };
  var VOICE_PACE = {
    slow: { rate: 0.80, factor: 1.25 },
    normal: { rate: 0.92, factor: 1.08 },
    fast: { rate: 1.06, factor: 0.94 }
  };
  var VOICE_GENDER = { female: true, male: true };
  // Name hints for the device's voice list. \b keeps "female" from reading as
  // "male", and "woman" as "man".
  var GENDER_HINT = {
    female: /\bfemale\b|\bwoman\b|\bgirl\b|여성|여자|yuna|sora|sunhi|heami|jimin|seoyeon|jiyeon|nara\b|hyeri|jiwoo|samantha|serena|victoria|karen|moira|tessa|zira|jenny|aria\b|emma|\bava\b|allison|susan/,
    male: /\bmale\b|\bman\b|\bboy\b|남성|남자|daniel|arthur|\binho\b|minjun|jihoon|jaeho|junho|seongjin|\bfred\b|\btom\b|aaron|\bguy\b|ryan|brian|matthew|david|\bmark\b|george|james/
  };

  var pickedVoice = {}; // "ko:female" → SpeechSynthesisVoice
  var voiceHooked = false;
  var liveUtterance = null; // keep a reference; some browsers drop unreferenced speech
  // The options are unfolded from the first paint when the voice is already on,
  // so a first visit does not look like someone just tapped the switch.
  var voicePanelOpen = !!state.settings.voice;

  function voiceGenderOf(v) {
    if (!v) return null;
    var name = ((v.name || "") + " " + (v.voiceURI || "")).toLowerCase();
    if (GENDER_HINT.female.test(name)) return "female";
    if (GENDER_HINT.male.test(name)) return "male";
    return null;
  }

  // Choose the calmest voice of the requested gender among those the device
  // offers.
  function bestVoice(code, gender) {
    var synth = window.speechSynthesis;
    var all = synth && synth.getVoices ? synth.getVoices() : [];
    if (!all || !all.length) return null;
    var want = code.slice(0, 2).toLowerCase();
    var pool = all.filter(function (v) {
      return (v.lang || "").toLowerCase().indexOf(want) === 0;
    });
    if (!pool.length) return null;
    function score(v) {
      var name = ((v.name || "") + " " + (v.voiceURI || "")).toLowerCase();
      var s = 0;
      if (/natural|neural|premium|enhanced|wavenet/.test(name)) s += 5;
      if (/google/.test(name)) s += 4; // usually the least robotic on Android/Chrome
      if (/yuna|sora|sunhi|heami|jimin|samantha|serena|daniel|arthur|moira/.test(name)) s += 2;
      if (/compact|espeak|pico|festival|robot/.test(name)) s -= 6;
      if (v.localService) s += 0.5; // keeps working offline
      var g = voiceGenderOf(v);
      if (g && g === gender) s += 6; // the chosen gender wins over a merely smoother voice
      else if (g) s -= 6;
      return s;
    }
    pool.sort(function (a, b) { return score(b) - score(a); });
    return pool[0] || null;
  }

  function pickVoice(code, gender) {
    var key = code.slice(0, 2).toLowerCase() + ":" + gender;
    if (!(key in pickedVoice)) pickedVoice[key] = bestVoice(code, gender);
    return pickedVoice[key];
  }

  // The voice list loads asynchronously on most devices, so re-resolve it once
  // it arrives and warm it up with a silent utterance.
  function prepareVoices() {
    var synth = window.speechSynthesis;
    if (!synth || typeof synth.getVoices !== "function") return;
    pickVoice(locale(), state.settings.voiceGender);
    if (voiceHooked || typeof synth.addEventListener !== "function") return;
    voiceHooked = true;
    synth.addEventListener("voiceschanged", function () {
      pickedVoice = {};
      pickVoice(locale(), state.settings.voiceGender);
    });
  }

  // The one place the chosen gender and pace become an utterance, so the rosary
  // and the 1-minute prayer always read with the same voice.
  function voiceProfile() {
    var gender = state.settings.voiceGender === "male" ? "male" : "female";
    var paceKey = VOICE_PACE[state.settings.voicePace] ? state.settings.voicePace : "slow";
    var pace = VOICE_PACE[paceKey];
    var v = pickVoice(locale(), gender);
    var matched = voiceGenderOf(v) === gender;
    return {
      gender: gender,
      pace: paceKey,
      rate: pace.rate,
      pitch: matched ? VOICE_PITCH[gender].matched : VOICE_PITCH[gender].single,
      voice: v || null,
      matched: matched
    };
  }

  // Slow reading should also leave more room before the next bead comes.
  function paceFactor() {
    var pace = VOICE_PACE[state.settings.voicePace] || VOICE_PACE.slow;
    return pace.factor;
  }

  function say(text, profile) {
    try {
      var code = locale();
      prepareVoices();
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = code;
      u.rate = profile.rate;
      u.pitch = profile.pitch;
      u.volume = 0.65; // under the pad, never a jump scare in a quiet room
      var v = profile.voice || pickVoice(code, profile.gender);
      if (v) u.voice = v;
      liveUtterance = u;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  /* ---------------------------------------------------------- prayer audio */
  // Most Android phones (Samsung Internet, KakaoTalk's in-app browser) offer a
  // single Korean voice through speechSynthesis, so a prayer came out in a
  // high, storybook register whatever gender was chosen. These recorded files
  // carry the calm voice itself — one set per gender, in every language the
  // app speaks — and an HTMLAudioElement plays them even where speechSynthesis
  // does not exist at all. A file that will not load still falls back to the
  // device voice as before.
  var PRAYER_AUDIO = {
    dir: {
      ko: { male: "audio/ko-male/", female: "audio/ko-female/" },
      en: { male: "audio/en-male/", female: "audio/en-female/" }
    },
    pace: { slow: 0.95, normal: 1.08, fast: 1.25 },
    // The recordings are mastered loud. Under the church organ (0.115) and the
    // meditation pad they should sit as one voice in the room, not arrive on
    // top of the reader: the user asked for "기본 볼륨을 좀 낮춰죠".
    volume: 0.6
  };
  // One <audio> for every recorded prayer: made on first use, then kept for the
  // life of the page. A phone hands playback to the element a tap started;
  // building a fresh Audio() inside the auto-advance timer asks for that
  // permission again, out of any gesture, and is refused — which is why the
  // rosary fell silent the moment it moved on from 성호경.
  var prayerAudio = null;
  var prayerAudioOnFail = null; // device-voice fallback for the request in flight
  var prayerAudioReq = 0;       // one id per request, so a stale event is ignored
  // The room before the words: when the organ starts with the prayer, the
  // recording is held back for its opening second (혀니 님: "음악이 먼저
  // 깔림좋은데 / 1초 만?"). `prayerIntroPending` says the words are waiting.
  var prayerIntroTimer = null;
  var prayerIntroPending = false;
  // The breath the step clock keeps after the recording's last word, so the next
  // prayer never steps on this one's tail.
  var PRAYER_TAIL = 1.2;

  function recordedVoiceOn() {
    return lang === "ko" || lang === "en";
  }

  // The recording follows the language the app is showing and the voice the
  // reader chose: EN + 남성 plays audio/en-male/, EN + 여성 audio/en-female/,
  // and the Korean pairs stay exactly as they were.
  function prayerAudioDir() {
    var set = PRAYER_AUDIO.dir[lang] || PRAYER_AUDIO.dir.ko;
    return set[state.settings.voiceGender] || set.female;
  }

  function prayerAudioRate() {
    return PRAYER_AUDIO.pace[state.settings.voicePace] || PRAYER_AUDIO.pace.slow;
  }

  // The rosary step's recording: the six prayers share one file each, and every
  // decade of every mystery has its own meditation.
  function rosaryAudioName() {
    var step = rosary.step;
    if (!step) return null;
    if (step.kind === "meditation") return rosary.mystery + "-" + step.decade;
    return D.prayers[step.kind] ? step.kind : null;
  }

  // The 1-minute step's recording for today's heart, or the generic set the
  // sheet falls back to when no mood is chosen yet.
  function minuteAudioName(idx) {
    var key = todayMood();
    var set = key && D.minute.byMood ? D.minute.byMood[key] : null;
    return (set && set.length ? "minute-" + key : "minute-default") + "-" + idx;
  }

  // The recording knows how long the prayer really takes, which is often longer
  // than the estimate drawn from its text. In the hands-free flow, let it finish
  // rather than cutting it off mid-sentence — only ever extend, and only for the
  // prayer the element is actually carrying.
  function fitStepToRecording(a) {
    if (!auto.on || !a || !isFinite(a.duration) || a.duration <= 0) return;
    var name = rosaryAudioName();
    if (name && a.src && a.src.indexOf(name + ".mp3") === -1) return;
    // A prayer that waits out the organ's opening second really takes that
    // second longer, so the step clock must not fall short of its last word.
    var secs = a.duration / prayerAudioRate() + PRAYER_TAIL + (prayerIntroPending ? ORGAN_INTRO : 0);
    if (secs * 1000 > auto.duration) {
      auto.duration = secs * 1000;
      if (auto.elapsed > auto.duration - 100) auto.elapsed = Math.max(0, auto.duration - 100);
    }
  }

  // The recording this step's voice is carried by, if a pace change can simply
  // keep it: the one element holding this prayer's own file, either still
  // waiting out the organ's opening second, sounding, or holding its place in
  // the words (paused part-way, or run to its last word with the breath still
  // to come). Anything else — the device voice, a prayer not yet begun, the
  // previous prayer's file — has no place to keep.
  function carriedPrayerAudio() {
    var a = prayerAudio;
    if (!a || !a.src) return null;
    var name = rosaryAudioName();
    if (name && String(a.src).indexOf(name + ".mp3") === -1) return null;
    if (prayerIntroPending) return a;
    if (!a.paused) return a;
    // A recording that has run to its last word has nothing left to keep while a
    // session is running (only the breath before the next bead). Outside a
    // session, a pace tap should read the prayer again so the change is heard.
    if (a.ended) return auto.on ? a : null;
    return (a.currentTime || 0) > 0.05 ? a : null;
  }

  // The clock measured from the playhead instead of from the old estimate: what
  // is left of the file at the pace now chosen, plus the breath after its last
  // word. `elapsed` stays where it stands — the prayer keeps the place already
  // reached — and `duration` moves to it, so the clock ends exactly when the
  // words do. While the organ's second is still running the words have not
  // begun, and fitStepToRecording() above holds the clock instead.
  function fitClockToRecording(a) {
    if (!a || prayerIntroPending) return;
    var total = a.duration;
    if (!isFinite(total) || total <= 0) return; // the metadata is not in yet
    var pos = Math.max(0, Math.min(total, a.currentTime || 0));
    var rest = (total - pos) / prayerAudioRate() + PRAYER_TAIL;
    auto.duration = Math.max(auto.elapsed + 100, Math.round(auto.elapsed + rest * 1000));
  }

  // The one element, wired once. Its listeners outlive every prayer, so they
  // read the module state rather than closing over one step's variables — and
  // nothing piles up on the element as the rosary moves along.
  function ensurePrayerAudio() {
    if (prayerAudio) return prayerAudio;
    var a;
    try { a = new Audio(); } catch (e) { return null; }
    if (!a || typeof a.play !== "function") return null;
    a.preload = "auto";
    a.volume = PRAYER_AUDIO.volume;
    a.addEventListener("loadedmetadata", function () {
      try { a.playbackRate = prayerAudioRate(); } catch (e) { /* ignore */ }
      fitStepToRecording(a);
    });
    a.addEventListener("error", function () { failRecordedVoice(); });
    a.addEventListener("ended", function () {
      // The words were read; there is nothing left to fall back to. The next
      // step plays through this same element.
      prayerAudioOnFail = null;
    });
    prayerAudio = a;
    return a;
  }

  // One fallback at most per request: the error event and the rejected play()
  // promise both land here, and the id bump makes the second one a no-op.
  function failRecordedVoice() {
    var cb = prayerAudioOnFail;
    prayerAudioOnFail = null;
    prayerAudioReq += 1;
    if (cb) cb();
  }

  // Rapid next/prev, mute and reset must never leave two prayers talking. The
  // element itself stays: it is the one the phone has already unlocked.
  function stopRecordedVoice() {
    prayerAudioReq += 1;
    prayerAudioOnFail = null;
    clearIntroWait();
    var a = prayerAudio;
    if (!a) return;
    try { a.pause(); } catch (e) { /* ignore */ }
    try { a.currentTime = 0; } catch (e) { /* ignore */ }
  }

  // A wait that has not run out yet is dropped when the prayer is stopped,
  // paused or replaced: its timer would otherwise start a voice out of turn.
  function clearIntroWait() {
    if (prayerIntroTimer) { clearTimeout(prayerIntroTimer); prayerIntroTimer = null; }
    prayerIntroPending = false;
  }

  // Returns true once the recording is on its way. If it cannot load or the
  // browser refuses to play it, `onFail` reads the same words in the device
  // voice so the reader is never left in silence.
  function playRecordedVoice(name, onFail, wait) {
    var a = ensurePrayerAudio();
    if (!a) return false;
    // A browser with no MP3 decoder (and a headless one) should read with the
    // device voice rather than fail silently.
    if (typeof a.canPlayType === "function" && a.canPlayType("audio/mpeg") === "") return false;
    stopRecordedVoice(); // pauses the last prayer and opens a new request
    var req = prayerAudioReq;
    prayerAudioOnFail = onFail || null;
    try {
      a.src = prayerAudioDir() + name + ".mp3";
      a.volume = PRAYER_AUDIO.volume;
      a.playbackRate = prayerAudioRate();
      if (wait > 0) {
        // The organ goes first. The file is already loading, so the words begin
        // on the very millisecond the pad's opening second is up.
        prayerIntroPending = true;
        prayerIntroTimer = setTimeout(function () {
          prayerIntroTimer = null;
          if (req !== prayerAudioReq) return; // stopped or replaced meanwhile
          prayerIntroPending = false;
          startRecording(a, req);
        }, Math.round(wait * 1000));
        fitStepToRecording(a);
        return true;
      }
      startRecording(a, req);
      // The same prayer may already be loaded (voice switched on by hand before
      // the flow started), so no metadata event is coming to fit the clock.
      fitStepToRecording(a);
    } catch (e) {
      prayerAudioOnFail = null;
      clearIntroWait();
      return false;
    }
    return true;
  }

  // One play() for every path, so a refused start falls back the same way
  // whether the words came at once or after the organ's opening second.
  function startRecording(a, req) {
    var started = a.play();
    if (started && typeof started.catch === "function") {
      started.catch(function () {
        if (req === prayerAudioReq) failRecordedVoice();
      });
    }
  }

  function speakCurrent() {
    if (!state.settings.voice) return;
    var data = currentPrayerData();
    if (!data) return;
    if (recordedVoiceOn()) {
      var name = rosaryAudioName();
      if (name && playRecordedVoice(name, function () { say(data.text, voiceProfile()); }, organIntroWait())) {
        syncBgm(); // the words have the room now
        return;
      }
    }
    if (typeof window.speechSynthesis === "undefined") {
      toast(t("rosary.voiceUnsupported"));
      state.settings.voice = false;
      save();
      renderRosary();
      return;
    }
    say(data.text, voiceProfile());
    syncBgm();
  }

  function stopSpeech() {
    stopRecordedVoice();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    syncBgm(); // the piano may come back if nothing else is sounding
  }

  // Pause without losing the place. The recording keeps its currentTime and the
  // device voice keeps its utterance, so ▶ reads on from the same word instead
  // of starting the prayer over.
  function pauseSpeech() {
    clearIntroWait(); // a held-back voice must not start while the flow is paused
    var a = prayerAudio;
    if (a) { try { if (!a.paused) a.pause(); } catch (e) { /* ignore */ } }
    try {
      var synth = window.speechSynthesis;
      if (synth && synth.speaking && !synth.paused) synth.pause();
    } catch (e) { /* ignore */ }
    syncBgm();
  }

  function resumeSpeech() {
    var a = prayerAudio;
    if (a && a.src && a.paused && !a.ended && a.currentTime > 0.05) {
      // A recording that already ran to its end must not start again.
      if (a.duration && a.currentTime >= a.duration - 0.15) return false;
      try {
        var p = a.play();
        if (p && typeof p.catch === "function") p.catch(function () { /* refused */ });
        return true;
      } catch (e) { /* fall through */ }
    }
    try {
      var synth = window.speechSynthesis;
      if (synth && synth.paused) { synth.resume(); return true; }
    } catch (e) { /* ignore */ }
    return false;
  }

  var audioCtx = null;
  // One shared context for everything the app plays: the decade bell and the
  // cathedral pad below both route through it, so a phone only ever has to
  // unlock one.
  function ensureAudioCtx() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended" && audioCtx.resume) audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }
  // A warm, low bell instead of a bright ping: a low fundamental, quiet
  // inharmonic partials, a soft attack and a long fade — closer to a singing
  // bowl or a distant church bell than to a notification tone.
  var BELL = {
    decade: { notes: [220.0, 261.63, 329.63], gap: 0.38, decay: 3.4, gain: 0.115 },
    finish: { notes: [329.63, 261.63, 220.0], gap: 0.4, decay: 4.0, gain: 0.11 },
    soft: { notes: [220.0], gap: 0, decay: 2.8, gain: 0.085 }
  };
  var BELL_PARTIALS = [
    { ratio: 0.5, level: 0.22 }, // a little body under the fundamental
    { ratio: 1, level: 1 },
    { ratio: 2.01, level: 0.14 }, // just enough overtone to sound like a bell, kept soft
    { ratio: 2.98, level: 0.05 },
    { ratio: 4.16, level: 0.02 }
  ];

  function chime(kind) {
    try {
      var ctx = ensureAudioCtx();
      if (!ctx) return;
      var spec = BELL[kind] || BELL.soft;
      var now = ctx.currentTime;
      spec.notes.forEach(function (freq, i) {
        var start = now + i * spec.gap;
        BELL_PARTIALS.forEach(function (p) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          var fade = spec.decay * (1 - p.level * 0.35);
          o.type = "sine";
          o.frequency.value = freq * p.ratio;
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(spec.gain * p.level, start + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, start + fade);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(start);
          o.stop(start + fade + 0.2);
        });
      });
    } catch (e) { /* audio is a bonus, never a failure */ }
  }

  /* ------------------------------------------------------- cathedral organ */
  // A very quiet pipe-organ pad under the rosary, so the prayer has the air of a
  // church behind it without covering the words. It follows the prayer: it
  // swells in when the flow starts or a bead is offered, and lets go when the
  // flow is paused, started over or left behind.
  var rosaryLive = false;    // a prayer is under way on the rosary screen
  var ambientManual = false; // ⛪ was pressed, so listen even before a bead
  // The organ leads the voice: when the pad itself starts with a prayer, the
  // words wait out its opening second (혀니 님: "음악이 먼저 깔림좋은데 / 1초 만?").
  // `padWarmAt` is when the pad last came up from silence, so a prayer that
  // follows while the pad is already sounding (next bead, next minute step)
  // comes in at once instead of leaving a hole every time.
  var ORGAN_INTRO = 1.0;
  var PAD_WARM_MS = 250;
  var padWarmAt = 0;

  // The 1-minute prayer gets the same church air under its own voice: it runs
  // while the sheet counts down with the voice on, and lets go the moment the
  // prayer ends, the sheet closes, the voice is muted or the phone goes away.
  function minuteAmbientLive() {
    return mode === "catholic" && minute.open && minute.running && !minute.finished &&
      !!state.settings.voice && !!state.settings.ambient && !document.hidden;
  }

  function ambientShouldPlay() {
    if (minuteAmbientLive()) return true;
    return !!state.settings.ambient && activeTab === "rosary" &&
      !document.hidden && (rosaryLive || ambientManual);
  }

  function syncAmbient() {
    if (window.SS_ORGAN) {
      if (ambientShouldPlay()) {
        var ctx = ensureAudioCtx();
        if (ctx) {
          if (window.SS_ORGAN.isPlaying()) window.SS_ORGAN.play(ctx);
          else {
            // A fresh pad: it swells up inside its own intro second, and the
            // voice that follows this call is held back by organIntroWait().
            window.SS_ORGAN.play(ctx, ORGAN_INTRO);
            padWarmAt = Date.now();
          }
        }
      } else {
        window.SS_ORGAN.stop();
        padWarmAt = 0;
        bgmAfterFade(2100); // the pipes still let go for 1.8s: the piano waits
      }
    }
    // The piano makes way for the organ, or takes the room back once it has
    // let go — after the stop above, never before it.
    syncBgm();
  }

  /* A pad that has been told to stop keeps sounding for a moment while it lets
     go, and the piano must not arrive on top of that tail. Nothing else asks
     the room again once the fade is over, so the return is booked here. */
  function bgmAfterFade(ms) {
    if (bgmReturnTimer) clearTimeout(bgmReturnTimer);
    bgmReturnTimer = setTimeout(function () {
      bgmReturnTimer = null;
      syncBgm();
    }, ms);
  }

  // How long the words should wait for the pad. Only the organ's own opening:
  // no pad in the mind mode or with ⛪ off, and none once it is already up.
  function organIntroWait() {
    if (!window.SS_ORGAN || !window.SS_ORGAN.isPlaying() || !padWarmAt) return 0;
    if (Date.now() - padWarmAt > PAD_WARM_MS) return 0;
    return ORGAN_INTRO;
  }

  /* ----------------------------------------------------- meditation pad */
  // The mind mode's own background sound: a warm Cmaj9 → Am9 → Fmaj7 pad drawn
  // live with Web Audio (pad.js), under the 1-minute breath sheet and under a
  // 마음 명상 session. It has nothing to do with the cathedral organ above: that
  // one belongs to the Catholic mode, keeps its ⛪ switch and its own rules, and
  // the two never play at once. The pad follows the session — in when the breath
  // starts, out on pause, finish, 마치기, closing the sheet, leaving the screen —
  // and its own 🌿 switch on the meditation card, which is its mute.
  function mindPadLive() {
    if (mode !== "mind" || document.hidden) return false;
    if (!state.settings.mindSound) return false;
    if (minute.open && minute.running && !minute.finished) return true;
    return activeTab === "meditation" && med.running && !med.finished;
  }

  function syncMindPad() {
    if (window.SS_PAD) {
      if (mindPadLive()) {
        var ctx = ensureAudioCtx();
        if (ctx) window.SS_PAD.play(ctx);
      } else {
        window.SS_PAD.stop();
        bgmAfterFade(2700); // the pad's own 2.4s tail comes before the piano
      }
    }
    // The meditation pad owns the mind mode's sound; the piano waits.
    syncBgm();
  }

  function toggleMindSound() {
    state.settings.mindSound = !state.settings.mindSound;
    save();
    buzz(8);
    ensureAudioCtx(); // the tap itself is the gesture a phone needs
    syncMindPad();
    toast((state.settings.mindSound ? "🌿 " : "") +
      t(state.settings.mindSound ? "med.soundToastOn" : "med.soundToastOff"));
    renderMeditation();
    // One setting, two places: the 마음 명상 card and the 1분 호흡 sheet.
    if (minute.open) renderMinute();
  }

  function toggleAmbient() {
    state.settings.ambient = !state.settings.ambient;
    save();
    buzz(8);
    if (state.settings.ambient) {
      ambientManual = true;
      ensureAudioCtx(); // the tap itself is the gesture a phone needs
      toast("⛪ " + t("rosary.bgmToastOn"));
    } else {
      ambientManual = false;
      toast(t("rosary.bgmToastOff"));
    }
    syncAmbient();
    renderRosary();
  }

  /* ------------------------------------------------- app background music */
  // Five songs 므나 님 allowed SoulSync to use, on one playlist. '새로운 곳으로의
  // 탈출'(Without Lead Vocal) starts at 2.0s of the recording — the soft pedal
  // swell before the first note is trimmed away — so its file is 3:06 long and
  // begins on the music. The other four arrived whole and untouched from their
  // first note to their last: '호숫가의 물결 처럼' (2:59), '고요한 물' (2:59),
  // 'Dawn in the clearing' (just under 3:00) and '겨울과 나' (3:47, mastered
  // to the playlist's -16.4 LUFS). One runs into the next — 1 → 2 → 3 → 4 → 5
  // — and after the last the first comes round again. They play under every screen a
  // reader browses and never under a prayer: the moment a recording, the device
  // voice, the cathedral organ or the meditation pad sounds — or a rosary,
  // 1-minute prayer or 마음 명상 is under way even with its own sound switched
  // off — the song steps aside, and it comes back only where it left off, and
  // only while the reader still has it on.
  var BGM_TRACKS = [
    { id: "escape", src: "audio/bgm-escape-by-euna.mp3", dur: 186, titleKey: "music.title" },
    { id: "lake-ripples", src: "audio/bgm-lake-ripples-by-euna.mp3", dur: 179.6, titleKey: "music.title2" },
    { id: "quiet-water", src: "audio/bgm-quiet-water-by-euna.mp3", dur: 179.76, titleKey: "music.title3" },
    { id: "dawn-clearing", src: "audio/bgm-dawn-clearing-by-euna.mp3", dur: 179.96, titleKey: "music.title4" },
    { id: "winter-and-i", src: "audio/bgm-winter-and-i-by-euna.mp3", dur: 226.8, titleKey: "music.title5" }
  ];
  // Two levels, one element. Under the app it is a quiet bed (0.45 of a file
  // mastered at -17.2 LUFS, about -24 LUFS on the phone) — audible but never
  // over the words; on the BGM 듣기 screen, where the reader came to listen, the
  // same element opens up to 0.85 (about -18.6 LUFS), still 5 dB under clipping.
  var BGM_BED = 0.45;
  var BGM_LISTEN = 0.85;
  var bgmAudio = null;
  var bgmUnlocked = false; // the page has had its first tap or key
  // A stopped element stops at whatever sample the waveform is on, and that
  // step to zero is a click — the "툭" heard right as a meditation begins or
  // ends. So the song is never cut or dropped in: it is turned down and up
  // over a moment of its own.
  var BGM_FADE_OUT = 240;
  var BGM_FADE_IN = 200;
  var bgmFade = null;     // { timer, target } while a fade is running
  var bgmReturnTimer = null; // the song's return once a pad's tail is over

  function bgmOn() { return state.bgmEnabled !== false; }

  // Is the piano sounding at this moment? Not "the reader left it on": a
  // prayer, a meditation, the rosary or a dark screen holds it back, and the
  // credit on the home plate must lie still through all of them. The element
  // is the truth — it is paused whenever the song is not allowed to play.
  function bgmSounding() {
    return bgmOn() && !!bgmAudio && !bgmAudio.paused;
  }

  // The track the reader chose last, kept with the rest of their choices so the
  // app opens on the song they left, not always on the first one.
  function bgmTrackIndex() {
    var i = Number(state.bgmTrack);
    return BGM_TRACKS[i] ? i : 0;
  }
  function bgmTrack() { return BGM_TRACKS[bgmTrackIndex()]; }
  // The one line the home plate's ♫ tag and every label speak: this track's
  // title, then 므나 님's credit, in the language now chosen.
  function bgmCredit() {
    return t("hero.bgmCredit", { title: t(bgmTrack().titleKey) });
  }

  // The room sets the level: the BGM 듣기 screen is the one place the reader
  // asked to hear the song, so there it is turned up; everywhere else it is a
  // bed under the page.
  function bgmLevel() { return activeTab === "music" ? BGM_LISTEN : BGM_BED; }

  // Made on the first tap, not at load: a page that is only glanced at grabs
  // no 4MB, and the element is born inside the gesture a phone needs before it
  // will let any sound out.
  function ensureBgm() {
    if (bgmAudio) return bgmAudio;
    var a;
    try { a = new Audio(bgmTrack().src); } catch (e) { return null; }
    if (!a || typeof a.play !== "function") return null;
    // Not looped on the element: the end of a track is the cue for the next,
    // and only after the last does the first come round again (advanceBgm).
    a.loop = false;
    a.preload = "auto";
    // The file is mastered once, at -17.2 LUFS; the level the reader hears is
    // bgmLevel()'s, ramped rather than set, so a change of screen never pops.
    a.volume = bgmLevel();
    // The BGM 듣기 card reads the same element the home note does: its clock,
    // its bar and its ▶/❚❚ follow the one source of truth.
    ["timeupdate", "durationchange", "loadedmetadata", "play", "pause", "ended", "seeked"]
      .forEach(function (ev) { try { a.addEventListener(ev, renderMusic); } catch (e) { /* ignore */ } });
    // The credit flows only while the song really sounds, so the two moments
    // it starts and stops are the moments the flow is decided.
    ["play", "pause", "ended"]
      .forEach(function (ev) { try { a.addEventListener(ev, syncBgmMarquee); } catch (e) { /* ignore */ } });
    ["loadedmetadata", "canplay", "canplaythrough"]
      .forEach(function (ev) { try { a.addEventListener(ev, applyBgmSeek); } catch (e) { /* ignore */ } });
    // The playlist plays on: a track that reaches its end hands the room to the
    // next one, exactly as a hand on the list would.
    try { a.addEventListener("ended", advanceBgm); } catch (e) { /* ignore */ }
    bgmAudio = a;
    return a;
  }

  // The end of a track. Silence is respected: if the reader turned the music
  // off, or a prayer has taken the room in the meantime, the list stays where
  // it is rather than moving the selection under a silent screen.
  function advanceBgm() {
    if (!BGM_TRACKS.length) return;
    if (!bgmShouldPlay()) { renderMusic(); return; }
    var next = (bgmTrackIndex() + 1) % BGM_TRACKS.length;
    selectBgmTrack(next, true);
  }

  // A hand on the playlist: the chosen track becomes the song, from its first
  // note. Tapping a track is also the gesture a phone needs, and tapping one
  // while the music is off is a reader asking to hear it — so it turns on.
  function selectBgmTrack(index, autoplay) {
    if (!BGM_TRACKS[index]) return;
    var track = BGM_TRACKS[index];
    var same = bgmAudio && String(bgmAudio.src || "").indexOf(track.src) !== -1;
    state.bgmTrack = index;
    save();
    var a = ensureBgm();
    if (!a) return;
    clearBgmFade();
    bgmSeekTo = null;
    if (!same) {
      // A new source resets the element; the clock below falls back to the
      // track's own length until the file reports its metadata.
      try {
        a.src = track.src;
        if (typeof a.load === "function") a.load();
      } catch (e) { /* ignore */ }
    } else if (a.currentTime) {
      try { a.currentTime = 0; } catch (e) { /* ignore */ }
    }
    if (!autoplay) { renderBgm(); return; }
    if (!bgmOn()) { state.bgmEnabled = true; save(); }
    bgmUnlocked = true;
    renderBgm();
    // syncBgm opens the element at the room's level with the usual swell, and
    // holds it back if a prayer owns the room right now.
    syncBgm();
  }

  // Sounds that own the room already. A paused prayer keeps its place and is
  // no sound at all; a prayer held back for the organ's opening second is.
  function bgmVoiceLive() {
    if (prayerIntroPending) return true;
    var a = prayerAudio;
    if (a && a.src && !a.paused && !a.ended) return true;
    try {
      var synth = window.speechSynthesis;
      if (liveUtterance && synth && (synth.speaking || synth.pending)) return true;
    } catch (e) { /* ignore */ }
    if (window.SS_ORGAN && (window.SS_ORGAN.isPlaying() ||
        (window.SS_ORGAN.isFading && window.SS_ORGAN.isFading()))) return true;
    if (window.SS_PAD && (window.SS_PAD.isPlaying() ||
        (window.SS_PAD.isFading && window.SS_PAD.isFading()))) return true;
    return false;
  }

  // A sitting of its own, even in silence: the reader is praying or resting,
  // and the piano has no business under it. The rosary screen and the 1-minute
  // sheet count from the moment they open — before the first bead or the first
  // word — because the reading itself is the prayer, not the tap on start.
  function bgmSittingLive() {
    if (minute.open) return true;
    if (med && med.running && !med.finished) return true;
    if (activeTab === "rosary") return true;
    return !!rosaryLive || !!auto.on;
  }

  function bgmShouldPlay() {
    if (!bgmOn() || !bgmUnlocked) return false;
    if (document.hidden) return false;
    return !bgmVoiceLive() && !bgmSittingLive();
  }

  // One way in and out, called after every change that could free the room:
  // a prayer started, paused, finished or closed; a tab left; the screen gone
  // dark. Idempotent, so it may be called as often as the state moves.
  function syncBgm() {
    if (!bgmShouldPlay()) {
      var a = bgmAudio;
      if (!a || a.paused) return;
      if (bgmFade && bgmFade.target === 0) return; // already on its way down
      bgmRamp(0, BGM_FADE_OUT, function () {
        if (bgmShouldPlay()) return; // the room opened again meanwhile
        var el2 = bgmAudio;
        if (!el2) return;
        try { el2.pause(); } catch (e) { /* ignore */ }
        el2.volume = bgmLevel(); // ready for the next swell, silent while paused
        renderMusic();
      });
      return;
    }
    var on = ensureBgm();
    if (!on) return;
    var level = bgmLevel();
    if (!on.paused) {
      // Still sounding: a fade that was taking it down has to turn round, and a
      // room whose level differs (the BGM 듣기 screen) is opened or closed.
      if (bgmFade && bgmFade.target !== level) bgmRamp(level, BGM_FADE_IN, null);
      else if (!bgmFade && Math.abs((on.volume || 0) - level) > 0.01) bgmRamp(level, BGM_FADE_IN, null);
      return;
    }
    clearBgmFade();
    on.volume = 0;
    try {
      var p = on.play();
      if (p && typeof p.catch === "function") p.catch(function () { /* refused */ });
      bgmRamp(level, BGM_FADE_IN, null);
    } catch (e) { /* ignore */ }
  }

  function clearBgmFade() {
    if (bgmFade && bgmFade.timer) clearInterval(bgmFade.timer);
    bgmFade = null;
  }

  /* Slide the element's volume in small steps. Each step is a tiny gain move of
     its own (a setInterval tick is far shorter than a note), so the sound bends
     instead of breaking. */
  function bgmRamp(to, ms, done) {
    var a = bgmAudio;
    if (!a) { if (done) done(); return; }
    clearBgmFade();
    var from = typeof a.volume === "number" ? a.volume : 1;
    var steps = Math.max(1, Math.round(ms / 20));
    var i = 0;
    bgmFade = { target: to, timer: null };
    if (from === to || ms <= 0) {
      a.volume = to;
      clearBgmFade();
      if (done) done();
      return;
    }
    bgmFade.timer = setInterval(function () {
      i += 1;
      var t = Math.min(1, i / steps);
      try { a.volume = from + (to - from) * t; } catch (e) { /* ignore */ }
      if (t >= 1) {
        clearBgmFade();
        if (done) done();
      }
    }, ms / steps);
  }

  function renderBgm() {
    var on = bgmOn();
    // The label names the next tap; the credit names what the tap starts, so a
    // screen reader hears both. Off, the words match the pill's visible CTA
    // (bgm.play); on, the pill shows the credit and the label offers the stop.
    // renderMusic() paints the BGM 듣기 screen from the same state, in every
    // language and on every change.
    var label = t(on ? "bgm.turnOff" : "bgm.play") + " · " + bgmCredit();
    if (el.bgmToggle) {
      el.bgmToggle.setAttribute("aria-pressed", on ? "true" : "false");
      el.bgmToggle.setAttribute("aria-label", label);
      el.bgmToggle.setAttribute("title", label);
    }
    renderMusic();
    syncBgmMarquee();
  }

  /* The credit on the home plate flows while the song plays — the way a
     player's title moves sideways on a phone — and rests the moment it stops.
     Only a line longer than its window moves: in a language whose title fits,
     a scroll would be motion for its own sake. The measuring is done in the
     resting shape, where the pill clips the line to its window, so scrollWidth
     is the whole title and clientWidth is the part of it that shows. */
  function syncBgmMarquee() {
    var btn = el.bgmToggle, view = el.bgmMarquee, first = el.bgmName;
    if (!btn || !view || !first) return;
    var still = false;
    try {
      still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { still = false; }
    // The resting shape first: reading scrollWidth lays the pill out again, so
    // the two numbers below belong to the same state.
    btn.classList.remove("is-marquee");
    var whole = first.scrollWidth, shown = first.clientWidth;
    if (!(bgmSounding() && !still && shown > 0 && whole > shown + 1)) return;
    // A calm pace: the whole line and its breath go by in about nine seconds,
    // and the longest title takes no longer than eleven.
    var period = Math.min(11, Math.max(8, (whole + 22) / 16));
    btn.style.setProperty("--bgm-flow-dur", period.toFixed(2) + "s");
    btn.classList.add("is-marquee");
  }

  /* ------------------------------------------------------- BGM 듣기 screen */
  // The sixth tab is the one room where the song is the subject, so it shows
  // the whole of it: 므나 님의 제목, the clock, a bar that can be touched to move
  // through the song, and the ▶/❚❚ that is the home note's own switch.
  function clockText(seconds) {
    var s = Math.floor(Math.max(0, seconds || 0));
    var m = Math.floor(s / 60);
    s = s % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function bgmPosition() {
    var a = bgmAudio;
    // Before a file reports its length (a phone still fetching the first
    // seconds), the playlist already knows it: the clock never starts at 0:00
    // with an empty bar.
    var dur = a && isFinite(a.duration) && a.duration > 0 ? a.duration : bgmTrack().dur;
    var pos = a && isFinite(a.currentTime) ? a.currentTime : 0;
    if (pos > dur) pos = dur;
    return { pos: pos, dur: dur };
  }

  function renderMusic() {
    var track = bgmTrack();
    var p = bgmPosition();
    // The card names the track the playlist has selected, in the reader's
    // language, and the home plate's ♫ tag says the same thing in one line.
    var title = t(track.titleKey);
    if (el.musicTitle && el.musicTitle.textContent !== title) el.musicTitle.textContent = title;
    var credit = bgmCredit();
    if (el.bgmName && el.bgmName.textContent !== credit) {
      // Both copies of the line move together: the one showing, and the one
      // waiting its turn at the right of the track.
      el.bgmName.textContent = credit;
      if (el.bgmNameEcho) el.bgmNameEcho.textContent = credit;
      // New copy, new length: the window is measured again, and only a line
      // that still does not fit goes on flowing.
      syncBgmMarquee();
    }
    if (el.musicElapsed) el.musicElapsed.textContent = clockText(p.pos);
    if (el.musicTotal) el.musicTotal.textContent = clockText(p.dur);
    var pct = p.dur > 0 ? Math.min(100, (p.pos / p.dur) * 100) : 0;
    if (el.musicFill) el.musicFill.style.width = pct.toFixed(2) + "%";
    if (el.musicThumb) el.musicThumb.style.left = pct.toFixed(2) + "%";
    var on = bgmOn();
    var playing = on && !!bgmAudio && !bgmAudio.paused;
    if (el.musicStage) el.musicStage.classList.toggle("is-playing", playing);
    // The list marks the track the player is on, and breathes its bars only
    // while that track is really sounding.
    if (el.musicList) {
      var items = el.musicList.querySelectorAll("[data-track]");
      for (var i = 0; i < items.length; i++) {
        var current = i === bgmTrackIndex();
        items[i].classList.toggle("is-active", current);
        if (current) items[i].setAttribute("aria-current", "true");
        else items[i].removeAttribute("aria-current");
      }
      el.musicList.classList.toggle("is-playing", playing);
    }
    if (!el.musicPlayBtn) return;
    el.musicPlayBtn.setAttribute("aria-pressed", on ? "true" : "false");
    var label = t(on ? "music.pause" : "music.play");
    el.musicPlayBtn.setAttribute("aria-label", label);
    el.musicPlayBtn.setAttribute("title", label);
  }

  // A touch on the bar moves through the song the way a hand on a page would:
  // the ratio of the touch becomes the ratio of the track. A seek asked for
  // before the file can be seeked (a phone still fetching its first seconds) is
  // kept and applied the moment the browser says the track is ready, so the
  // thumb never jumps back under the finger.
  var bgmSeekTo = null;

  function applyBgmSeek() {
    var a = bgmAudio;
    if (!a || bgmSeekTo === null) return;
    try { a.currentTime = bgmSeekTo; } catch (e) { /* ignore */ }
    if (a.readyState >= 2) bgmSeekTo = null;
    renderMusic();
  }

  function seekMusic(ratio) {
    var a = ensureBgm();
    if (!a) return;
    var dur = isFinite(a.duration) && a.duration > 0 ? a.duration : bgmTrack().dur;
    var r = Math.max(0, Math.min(1, ratio));
    bgmSeekTo = Math.max(0, Math.min(dur - 0.15, dur * r));
    bgmUnlocked = true;
    applyBgmSeek();
  }

  // The reader's switch, and the only place the choice is written down: off
  // stays off on the next visit too.
  function toggleBgm() {
    state.bgmEnabled = !bgmOn();
    save();
    bgmUnlocked = true; // this very tap is the gesture a phone needs
    buzz(8);
    syncBgm();
    renderBgm();
    toast("🎵 " + t(state.bgmEnabled ? "bgm.toastOn" : "bgm.toastOff"));
  }

  // The first thing the reader does anywhere lets the piano in — a tap on the
  // welcome card, a bead, a language pill, even a scroll-stopping touch.
  function unlockBgm() {
    if (bgmUnlocked) return;
    bgmUnlocked = true;
    syncBgm();
  }

  /* -------------------------------------------------------------- auto flow */
  function stepSeconds() {
    var data = currentPrayerData();
    var factor = paceFactor();
    var seconds = data ? data.seconds : DECADE_SECONDS;
    if (state.settings.voice) {
      var spoken = Math.round(data.text.length / 9 * factor);
      seconds = Math.max(seconds, Math.min(34, spoken));
    }
    return Math.max(3, Math.round(seconds * factor * 10) / 10);
  }

  function beginStepTimer() {
    auto.elapsed = 0;
    auto.duration = stepSeconds() * 1000;
  }

  // A pace change mid-step keeps the place already reached, so a settings tap
  // never throws the reader back to the start of a prayer.
  function retimeStep() {
    var carried = carriedPrayerAudio();
    var known = carried && !prayerIntroPending && isFinite(carried.duration) && carried.duration > 0;
    if (known) {
      // The recording holds the place: the time already spent on this prayer
      // stays as it is, and only what is left of the words changes with the
      // pace. Re-proportioning the whole step here would move `elapsed` away
      // from the playhead whenever the file runs longer than the text estimate.
      fitClockToRecording(carried);
      return;
    }
    var kept = auto.duration > 0 ? Math.min(1, auto.elapsed / auto.duration) : 0;
    auto.duration = stepSeconds() * 1000;
    auto.elapsed = Math.round(auto.duration * kept);
    // A pace change must never shorten the clock below the recording that is
    // actually playing, or the words would be cut off at the new estimate.
    fitStepToRecording(prayerAudio);
    // And when that recording is under way, the clock is measured from its
    // playhead rather than from the old estimate, so the words' ending and the
    // clock's ending stay on the same heartbeat at the new pace.
    fitClockToRecording(carried);
  }

  function runAutoTimer() {
    clearInterval(auto.timer);
    auto.timer = setInterval(function () {
      if (!auto.on) return;
      if (seeking) return; // a finger on the bar has the clock meanwhile
      auto.elapsed += 100;
      var pct = Math.min(1, auto.elapsed / auto.duration);
      setProgress(pct);
      if (pct >= 1) {
        auto.elapsed = 0;
        if (rosary.finished) { stopAuto(); return; }
        advanceRosary();
      }
    }, 100);
  }

  // Play from a standing start, or carry on from a pause exactly where the
  // prayer, its progress and its voice had stopped.
  function startAuto() {
    if (rosary.finished) { rosary.reset(); auto.paused = false; }
    var resuming = auto.paused && auto.duration > 0;
    auto.paused = false;
    auto.on = true;
    if (!resuming) beginStepTimer();
    runAutoTimer();
    rosaryLive = true;
    renderRosary();
    syncAmbient();
    if (!resuming) { speakCurrent(); return; }
    // Carry the voice on from the word it stopped at. If there is no recording
    // waiting at a position (voice was off, or the bar was only dragged), read
    // this prayer from where the bar now stands instead.
    var a = prayerAudio;
    var hasPosition = !!(a && a.src && a.currentTime > 0.05 && !a.ended);
    if (!resumeSpeech() && !hasPosition) speakCurrent();
  }

  // 일시정지 — the step, the bar and the voice stay where they are; only the
  // sound stops, and ▶ brings it back to the same place.
  function pauseAuto() {
    if (!auto.on) return;
    auto.on = false;
    auto.paused = !rosary.finished;
    clearInterval(auto.timer);
    auto.timer = null;
    pauseSpeech();
    rosaryLive = false;
    ambientManual = false;
    syncAmbient();
    renderRosary();
  }

  // A real end (finished, new mystery, 처음부터): nothing is left to resume.
  function stopAuto() {
    auto.on = false;
    auto.paused = false;
    clearInterval(auto.timer);
    auto.timer = null;
    rosaryLive = false;
    ambientManual = false;
    syncAmbient();
    renderRosary();
  }

  function toggleAuto() {
    if (auto.on) pauseAuto();
    else startAuto();
  }

  function setMystery(key) {
    if (!D.mysteries[key] || key === rosary.mystery) return;
    stopAuto();
    stopSpeech();
    auto.elapsed = 0;
    beadFlash = null;
    decadeFlash = null;
    state.rosary.mystery = key;
    save();
    rosary = window.SS_ROSARY.create(key);
    renderRosary();
  }

  function resetRosary() {
    stopAuto();
    stopSpeech();
    auto.elapsed = 0;
    beadFlash = null;
    decadeFlash = null;
    rosary.reset();
    renderRosary();
  }

  function toggleVoice() {
    state.settings.voice = !state.settings.voice;
    save();
    if (state.settings.voice) {
      speakCurrent();
      buzz(10);
    } else {
      stopSpeech();
    }
    renderRosary();
    renderMinuteVoice(); // the sheet's own switch is the same setting
    syncAmbient(); // muting the voice also silences the 1-minute prayer's pad
  }

  function toggleFocus() {
    state.settings.focus = !state.settings.focus;
    save();
    buzz(8);
    renderRosary();
    renderMeditation();
  }

  function setVoiceGender(gender) {
    if (!VOICE_GENDER[gender] || state.settings.voiceGender === gender) return;
    state.settings.voiceGender = gender;
    state.settings.voicePicked = true; // an explicit pick outlives the default
    save();
    buzz(8);
    renderRosary();
    if (state.settings.voice) speakCurrent(); // hear the change right away
  }

  function setVoicePace(pace) {
    if (!VOICE_PACE[pace] || state.settings.voicePace === pace) return;
    state.settings.voicePace = pace;
    save();
    buzz(8);
    // A prayer already being read keeps its voice: the same recording carries on
    // from the word it stands on, only quicker or slower. Asking for the prayer
    // again here used to send the recording back to its first syllable while
    // the clock ran on from the middle — the words and the clock ended apart.
    var carried = carriedPrayerAudio();
    if (carried) {
      try { carried.playbackRate = prayerAudioRate(); } catch (e) { /* ignore */ }
    }
    if (auto.on) retimeStep(); // the running session follows the new pace
    else if (carried) fitClockToRecording(carried); // a paused one keeps its place too
    renderRosary();
    // The bar shows the place in the prayer, which the new pace just moved.
    if (carried) setProgress(stepFraction());
    if (state.settings.voice && !carried) speakCurrent();
  }

  /* ---------------------------------------------------------------- minute */
  // The 1-minute sheet follows today's heart: six four-step sets live in
  // data.js, one per mood, with the shared steps as the fallback. In the mind
  // mode the same sixty seconds and the same sheet carry a breathing exercise
  // instead — no scripture, no prayer, no church organ under it.
  function minuteTotal() {
    return mode === "mind" ? D.mindfulMinute.seconds : D.minute.seconds;
  }

  function minuteSteps() {
    if (mode === "mind") return D.mindfulMinute.steps;
    var steps = D.minuteStepsFor ? D.minuteStepsFor(todayMood()) : null;
    return steps && steps.length ? steps : D.minute.steps;
  }

  // The closing lines of the sheet differ by mode; everything else is shared.
  function minuteDone(key) {
    var mindKey = "minute." + key + "Mind";
    return mode === "mind" && D.ui[mindKey] ? t(mindKey) : t("minute." + key);
  }

  // The mind mode reads its own words in the device voice only: the recorded
  // files are the Catholic prayers and must never play over a breath exercise.
  function minuteVoiceName(idx) {
    return mode === "catholic" && recordedVoiceOn() ? minuteAudioName(idx) : null;
  }

  function minuteMoodEntry() {
    var key = todayMood();
    if (!key) return null;
    var found = null;
    D.moods.forEach(function (m) { if (m.key === key) found = m; });
    return found;
  }

  function renderMinute() {
    var steps = minuteSteps();
    var total = minuteTotal();
    var idx = Math.min(steps.length - 1, Math.floor(minute.elapsed / (total / steps.length)));
    var step = steps[idx];
    var mood = minuteMoodEntry();
    el.minuteFor.hidden = !mood;
    el.minuteFor.textContent = mood ? mood.emoji + " " + L(mood.label) : "";
    if (minute.finished) {
      el.minuteStep.textContent = minuteDone("doneTitle");
      el.minuteText.textContent = minuteDone("doneBody");
    } else {
      el.minuteStep.textContent = step.title[lang] + " · " + t("minute.step", { n: idx + 1, total: steps.length });
      el.minuteText.textContent = step.text[lang];
    }
    var remaining = Math.max(0, total - minute.elapsed);
    el.minuteTime.textContent = minute.finished ? "✓" : String(remaining);
    el.breathRing.classList.toggle("is-breathing", minute.running && !minute.finished);
    el.minuteStartBtn.hidden = minute.running || minute.finished;
    el.minuteDoneBtn.hidden = !minute.running;
    renderMinuteVoice();
    renderMinuteSound();
  }

  // The breath sheet's own sound switch (2026-12-22 midpoint feedback). It is
  // the 마음 명상 card's 🌿 setting in another place: the breathing pad and its
  // soft bell are opt-in, and this large pill is the one-tap mute while the
  // minute runs. The Catholic prayer uses its voice chip instead.
  function renderMinuteSound() {
    if (!el.minuteSoundRow || !el.minuteSoundBtn) return;
    var shown = mode === "mind";
    el.minuteSoundRow.hidden = !shown;
    if (!shown) return;
    var on = !!state.settings.mindSound;
    var label = t(on ? "minute.soundOn" : "minute.soundOff");
    el.minuteSoundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    el.minuteSoundBtn.setAttribute("aria-label", label);
    if (el.minuteSoundIco) el.minuteSoundIco.textContent = on ? "🔊" : "🔇";
    if (el.minuteSoundState) el.minuteSoundState.textContent = label;
  }

  // The sheet's own voice switch (2026-12-16). It is the rosary's 음성 chip in
  // another place: one setting, so the two always agree, and the words can be
  // turned on where the prayer is actually read instead of a tab away. The
  // mind mode's breath sheet has no words of its own, so it never shows it.
  function renderMinuteVoice() {
    if (!el.minuteVoiceRow || !el.minuteVoiceBtn) return;
    var shown = mode === "catholic";
    el.minuteVoiceRow.hidden = !shown;
    if (!shown) return;
    var on = !!state.settings.voice;
    var label = t(on ? "minute.voiceOn" : "minute.voiceOff");
    el.minuteVoiceBtn.setAttribute("aria-pressed", on ? "true" : "false");
    el.minuteVoiceBtn.setAttribute("aria-label", label);
    var ico = el.minuteVoiceBtn.querySelector(".sound-ico");
    var txt = el.minuteVoiceBtn.querySelector(".sound-text");
    if (ico) ico.textContent = on ? "🔊" : "🔇";
    if (txt) txt.textContent = label;
    else el.minuteVoiceBtn.textContent = (on ? "🔊 " : "🔇 ") + label;
  }

  // Turning the reading on inside the sheet reads the step the sheet stands on,
  // not the rosary's current prayer: both pages share one setting, but only one
  // of them is in front of the reader.
  function toggleMinuteVoice() {
    state.settings.voice = !state.settings.voice;
    save();
    buzz(8);
    if (state.settings.voice) {
      if (minute.running && !minute.finished) speakMinute();
    } else {
      stopSpeech();
    }
    renderRosary(); // the rosary's 음성 chip is the same setting
    renderMinuteVoice();
    syncAmbient(); // the organ belongs to the voice, so it follows this switch
  }

  function openMinute() {
    minute.open = true;
    minute.running = false;
    minute.finished = false;
    minute.elapsed = 0;
    clearInterval(minute.timer);
    el.minuteSheet.hidden = false;
    el.minuteTime.textContent = String(minuteTotal());
    el.minuteStartBtn.hidden = false;
    el.minuteDoneBtn.hidden = true;
    el.breathRing.classList.remove("is-breathing");
    renderMinute();
    syncAmbient(); // opening the sheet alone is silent; a leftover pad lets go
    syncMindPad();
  }

  function closeMinute() {
    clearInterval(minute.timer);
    minute.open = false;
    minute.running = false;
    el.minuteSheet.hidden = true;
    stopSpeech();
    syncAmbient();
    syncMindPad();
  }

  // The soft bell belongs to the breathing pad's own sound in the mind mode,
  // so a reader who muted the session hears no chime either (2026-12-22).
  function minuteChime(kind) {
    if (mode === "mind" && !state.settings.mindSound) return;
    chime(kind);
  }

  function startMinute() {
    minute.running = true;
    minute.finished = false;
    minute.elapsed = 0;
    buzz(10);
    minuteChime("soft");
    syncAmbient(); // the tap is the gesture: the pad swells in under the voice
    syncMindPad(); // the mind mode's own pad swells in with the first bell
    speakMinute();
    clearInterval(minute.timer);
    minute.timer = setInterval(function () {
      minute.elapsed += 1;
      if (minute.elapsed >= minuteTotal()) {
        finishMinute(true);
        return;
      }
      renderMinute();
      var steps = minuteSteps();
      var stage = Math.floor(minute.elapsed / (minuteTotal() / steps.length));
      var prevStage = Math.floor((minute.elapsed - 1) / (minuteTotal() / steps.length));
      if (stage !== prevStage) speakMinute();
    }, 1000);
    renderMinute();
  }

  function speakMinute() {
    if (!state.settings.voice) return;
    var steps = minuteSteps();
    var idx = Math.min(steps.length - 1, Math.floor(minute.elapsed / (minuteTotal() / steps.length)));
    var text = steps[idx].text[lang];
    var rec = minuteVoiceName(idx);
    if (rec) {
      if (playRecordedVoice(rec, function () { say(text, voiceProfile()); }, organIntroWait())) return;
    }
    if (!window.speechSynthesis) return;
    say(text, voiceProfile());
  }

  function finishMinute(completed) {
    clearInterval(minute.timer);
    minute.running = false;
    minute.finished = true;
    el.minuteTime.textContent = "✓";
    el.minuteStep.textContent = minuteDone("doneTitle");
    el.minuteText.textContent = minuteDone("doneBody");
    el.minuteStartBtn.hidden = true;
    el.minuteDoneBtn.hidden = true;
    el.breathRing.classList.remove("is-breathing");
    syncAmbient();
    syncMindPad();
    if (completed) {
      recordRoutine(mode === "mind" ? "breath" : "prayer", { silent: true });
      minuteChime(mode === "mind" ? "soft" : "finish");
    }
  }

  /* ------------------------------------------------------------ meditation */
  // The mind mode's second tab: four things to rest on, three lengths, and a
  // breathing guide on the same kind of clock as the rosary — a hundred
  // milliseconds a tick, paused exactly where it stopped. The 4-2-6 cycle is
  // the guide: a dot climbs the left edge of an inverted triangle on the
  // in-breath, crosses its flat top on the hold and slides down the right edge
  // on the out-breath; the rhythm bar under it shows where in the cycle we are.
  var med = {
    topic: "breath",
    minutes: (D.meditation && D.meditation.defaultDuration) || 10,
    running: false,
    finished: false,
    elapsed: 0,
    timer: null
  };
  var MED_CYCLE = (D.meditation && D.meditation.cycle) || { inhale: 4, hold: 2, exhale: 6 };
  var MED_CYCLE_LEN = MED_CYCLE.inhale + MED_CYCLE.hold + MED_CYCLE.exhale;

  function mmss(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
  }

  function medTopic(key) {
    var list = D.meditation.topics;
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    return list[0];
  }

  function medTotal() { return med.minutes * 60; }

  function medPhaseAt(seconds) {
    var pos = seconds % MED_CYCLE_LEN;
    if (pos < MED_CYCLE.inhale) return { key: "inhale", frac: pos / MED_CYCLE.inhale };
    pos -= MED_CYCLE.inhale;
    if (pos < MED_CYCLE.hold) return { key: "hold", frac: pos / MED_CYCLE.hold };
    pos -= MED_CYCLE.hold;
    return { key: "exhale", frac: pos / MED_CYCLE.exhale };
  }

  function easeInOut(p) { return p * p * (3 - 2 * p); }

  /* The inverted-triangle guide (▽). The three lines it draws live in
     index.html as SVG paths; these are the same curves as plain numbers, so
     the dot can be placed on the line by arithmetic — every path carries
     pathLength="100", so a stroke needs no measuring either, and a headless
     check can walk the second-by-second rhythm without a browser. */
  var MED_TRI = (function () {
    function flatten(pieces) {
      var pts = [[pieces[0][0][0], pieces[0][0][1]]];
      pieces.forEach(function (piece) {
        var p0 = piece[0], c = piece[1], p1 = piece[2];
        var steps = c ? 24 : 48;
        for (var i = 1; i <= steps; i++) {
          var t = i / steps, u = 1 - t;
          if (c) {
            pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
                      u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
          } else {
            pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
          }
        }
      });
      var cum = [0], total = 0;
      for (var k = 1; k < pts.length; k++) {
        var dx = pts[k][0] - pts[k - 1][0], dy = pts[k][1] - pts[k - 1][1];
        total += Math.sqrt(dx * dx + dy * dy);
        cum.push(total);
      }
      return { pts: pts, cum: cum, total: total };
    }

    // The tips of the three rounded corners — the points the dot turns at,
    // and where it rests when the guide is idle.
    var L = {
      C: [140, 180.2223],
      A: [30.1431, 45.8889],
      B: [249.8569, 45.8889]
    };
    var lines = {
      // up the left edge: C → A
      inhale: [
        [[140, 180.2223], [133.7139, 180.2223], [127.4277, 172.4446]],
        [[127.4277, 172.4446], null, [34.5723, 57.5554]],
        [[34.5723, 57.5554], [28.2862, 49.7777], [30.1431, 45.8889]]
      ],
      // across the flat top: A → B
      hold: [
        [[30.1431, 45.8889], [32, 42], [42, 42]],
        [[42, 42], null, [238, 42]],
        [[238, 42], [248, 42], [249.8569, 45.8889]]
      ],
      // down the right edge: B → C
      exhale: [
        [[249.8569, 45.8889], [251.7139, 49.7777], [245.4277, 57.5554]],
        [[245.4277, 57.5554], null, [152.5723, 172.4446]],
        [[152.5723, 172.4446], [146.2862, 180.2223], [140, 180.2223]]
      ]
    };
    var track = { inhale: flatten(lines.inhale), hold: flatten(lines.hold), exhale: flatten(lines.exhale) };

    function pointAt(key, frac) {
      var t = track[key] || track.inhale;
      var d = Math.max(0, Math.min(1, frac)) * t.total;
      var i = 1;
      while (i < t.cum.length - 1 && t.cum[i] < d) i++;
      var a = t.pts[i - 1], b = t.pts[i];
      var span = t.cum[i] - t.cum[i - 1];
      var r = span ? (d - t.cum[i - 1]) / span : 0;
      return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
    }

    return { start: L.C.slice(), A: L.A, B: L.B, C: L.C, pointAt: pointAt, length: {
      inhale: track.inhale.total, hold: track.hold.total, exhale: track.exhale.total } };
  })();

  /* Where the guide is at a moment of the session: the phase, the eased share
     of it, how much of each line is drawn, and the dot's place on the curve.
     One breath fills the whole triangle — in, across, down — and the next
     breath clears it. */
  function medGuideAt(seconds) {
    var ph = medPhaseAt(seconds);
    var eased = easeInOut(ph.frac);
    var filled = { inhale: 0, hold: 0, exhale: 0 };
    if (ph.key === "hold") filled.inhale = 1;
    if (ph.key === "exhale") { filled.inhale = 1; filled.hold = 1; }
    filled[ph.key] = Math.max(filled[ph.key], eased);
    return {
      phase: ph.key,
      frac: ph.frac,
      eased: eased,
      filled: filled,
      dot: MED_TRI.pointAt(ph.key, eased)
    };
  }

  function setMedStroke(node, v) {
    if (!node) return;
    var pct = Math.max(0, Math.min(1, v));
    node.style.strokeDashoffset = (100 - pct * 100).toFixed(2);
    node.style.opacity = pct > 0.004 ? "1" : "0";
  }

  function paintMedGuide(guide) {
    if (!el.medTriDot) return;
    setMedStroke(el.medTriIn, guide.filled.inhale);
    setMedStroke(el.medTriHold, guide.filled.hold);
    setMedStroke(el.medTriOut, guide.filled.exhale);
    var x = guide.dot[0].toFixed(2), y = guide.dot[1].toFixed(2);
    el.medTriDot.setAttribute("cx", x);
    el.medTriDot.setAttribute("cy", y);
    if (el.medTriHalo) {
      el.medTriHalo.setAttribute("cx", x);
      el.medTriHalo.setAttribute("cy", y);
    }
    el.medOrb.setAttribute("data-phase", guide.phase);
  }

  function paintMeditation() {
    var total = medTotal();
    var time = mmss(Math.max(0, total - med.elapsed));
    el.medTime.textContent = med.finished ? "✓" : time;
    el.medOrb.setAttribute("aria-label", t("med.remaining", { time: time }));

    var ph = medPhaseAt(med.elapsed);
    var scale = 0.9;
    if (med.running) {
      if (ph.key === "inhale") scale = 0.86 + 0.14 * easeInOut(ph.frac);
      else if (ph.key === "hold") scale = 1;
      else scale = 1 - 0.14 * easeInOut(ph.frac);
    }
    el.medOrb.style.setProperty("--orb", scale.toFixed(3));

    // The triangle: a running breath draws its three lines and walks the dot;
    // an idle or paused one leaves the clean ▽ with the dot at the bottom
    // vertex, and a finished sit keeps the whole outline lit.
    var guide;
    if (med.finished) {
      guide = { phase: "done", filled: { inhale: 1, hold: 1, exhale: 1 }, dot: MED_TRI.start };
    } else if (med.running) {
      guide = medGuideAt(med.elapsed);
    } else {
      guide = { phase: "idle", filled: { inhale: 0, hold: 0, exhale: 0 }, dot: MED_TRI.start };
    }
    paintMedGuide(guide);

    var phase;
    if (med.finished) phase = t("med.doneTitle");
    else if (med.running) phase = t("med." + ph.key);
    else if (med.elapsed > 0) phase = t("med.pause");
    else phase = t("med.ready");
    el.medPhase.textContent = phase;

    el.medBreathCount.textContent = med.finished
      ? ""
      : (med.running
        ? t("med.breathCount", { n: Math.floor(med.elapsed / MED_CYCLE_LEN) + 1 })
        : t("med.hint"));

    var segs = el.medRhythm.querySelectorAll("[data-phase]");
    for (var i = 0; i < segs.length; i++) {
      segs[i].classList.toggle("is-active", med.running && segs[i].getAttribute("data-phase") === ph.key);
    }
    var fill = med.running ? ((med.elapsed % MED_CYCLE_LEN) / MED_CYCLE_LEN) * 100 : 0;
    el.medRhythmFill.style.width = fill.toFixed(1) + "%";

    el.medStartBtn.textContent = med.running
      ? t("med.pause")
      : (med.finished ? t("med.again") : (med.elapsed > 0 ? t("med.resume") : t("med.start")));
    el.medDone.hidden = !med.finished;
  }

  function renderMeditation() {
    var topics = D.meditation.topics;
    if (el.medTopics.childElementCount !== topics.length) {
      el.medTopics.innerHTML = "";
      topics.forEach(function (tp) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "seg";
        b.setAttribute("data-topic", tp.key);
        el.medTopics.appendChild(b);
      });
    }
    var btns = el.medTopics.querySelectorAll(".seg");
    for (var i = 0; i < btns.length; i++) {
      var key = btns[i].getAttribute("data-topic");
      btns[i].textContent = t(medTopic(key).label);
      btns[i].classList.toggle("is-active", key === med.topic);
      btns[i].setAttribute("aria-pressed", key === med.topic ? "true" : "false");
    }

    var durs = D.meditation.durations;
    if (el.medDurations.childElementCount !== durs.length) {
      el.medDurations.innerHTML = "";
      durs.forEach(function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "med-dur";
        b.setAttribute("data-minutes", String(n));
        el.medDurations.appendChild(b);
      });
    }
    var dbtns = el.medDurations.querySelectorAll(".med-dur");
    for (var j = 0; j < dbtns.length; j++) {
      var mins = Number(dbtns[j].getAttribute("data-minutes"));
      dbtns[j].textContent = t("med.min" + mins);
      dbtns[j].classList.toggle("is-active", mins === med.minutes);
      dbtns[j].setAttribute("aria-pressed", mins === med.minutes ? "true" : "false");
    }

    el.medGuide.textContent = t(medTopic(med.topic).guide);
    // The triangle is a picture to the eye; its label is the same 4-2-6 line
    // the dictionary already holds in all five languages.
    if (el.medTriSvg) el.medTriSvg.setAttribute("aria-label", t("med.cycle"));
    if (el.medSoundBtn) {
      var soundOn = !!state.settings.mindSound;
      var soundWord = t(soundOn ? "med.soundOn" : "med.soundOff");
      el.medSoundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      el.medSoundBtn.setAttribute("aria-label", soundWord + " · " + t("med.soundLabel"));
      if (el.medSoundIco) el.medSoundIco.textContent = soundOn ? "🔊" : "🔇";
      el.medSoundState.textContent = soundWord;
    }
    el.medFocusBtn.setAttribute("aria-pressed", state.settings.focus ? "true" : "false");
    el.medFocusBtn.setAttribute("aria-label", t(state.settings.focus ? "rosary.focusOff" : "rosary.focusOn"));
    el.phoneFrame.classList.toggle("focus-mode", !!state.settings.focus);
    paintMeditation();
  }

  function medTick() {
    if (!med.running) return;
    med.elapsed += 0.1;
    if (med.elapsed >= medTotal() - 0.05) {
      finishMeditation();
      return;
    }
    paintMeditation();
  }

  function startMeditation() {
    if (med.running) { pauseMeditation(); return; }
    if (med.finished || med.elapsed >= medTotal()) {
      med.elapsed = 0;
      med.finished = false;
    }
    med.running = true;
    ensureAudioCtx(); // the tap itself is the gesture the first quiet bell needs
    if (state.settings.mindSound) chime("soft"); // muted session, muted bells
    buzz(10);
    syncMindPad(); // the pad swells in under the breath and stays for the sit
    clearInterval(med.timer);
    med.timer = setInterval(medTick, 100);
    paintMeditation();
  }

  function pauseMeditation() {
    if (!med.running) return;
    med.running = false;
    clearInterval(med.timer);
    med.timer = null;
    syncMindPad();
    paintMeditation();
  }

  function resetMeditation() {
    clearInterval(med.timer);
    med.timer = null;
    med.running = false;
    med.finished = false;
    med.elapsed = 0;
    syncMindPad();
    paintMeditation();
  }

  function finishMeditation() {
    clearInterval(med.timer);
    med.timer = null;
    med.running = false;
    med.finished = true;
    med.elapsed = medTotal();
    paintMeditation();
    syncMindPad(); // the sit is over, so the pad lets go with the closing bell
    if (state.settings.mindSound) chime("finish");
    recordRoutine("meditation", { silent: true });
    toast("🌿 " + t("med.doneTitle"));
  }

  function setMedTopic(key) {
    if (!key || key === med.topic) return;
    med.topic = key;
    buzz(6);
    renderMeditation();
  }

  function setMedMinutes(n) {
    if (!n || n === med.minutes) return;
    med.minutes = n;
    // A new length starts the count over; a running session would otherwise
    // jump to a different remaining time mid-breath.
    clearInterval(med.timer);
    med.timer = null;
    med.running = false;
    med.finished = false;
    med.elapsed = 0;
    syncMindPad();
    renderMeditation();
  }

  /* ----------------------------------------------------------------- COACH */
  function renderCoach() {
    el.coachThread.innerHTML = "";
    // Nothing said yet: the invitation centres in the room (styles.css
    // .coach-thread.is-empty); once words arrive the thread packs them from the
    // top and the input row follows the last card.
    el.coachThread.classList.toggle("is-empty", !state.coach.length);
    if (!state.coach.length) {
      var empty = document.createElement("p");
      empty.className = "thread-empty";
      empty.textContent = t("coach.empty");
      el.coachThread.appendChild(empty);
    } else {
      state.coach.forEach(function (msg) {
        if (msg.role === "user") {
          var b = document.createElement("div");
          b.className = "bubble-user";
          b.textContent = msg.text;
          el.coachThread.appendChild(b);
          return;
        }
        // Replies are stored as a theme + the user's words, then re-rendered in
        // the current language — so switching KR/EN translates past answers too.
        var reply = msg.theme !== undefined
          ? window.SS_COACH.respondForTheme(msg.theme, lang)
          : msg.reply;
        if (!reply) return;
        var card = document.createElement("div");
        card.className = "coach-reply";
        // Same empathy and action, but the mind mode closes on a mindful line
        // and offers a meditation, while the Catholic mode offers scripture and
        // the mystery that fits the feeling.
        var mind = mode === "mind" && reply.mind ? reply.mind : null;
        var empathy = mind ? mind.empathy : reply.empathy;
        var action = mind ? mind.action : reply.action;
        var html = '<p class="empathy">' + escapeHtml(empathy) + "</p>";
        html += '<p class="section-label">' + t("coach.actionLabel") + "</p>";
        html += '<div class="action-box">' + escapeHtml(action) + "</div>";
        if (mind) {
          html += '<p class="section-label">' + t("coach.lineTitleMind") + "</p>";
          html += '<div class="verse-box mind-verse-box"><p class="v-text">' + escapeHtml(mind.line) + "</p></div>";
          var topic = mind.topic || "breath";
          html += '<div class="reply-actions">' +
            '<button class="btn btn-primary" type="button" data-medit="' + topic + '">' +
            t("coach.prayCtaMind") + "</button>" +
            '<span class="reply-mystery">' +
            escapeHtml(t("coach.topicNoteMind", { topic: t(medTopic(topic).label) })) + "</span>" +
            "</div>";
        } else {
          html += '<p class="section-label">' + t("coach.verseTitle") + "</p>";
          html += '<div class="verse-box"><p class="v-text">' + escapeHtml(reply.verse.text) + "</p>" +
            '<p class="v-ref">' + escapeHtml(reply.verse.ref) + "</p></div>";
          html += '<div class="reply-actions">' +
            '<button class="btn btn-primary" type="button" data-pray="' + reply.mystery + '">' +
            t("coach.prayCta") + "</button>" +
            '<span class="reply-mystery">' + escapeHtml(t("coach.mysteryNote", { mystery: reply.mysteryShort })) + "</span>" +
            "</div>";
        }
        card.innerHTML = html;
        el.coachThread.appendChild(card);
      });
    }

    // quick chips (the list itself lives in coach.js)
    el.coachChips.innerHTML = "";
    (window.SS_COACH.chipKeys || []).forEach(function (key) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "quick-chip";
      var mindKey = key + "Mind";
      var label = mode === "mind" && D.ui[mindKey] ? t(mindKey) : t(key);
      c.textContent = label;
      c.setAttribute("data-chip", label);
      el.coachChips.appendChild(c);
    });
    resizeCoachInput();
    scrollThread();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function scrollThread() {
    // Never yank another screen to the bottom just because the coach re-rendered.
    if (activeTab !== "coach") return;
    requestAnimationFrame(function () {
      // On mobile the thread itself scrolls (the composer sits below it); keep
      // both cases working so an older layout cannot hide a new reply.
      if (el.coachThread) el.coachThread.scrollTop = el.coachThread.scrollHeight;
      if (el.appMain) el.appMain.scrollTop = el.appMain.scrollHeight;
    });
  }

  /* --------------------------------------------- coach · the soft keyboard */
  /* A phone keyboard is painted over the page, not squeezed into it: the coach
     keeps its column at the full screen height, so the input box sat under the
     keys exactly when a heart was writing. The visual viewport is the window
     the keys leave behind — how much shorter it is than the layout viewport is
     the keyboard, and while the coach is on screen that much height comes off
     the column (styles.css .is-keyboard). The thread, not the input row, gives
     up the room. Under ~120px it is the browser's own toolbar moving, not a
     keyboard, and nothing is taken away. */
  function keyboardInset() {
    var vv = window.visualViewport;
    if (!vv) return 0;
    var gap = Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0));
    return gap > 120 ? gap : 0;
  }

  function syncKeyboardInset() {
    if (!el.appMain) return;
    var inset = activeTab === "coach" ? keyboardInset() : 0;
    el.appMain.style.setProperty("--kb-h", inset + "px");
    var was = el.appMain.classList.contains("is-keyboard");
    if ((inset > 0) !== was) el.appMain.classList.toggle("is-keyboard", inset > 0);
    // The newest reply is what a heart wants in sight while it types.
    if (inset > 0) scrollThread();
  }

  // The visual viewport fires on every scroll as the page settles under the
  // keys; one pass per frame is plenty for a padding it is the only writer of.
  var keyboardFrame = 0;
  function scheduleKeyboardInset() {
    if (keyboardFrame) return;
    keyboardFrame = requestAnimationFrame(function () {
      keyboardFrame = 0;
      syncKeyboardInset();
    });
  }

  /* The box starts three lines tall (styles.css .composer textarea); as the
     sentence grows it follows the words a line at a time, and once it reaches
     the CSS ceiling it keeps the rest inside its own scroll so the input row
     never eats the thread. */
  function resizeCoachInput() {
    var input = el.coachInput;
    if (!input) return;
    input.style.height = "auto";
    var ceiling = parseFloat(window.getComputedStyle(input).maxHeight);
    var next = input.scrollHeight;
    if (!isNaN(ceiling) && ceiling > 0 && next > ceiling) next = ceiling;
    input.style.height = next + "px";
  }

  function sendCoach(text) {
    var msg = String(text || "").trim();
    if (!msg) return;
    state.coach.push({ role: "user", text: msg });
    el.coachInput.value = "";
    resizeCoachInput();
    save();
    // A message to the coach is today's 감사·감정 기록: the mind-care routine's
    // third tick fills itself in, silently, while a manual tick still works.
    if (mode === "mind") recordRoutine("journal", { silent: true });
    renderCoach();

    // typing indicator
    var typing = document.createElement("div");
    typing.className = "coach-reply typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    el.coachThread.appendChild(typing);
    scrollThread();

    setTimeout(function () {
      var reply = window.SS_COACH.respond(msg, lang);
      state.coach.push({ role: "coach", theme: reply.theme, source: msg });
      save();
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      renderCoach();
    }, 620);
  }

  /* --------------------------------------------------------------- ROUTINE */
  function renderRoutine() {
    var streak = currentStreak();
    el.streakValue.textContent = streak;
    el.bestValue.textContent = state.best;
    // "1 days" reads wrong in English; the label follows the number.
    if (el.streakUnit) el.streakUnit.textContent = t(streak === 1 ? "routine.dayUnitOne" : "routine.dayUnit");
    if (el.bestUnit) el.bestUnit.textContent = t(state.best === 1 ? "routine.dayUnitOne" : "routine.dayUnit");

    renderChallenges();
    // The day's SP and the balance belong to this tab's card as much as to the
    // home badge, so both are painted with the tab's own numbers.
    renderSp();
    // The gem pin and its shelf move with the same save as the SP they came
    // with, so they are painted here too.
    renderGem();

    // last 7 days
    el.weekGrid.innerHTML = "";
    var today = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i);
      var key = dateKey(d);
      var day = routineFor(key);
      var cell = document.createElement("div");
      cell.className = "day-cell" + (i === 0 ? " is-today" : "");
      var dots = "";
      todoKeys().forEach(function (f) {
        dots += '<i class="' + f + (day[f] ? " on" : "") + '"></i>';
      });
      cell.innerHTML =
        '<span class="wd">' + new Intl.DateTimeFormat(locale(), { weekday: "short" }).format(d) + "</span>" +
        '<span class="dn">' + d.getDate() + "</span>" +
        '<span class="day-dots">' + dots + "</span>";
      el.weekGrid.appendChild(cell);
    }

    // feedback (오늘의 체크 is on the home plate only since 2026-12-09, so this
    // line reads under the week it comments on)
    var day = routineFor(todayKey());
    var required = todoRequiredKeys();
    var total = required.length;
    var doneToday = required.filter(function (k) { return day[k]; }).length;
    var allIn = doneToday >= total;
    var anyHistory = Object.keys(state.routine).some(function (k) { return hasAny(k); });
    var key;
    if (!anyHistory) key = mode === "mind" ? "routine.fb.noneMind" : "routine.fb.none";
    else if (allIn) key = "routine.fb.good";
    else if (streak >= 2) key = "routine.fb.steady";
    else if (doneToday > 0) key = "routine.fb.steady";
    else key = mode === "mind" ? "routine.fb.restartMind" : "routine.fb.restart";
    el.routineFeedback.textContent = t(key);

    // The line under it (2026-12-09; 2026-12-22): while today's routine is not
    // in, it is the short routine's own door — one tap opens 1분 호흡 (mind) or
    // 1분 기도 (catholic) directly, with no note to write in between and no
    // trip to home. With every required tick in, the door becomes a statement.
    var resumeKey;
    if (doneToday === 0) {
      resumeKey = anyHistory
        ? (mode === "mind" ? "routine.resumeRestartMind" : "routine.resumeRestart")
        : (mode === "mind" ? "routine.resumeStartMind" : "routine.resumeStart");
    } else {
      resumeKey = mode === "mind" ? "routine.resumeContinueMind" : "routine.resumeContinue";
    }
    if (el.routineTodayText) {
      el.routineTodayText.textContent = allIn ? "" : t(resumeKey, { done: doneToday, total: total });
    }
    if (el.routineTodayDoneText) {
      el.routineTodayDoneText.textContent = t("routine.todayDone", { done: doneToday, total: total });
    }
    if (el.routineTodayLink) {
      el.routineTodayLink.hidden = allIn;
      el.routineTodayLink.setAttribute("data-act", "minute");
    }
    if (el.routineTodayDone) el.routineTodayDone.hidden = !allIn;

    renderPi();
    renderAttendanceCard();
  }

  /* --------------------------------------------------------------- CHALLENGE */
  /* The 1-week / 2-week / 1-month heart challenges. Joining is free — nothing
     is paid in and nothing is paid out in Pi — and one routine check-in per day
     fills its bar. Finishing hands the pioneer the completion bonus in the
     app's own 소울포인트 (SP), credited by spAward() once per round. */

  function challengeById(id) {
    var list = D.challenges || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function challengeDays(rec) {
    return Array.isArray(rec && rec.checkedDays) ? rec.checkedDays : [];
  }

  function challengeDone(rec, def) {
    return challengeDays(rec).length >= def.days;
  }

  function spText(n) {
    var v = Math.max(0, Math.floor(Number(n) || 0));
    return v.toLocaleString(locale());
  }

  // How many challenges have been finished, and how much completion bonus has
  // already been added to the reader's SP.
  function challengeTotals() {
    var finished = 0;
    var sp = 0;
    (D.challenges || []).forEach(function (def) {
      var rec = state.challenges[def.id];
      if (!rec) return;
      if (challengeDone(rec, def)) finished += 1;
      if (rec.status === "claimed") {
        sp += Math.max(0, Math.floor(Number(rec.bonus !== undefined ? rec.bonus : def.sp) || 0));
      }
    });
    return { finished: finished, sp: sp };
  }

  function challengeCard(def) {
    var rec = state.challenges[def.id] || null;
    var days = challengeDays(rec);
    var progress = Math.min(days.length, def.days);
    var complete = progress >= def.days;
    var phase = !rec ? "idle" : (rec.status === "claimed" ? "claimed" : (complete ? "ready" : "active"));
    var checkedToday = days.indexOf(todayKey()) !== -1;
    var pct = Math.round((progress / def.days) * 100);
    var bonus = Math.max(0, Math.floor(Number(rec && rec.bonus !== undefined ? rec.bonus : def.sp) || 0));

    var card = document.createElement("div");
    card.className = "chal is-" + phase;
    card.setAttribute("data-challenge", def.id);
    card.setAttribute("data-state", phase);

    var flagKey = "challenge.flag.active";
    if (phase === "ready") flagKey = "challenge.flag.ready";
    else if (phase === "claimed") flagKey = "challenge.flag.claimed";
    var flag = phase === "idle" ? "+" + spText(def.sp) + " SP" : t(flagKey);

    card.innerHTML =
      '<div class="chal-top">' +
        '<span class="chal-emoji" aria-hidden="true">' + def.emoji + "</span>" +
        '<div class="chal-id">' +
          '<b class="chal-name">' + escapeHtml(L(def.name)) + "</b>" +
          '<span class="chal-desc">' + escapeHtml(L(def.desc)) + "</span>" +
        "</div>" +
        '<span class="chal-flag">' + escapeHtml(flag) + "</span>" +
      "</div>" +
      '<div class="chal-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + def.days +
        '" aria-valuenow="' + progress + '" aria-label="' + escapeHtml(L(def.name)) + '">' +
        '<span class="chal-fill" style="width:' + pct + '%"></span>' +
      "</div>" +
      '<div class="chal-meta">' +
        '<span class="chal-progress">' + escapeHtml(t("challenge.progress", { done: progress, days: def.days })) + "</span>" +
        '<span class="chal-sp">' + escapeHtml(t("challenge.reward", { sp: spText(def.sp) })) + "</span>" +
      "</div>";

    var foot = document.createElement("div");
    foot.className = "chal-foot";

    if (phase === "claimed") {
      var note = document.createElement("p");
      note.className = "chal-note is-paid";
      note.textContent = t("challenge.claimed", { n: spText(bonus) });
      foot.appendChild(note);
      var again = document.createElement("button");
      again.type = "button";
      again.className = "text-link subtle chal-again";
      again.setAttribute("data-act", "join");
      again.textContent = t("challenge.again");
      foot.appendChild(again);
    } else if (phase === "ready") {
      var claim = document.createElement("button");
      claim.type = "button";
      claim.className = "btn btn-gold btn-sm chal-btn";
      claim.setAttribute("data-act", "claim");
      claim.textContent = t("challenge.claim", { n: spText(bonus) });
      foot.appendChild(claim);
    } else if (phase === "active") {
      var check = document.createElement("button");
      check.type = "button";
      check.className = "btn btn-sm chal-btn " + (checkedToday ? "btn-ghost is-checked" : "btn-primary");
      check.setAttribute("data-act", "checkin");
      check.textContent = checkedToday ? t("challenge.checkInDone") : t("challenge.checkIn");
      foot.appendChild(check);
    } else {
      var join = document.createElement("button");
      join.type = "button";
      join.className = "btn btn-gold btn-sm chal-btn";
      join.setAttribute("data-act", "join");
      join.textContent = t("challenge.join");
      foot.appendChild(join);
    }

    card.appendChild(foot);
    return card;
  }

  function renderChallenges() {
    if (!el.challengeList) return;
    el.challengeList.innerHTML = "";
    (D.challenges || []).forEach(function (def) {
      el.challengeList.appendChild(challengeCard(def));
    });
    var totals = challengeTotals();
    var joined = Object.keys(state.challenges).length > 0;
    if (!joined) {
      el.challengeSummary.textContent = t("challenge.summaryNone");
    } else if (totals.sp > 0) {
      el.challengeSummary.textContent = t("challenge.summary", { done: totals.finished, sp: spText(totals.sp) });
    } else {
      el.challengeSummary.textContent = t("challenge.summaryDone", { done: totals.finished });
    }
  }

  /* Joining asks for nothing: no wallet, no payment, no server. The record it
     writes is the same shape the bar has always read. */
  function joinChallenge(id) {
    var def = challengeById(id);
    if (!def) return false;
    var previous = state.challenges[id] || null;
    state.challenges[id] = {
      id: id,
      status: "active",
      round: previous && previous.round ? previous.round + 1 : 1,
      startedOn: todayKey(),
      joinedAt: new Date().toISOString(),
      checkedDays: [],
      days: def.days,
      sp: def.sp,
      mode: "sp",
      claimedAt: null
    };
    save();
    renderChallenges();
    buzz(8);
    toast(t("challenge.joined", { name: L(def.name), days: def.days }));
    return true;
  }

  /** One check-in per day. `dayOverride` exists for the tests, which cannot
   *  wait a week for a week-long bar to fill. */
  function checkInChallenge(id, dayOverride) {
    var def = challengeById(id);
    var rec = state.challenges[id];
    if (!def || !rec || rec.status === "claimed") return false;
    var list = challengeDays(rec);
    var key = dayOverride || todayKey();
    if (list.indexOf(key) !== -1) {
      toast(t("challenge.checkInAgain"));
      return false;
    }
    if (list.length >= def.days) return false;
    list.push(key);
    list.sort();
    // A held card on the courage theme pays for the check-in itself.
    if (!dayOverride) awardBoosters("challenge");
    save();
    renderChallenges();
    if (!dayOverride) {
      buzz(8);
      if (list.length >= def.days) {
        chime("finish");
        toast(t("challenge.completeToast", { name: L(def.name) }));
      } else {
        toast(t("challenge.checkInToast", { done: list.length, days: def.days }));
      }
    }
    return true;
  }

  function claimChallenge(id) {
    var def = challengeById(id);
    var rec = state.challenges[id];
    if (!def || !rec || rec.status === "claimed") return false;
    if (!challengeDone(rec, def)) return false;
    var bonus = Math.max(0, Math.floor(Number(rec.sp !== undefined ? rec.sp : def.sp) || 0));
    rec.status = "claimed";
    rec.claimedAt = new Date().toISOString();
    rec.bonus = bonus;
    // The bonus is credited here, in the app's own SP, under the round's key:
    // claiming the same round twice cannot add it twice.
    var gained = spAward("challenge:" + id + ":" + (rec.round || 1), bonus);
    // A finished challenge raises the pin one stone (2026-12-13), and a stone
    // earned for the first time also opens the theme-card gift: one card, of
    // the reader's choosing. A second run of the same length keeps the stone
    // it already has and pays only the SP bonus.
    var pin = pinForChallenge(id);
    var earnedPin = null;
    if (pin && !state.pins[pin.key]) {
      state.pins[pin.key] = { date: todayKey(), challengeId: id, round: rec.round || 1 };
      if (state.nft.pending.indexOf(pin.key) === -1) state.nft.pending.push(pin.key);
      earnedPin = pin;
    }
    save();
    renderChallenges();
    renderGem();
    chime("finish");
    toast(t("challenge.claimToast", { n: spText(gained || bonus), balance: spText(state.sp.balance) }));
    if (earnedPin) openGift();
    return true;
  }

  /* --------------------------------------------------------------- GEM PINS */
  /* 보석 핀 (2026-12-13): the three stones a finished free challenge leaves in
     the hand — GP with a week, Ruby with a fortnight, Diamond with a month —
     and the theme cards they open. A stone is earned once; a second run of the
     same length keeps it. Each new stone hands the reader one card, chosen from
     eight themes, that carries its own serial, issue date and holder. The card
     is a digital collectible, never Pi: the record on it is what a Pi NFT would
     carry if the ecosystem opens that door. A held card also switches on a
     small daily booster for the act its theme belongs to (+5 SP, once a day). */
  var BOOSTER_SP = Math.max(0, Math.floor(Number(D.boosterSp) || 5));
  function gemTiers() { return D.gemPins || []; }
  function themeCards() { return D.themeCards || []; }
  function pinByKey(key) {
    var list = gemTiers();
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }
  function pinForChallenge(id) {
    var list = gemTiers();
    for (var i = 0; i < list.length; i++) if (list[i].challenge === id) return list[i];
    return null;
  }
  function themeByKey(key) {
    var list = themeCards();
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }
  function pad3(n) {
    var v = Math.max(0, Math.floor(Number(n) || 0));
    return v < 10 ? "00" + v : v < 100 ? "0" + v : String(v);
  }
  function shortDate(key) { return String(key || "").replace(/-/g, "."); }

  /* The highest stone earned, in the order the ladder prints them. */
  function currentPin() {
    var list = gemTiers();
    var found = null;
    list.forEach(function (pin) { if (state.pins && state.pins[pin.key]) found = pin; });
    return found;
  }
  function nextPinKey() {
    var list = gemTiers();
    for (var i = 0; i < list.length; i++) if (!state.pins[list[i].key]) return list[i].key;
    return null;
  }
  function cardOwner(card) {
    var handle = (card && card.owner) || state.pi.username || "";
    return handle ? "@" + String(handle).replace(/^@/, "") : t("card.ownerGuest");
  }

  /* Which act a routine row's SP belongs to. A prayed decade, a breath and a
     finished sit are one act (practice); the day's word and its mind line are
     the reading act; everything else stands under its own name. */
  function routineAct(key) {
    if (SP_PRACTICE_KEYS.indexOf(key) !== -1) return "practice";
    if (key === "word" || key === "mindLine") return "word";
    if (key === "journal") return "journal";
    return "routine";
  }
  function ownedBoosters(act) {
    var list = [];
    ((state.nft && state.nft.cards) || []).forEach(function (card) {
      var theme = themeByKey(card.theme);
      if (theme && theme.boosterAct === act) list.push(card);
    });
    return list;
  }
  /* Credit every held card that listens to `act`. Each card pays through its
     own one-a-day key, so two cards of the same act both pay once and a second
     act of the day pays nothing more. */
  function awardBoosters(act) {
    if (!act || !BOOSTER_SP) return 0;
    var total = 0;
    ownedBoosters(act).forEach(function (card) {
      total += spAward("boost:" + card.id + ":" + act, BOOSTER_SP);
    });
    return total;
  }

  /* --------------------------------------------- the three cards that open */
  /* (2026-12-14, fifth pass) The routine tab had grown to four screens of
     card, so the three that head it — 소울포인트, 보석 핀, 내 소장 카드 — now
     stand closed as one slim row each and open on a tap: the three rules, the
     ladder, and the shelf. The state lives here, one flag per card, because a
     repaint a second later (a point earned, a card minted) must not slam shut
     a card the reader has just opened. The panels stay in the DOM behind
     [hidden], so every word of them is still there to read aloud or to test. */
  var folds = { sp: false, gem: false, shelf: false };

  function foldPair(key) {
    if (key === "sp") return [el.spToggle, el.spDetail];
    if (key === "gem") return [el.gemToggle, el.gemDetail];
    return [el.collectionToggle, el.collectionStrip];
  }
  function shelfCards() { return (state.nft && state.nft.cards) || []; }

  function applyFold(key) {
    var pair = foldPair(key);
    var toggle = pair[0];
    var panel = pair[1];
    var open = !!folds[key];
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (!panel) return;
    if (key === "shelf") {
      // The shelf is also empty sometimes, and an empty row of nothing would
      // be a lie: the card's own line says so instead.
      var n = shelfCards().length;
      panel.hidden = !open || n === 0;
      if (el.collectionCard) el.collectionCard.classList.toggle("is-empty", n === 0);
    } else {
      panel.hidden = !open;
    }
  }

  function setFold(key, open) {
    folds[key] = !!open;
    applyFold(key);
  }

  function toggleFold(key) {
    if (key === "shelf" && shelfCards().length === 0) return;
    buzz(6);
    setFold(key, !folds[key]);
  }

  /* The pin chip in the home header, the ladder and the shelf in the routine
     tab are three views of one record, so they are painted together. */
  function renderGem() {
    var cur = currentPin();
    if (el.homePinChip) {
      el.homePinChip.hidden = !cur;
      if (cur) {
        el.homePinGem.className = "pin-gem is-" + cur.key;
        el.homePinChip.setAttribute("aria-label", t("gem.chipAria", { name: L(cur.name) }));
        el.homePinChip.setAttribute("title", t("gem.current") + " · " + L(cur.name));
      }
    }
    if (el.gemMedallion) {
      el.gemMedallion.className = "gem-medallion" + (cur ? " is-earned is-" + cur.key : " is-empty");
      if (el.gemMedallionCore) {
        el.gemMedallionCore.className = "gem-medallion-core" + (cur ? " is-" + cur.key : "");
      }
    }
    if (el.gemCurrent) {
      if (cur) {
        el.gemCurrent.innerHTML = '<span class="gem-current-label">' + escapeHtml(t("gem.current")) + "</span>" +
          '<b>' + escapeHtml(L(cur.name)) + "</b>" +
          '<span class="gem-current-date">' + escapeHtml(t("gem.earnedOn", { date: shortDate(state.pins[cur.key].date) })) + "</span>";
      } else {
        el.gemCurrent.innerHTML = "<b>" + escapeHtml(t("gem.none")) + "</b>" +
          '<span class="gem-current-date">' + escapeHtml(t("gem.noneHint")) + "</span>";
      }
    }
    renderPinLadder();
    renderCollection();
    applyFold("gem");
  }

  function renderPinLadder() {
    if (!el.pinLadder) return;
    el.pinLadder.innerHTML = "";
    var next = nextPinKey();
    gemTiers().forEach(function (pin) {
      var rec = state.pins[pin.key];
      var li = document.createElement("li");
      li.className = "pin-row" + (rec ? " is-earned" : (pin.key === next ? " is-next" : ""));
      li.setAttribute("data-pin", pin.key);
      li.innerHTML =
        '<span class="pin-row-stone" aria-hidden="true"><i class="pin-gem is-' + pin.key + '"></i></span>' +
        '<span class="pin-row-text"><b>' + escapeHtml(L(pin.name)) + "</b>" +
          "<span>" + escapeHtml(t("gem.cond", { days: pin.days })) + "</span></span>" +
        '<span class="pin-row-state">' +
          escapeHtml(rec ? shortDate(rec.date) : t(pin.key === next ? "gem.state.next" : "gem.state.locked")) +
        "</span>";
      el.pinLadder.appendChild(li);
    });
  }

  function renderCollection() {
    if (!el.collectionStrip) return;
    var cards = (state.nft && state.nft.cards) || [];
    if (el.collectionCount) el.collectionCount.textContent = cards.length ? t("card.count", { n: cards.length }) : "";
    el.collectionStrip.innerHTML = "";
    cards.forEach(function (card) {
      var theme = themeByKey(card.theme);
      var pin = pinByKey(card.tier);
      if (!theme || !pin) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-card is-" + theme.key + " is-tier-" + pin.key;
      btn.setAttribute("data-card", card.id);
      btn.setAttribute("aria-label", t("card.viewAria", { theme: L(theme.name) }));
      // The thumb is the painting itself now (2026-12-14): full-bleed inside the
      // grade's metal, with the serial at its top-right and the theme along its
      // foot. What the card says is one tap away, in the detail view.
      btn.innerHTML =
        (theme.img ? '<img class="mini-art" src="' + escapeHtml(theme.img) + '" alt="" loading="lazy" decoding="async" />' : "") +
        '<span class="mini-scrim" aria-hidden="true"></span>' +
        '<span class="mini-serial">' + escapeHtml(card.serial) + "</span>" +
        '<span class="mini-theme">' + escapeHtml(L(theme.name)) + "</span>";
      el.collectionStrip.appendChild(btn);
    });
    if (el.collectionEmpty) el.collectionEmpty.hidden = cards.length > 0;
    applyFold("shelf");
    if (el.gemGiftBtn) {
      var n = (state.nft && state.nft.pending) ? state.nft.pending.length : 0;
      el.gemGiftBtn.hidden = n === 0;
      if (n) el.gemGiftBtn.textContent = t("gem.giftReady", { n: n }) + " →";
    }
  }

  /* ------------------------------------------------- one card, two faces */
  /* A collected card is a tarot card you can turn over (2026-12-14). The
     side the reader meets — in the shelf, in the chooser, when the detail
     opens — is the painting itself, full-bleed from the grade's metal to its
     metal, with only the house mark, the serial, the theme's name and a hint
     that it turns. One tap brings the other side: the word the card carries,
     printed on the same pearl sheet inside the same frame. The two faces sit
     in one grid cell so the sheet is exactly as tall as whichever face needs
     more room — a long Vietnamese verse grows the card rather than clipping a
     word of it (see .nft-flipper in styles.css). */
  function tierCorners() {
    return '<i class="tier-corner is-tl" aria-hidden="true"></i>' +
      '<i class="tier-corner is-tr" aria-hidden="true"></i>' +
      '<i class="tier-corner is-br" aria-hidden="true"></i>' +
      '<i class="tier-corner is-bl" aria-hidden="true"></i>';
  }

  /* The face a tap will turn up, named in the reader's language: a Catholic
     card turns to its verse, a mind-care card to its own warm line. */
  function flipTargetKey(cardMode) {
    return cardMode === "catholic" ? "card.flipVerse" : "card.flipMind";
  }
  function tapTargetKey(cardMode) {
    return cardMode === "catholic" ? "card.tapVerse" : "card.tapMind";
  }

  /* The painting: the theme's own artwork, edge to edge, cropped to the card
     and never stretched (object-fit: cover). A soft scrim top and bottom keeps
     the small print legible on a bright moon without touching the middle. */
  function cardArtFace(card, theme, pin) {
    return '<figure class="nft-face nft-art-face is-' + theme.key + " is-tier-" + pin.key + '">' +
      (theme.img ? '<img class="nft-art-img" src="' + escapeHtml(theme.img) + '" alt="" loading="lazy" decoding="async" />' : "") +
      '<span class="nft-art-scrim is-top" aria-hidden="true"></span>' +
      '<span class="nft-art-scrim is-bottom" aria-hidden="true"></span>' +
      '<span class="tier-shine" aria-hidden="true"></span>' +
      tierCorners() +
      '<div class="nft-art-head"><span class="nft-brand">SOULSYNC</span>' +
        '<span class="nft-art-serial">' + escapeHtml(card.serial) + "</span></div>" +
      '<div class="nft-art-foot">' +
        '<p class="nft-art-theme">' + escapeHtml(L(theme.name)) + "</p>" +
        '<span class="nft-flip-hint"><span class="nft-flip-icon" aria-hidden="true">↻</span>' +
          escapeHtml(t(tapTargetKey(card.mode))) + "</span>" +
      "</div>" +
      '<span class="nft-grain" aria-hidden="true"></span>' +
      "</figure>";
  }

  /* The word: the same pearl sheet the card was before the flip, now kept for
     the side a tap turns up. Catholic cards print a verified verse and its
     reference, mind-care cards a warm line and a breathing line; both keep the
     theme, its subtitle, the grade, the issue date and the serial.
     (2026-12-14, fourth pass) The certificate came off this side: the grade
     chip, the 「핀 인증」 pill, the tag row and the rule across the foot are gone.
     The head signs the house and the serial in the app's own myeongjo, the
     theme and its line are set the way an editor sets a poem — a tracked name,
     a hairline with a stone on it, the verse given air, the reference below —
     and the foot carries the grade as a hallmark cut into the card's metal,
     with the issue date, the card's kind and the maker's stamp under it. */
  function cardVerseFace(card, theme, pin) {
    var catholic = card.mode === "catholic";
    var verse = catholic ? D.verses[theme.verse] : null;
    var body = verse ? L(verse.text) : L(theme.mindLine);
    var line = verse ? L(verse.ref) : L(theme.breath);
    // Long verses (Japanese, Vietnamese, English) set a step smaller so the
    // sheet keeps its proportions instead of growing a head taller.
    var dense = body.length > 110 ? " is-dense" : "";
    return '<figure class="nft-face nft-verse-face is-' + theme.key + " is-tier-" + pin.key + dense + '">' +
      '<div class="nft-face-bar verse-head"><span class="nft-brand">SOULSYNC</span>' +
        '<span class="nft-serial">' + escapeHtml(card.serial) + "</span></div>" +
      tierCorners() +
      '<span class="nft-verse-glow" aria-hidden="true"></span>' +
      '<span class="verse-mark" aria-hidden="true"></span>' +
      '<figcaption class="nft-face-body verse-body">' +
        '<p class="nft-theme">' + escapeHtml(L(theme.name)) + '</p>' +
        '<p class="nft-subtitle">' + escapeHtml(L(theme.subtitle)) + '</p>' +
        '<span class="verse-rule" aria-hidden="true"></span>' +
        '<p class="nft-body">' + escapeHtml(body) + '</p>' +
        '<p class="nft-line">' + escapeHtml(line) + '</p>' +
      "</figcaption>" +
      '<div class="nft-foot-row">' +
        '<span class="nft-hall"><i class="pin-gem is-' + pin.key + '" aria-hidden="true"></i>' +
          '<span class="nft-hall-name">' + escapeHtml(GRADE_HALLMARK[pin.key] || pin.code) + "</span></span>" +
        '<span class="nft-foot-meta"><span class="nft-date">' + escapeHtml(shortDate(card.issuedAt)) + "</span>" +
          '<span class="nft-tag">' + escapeHtml(catholic ? t("card.faithTag") : t("card.mindTag")) + "</span>" +
          '<span class="nft-stamp" aria-hidden="true">' + sealedMonogram() + "</span></span>" +
      "</div>" +
      '<span class="nft-flip-hint is-quiet"><span class="nft-flip-icon" aria-hidden="true">↻</span>' +
        escapeHtml(t("card.tapArt")) + "</span>" +
      '<span class="nft-grain" aria-hidden="true"></span>' +
      "</figure>";
  }

  /* The card as the app hands it over: both faces in one stage, and the small
     button under it for the reader who would rather not learn that a card can
     be tapped. Tapping the card itself does the same thing. */
  function cardStage(card) {
    var theme = themeByKey(card.theme) || themeCards()[0];
    var pin = pinByKey(card.tier) || gemTiers()[0];
    if (!theme || !pin) return "";
    var label = t(flipTargetKey(card.mode));
    return '<div class="nft-stage" data-flipped="false" data-mode="' +
        (card.mode === "catholic" ? "catholic" : "mind") + '">' +
      '<div class="nft-flip" role="button" tabindex="0" aria-pressed="false" aria-label="' +
        escapeHtml(t("card.flipCardAria", { face: label })) + '">' +
        '<div class="nft-flipper">' +
          cardArtFace(card, theme, pin) +
          cardVerseFace(card, theme, pin) +
        "</div>" +
      "</div>" +
      '<button class="nft-flip-btn" type="button" aria-pressed="false">' +
        '<span class="nft-flip-icon" aria-hidden="true">↻</span>' +
        '<span class="nft-flip-label">' + escapeHtml(label) + "</span>" +
      "</button>" +
      "</div>";
  }

  /* Turn a stage over, and say on it which face is showing: the card and its
     button both carry aria-pressed so a screen reader hears the same state. */
  function setFlip(stage, flipped) {
    if (!stage) return;
    var mode = stage.getAttribute("data-mode") || "catholic";
    stage.classList.toggle("is-flipped", !!flipped);
    stage.setAttribute("data-flipped", flipped ? "true" : "false");
    var label = flipped ? t("card.flipArt") : t(flipTargetKey(mode));
    var card = stage.querySelector(".nft-flip");
    if (card) {
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
      card.setAttribute("aria-label", t("card.flipCardAria", { face: label }));
    }
    var btn = stage.querySelector(".nft-flip-btn");
    if (btn) {
      btn.setAttribute("aria-pressed", flipped ? "true" : "false");
      var span = btn.querySelector(".nft-flip-label");
      if (span) span.textContent = label;
    }
  }
  function toggleFlip(stage) {
    if (!stage) return;
    setFlip(stage, stage.getAttribute("data-flipped") !== "true");
  }
  /* Both dialogs redraw their cards as the reader moves through them, so the
     flip listens on the dialog instead of on each card. */
  function bindFlip(root) {
    if (!root || root.getAttribute("data-flip-bound") === "true") return;
    root.setAttribute("data-flip-bound", "true");
    root.addEventListener("click", function (e) {
      var hit = e.target.closest ? e.target.closest(".nft-flip, .nft-flip-btn") : null;
      if (!hit) return;
      var stage = hit.closest(".nft-stage");
      if (!stage) return;
      buzz(5);
      toggleFlip(stage);
    });
    root.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
      var card = e.target.closest ? e.target.closest(".nft-flip") : null;
      if (!card) return;
      e.preventDefault();
      toggleFlip(card.closest(".nft-stage"));
    });
  }

  function metaRow(label, value) {
    return "<div><dt>" + escapeHtml(label) + "</dt><dd>" + escapeHtml(value) + "</dd></div>";
  }

  /* The detail view: the card (painting up, word a tap away), then the record
     below it — the same fields a Pi NFT would be minted with — and the booster
     the card is currently paying. */
  function cardDetail(card) {
    var theme = themeByKey(card.theme) || themeCards()[0];
    var pin = pinByKey(card.tier) || gemTiers()[0];
    if (!theme || !pin) return "";
    return cardStage(card) +
      '<p class="nft-nftbadge"><span aria-hidden="true">✦</span>' + escapeHtml(t("card.nftBadge")) + "</p>" +
      '<div class="nft-booster">' +
        '<p class="nft-booster-title">' + escapeHtml(t("card.booster")) + "</p>" +
        '<p class="nft-booster-line">' + escapeHtml(L(theme.booster)) + "</p>" +
        '<p class="nft-booster-note">' + escapeHtml(t("card.boosterNote")) + "</p>" +
      "</div>" +
      '<div class="nft-meta-title">' + escapeHtml(t("card.metaTitle")) + "</div>" +
      '<dl class="nft-meta">' +
        metaRow(t("card.serial"), card.serial) +
        metaRow(t("card.tier"), L(pin.name)) +
        metaRow(t("card.theme"), L(theme.name)) +
        metaRow(t("card.issued"), shortDate(card.issuedAt)) +
        metaRow(t("card.owner"), cardOwner(card)) +
        metaRow(t("card.version"), "v" + (card.version || 1) + " · Pi NFT") +
      "</dl>" +
      '<p class="nft-note">' + escapeHtml(t("card.nftNote")) + "</p>";
  }

  /* ------------------------------------------------------- the card's gift */
  /* The chooser (2026-12-14): one card, and the reader says how it arrives.
     직접 고르기 leaves the eight themes under the painting so the card follows
     the mood; 랜덤 뽑기 takes the themes away, lays a sealed card down and
     deals one when the button is pressed. Either way the card that is dealt
     or chosen can be turned over before it is kept. */
  var gift = { open: false, theme: null, mode: "direct", revealed: false, returnFocus: null };
  var cardview = { open: false, id: null, returnFocus: null };

  function pendingPin() {
    var key = state.nft && state.nft.pending ? state.nft.pending[0] : null;
    return key ? pinByKey(key) : null;
  }

  function giftMode() { return gift.mode === "random" ? "random" : "direct"; }
  function giftRandom() { return giftMode() === "random"; }
  function giftRevealed() { return giftRandom() && !!gift.revealed; }

  function openGift() {
    if (!el.giftOverlay) return;
    var pin = pendingPin();
    if (!pin) return;
    if (!gift.theme) gift.theme = (themeCards()[0] || {}).key || null;
    if (!gift.mode) gift.mode = "direct";
    // A sealed card is sealed again every time the chooser opens: a draw from
    // last time is not the card waiting for the reader now.
    gift.revealed = false;
    gift.open = true;
    el.giftOverlay.hidden = false;
    document.body.classList.add("gift-open");
    renderGift();
    bindFlip(el.giftModal);
    if (el.giftModal && el.giftModal.focus) {
      try { el.giftModal.focus({ preventScroll: true }); } catch (err) { el.giftModal.focus(); }
    }
  }

  function closeGift() {
    if (!el.giftOverlay || !gift.open) return;
    gift.open = false;
    el.giftOverlay.hidden = true;
    document.body.classList.remove("gift-open");
    var back = gift.returnFocus;
    gift.returnFocus = null;
    if (back && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function setGiftMode(next) {
    if (next !== "direct" && next !== "random") return;
    gift.mode = next;
    gift.revealed = false;
    renderGift();
  }

  /* The stone that is set in a sealed card (2026-12-14), one per grade: the
     crescent that used to stand there was the same flat shape for every pin,
     while the card behind it already wore the grade's metal. The jewel is the
     grade itself — champagne gold, pigeon-blood ruby, ice diamond — so the
     reader sees what class of card is waiting before a press opens it. */
  var SEAL_JEWELS = {
    gp: "assets/cards/seal-gp.jpg",
    ruby: "assets/cards/seal-ruby.jpg",
    diamond: "assets/cards/seal-diamond.jpg"
  };

  /* The grade, engraved on the card's foot (2026-12-14): a jeweller's hallmark
     line instead of the rounded badge that read as a game's tag. Latin in every
     language, because a stamp cut into metal is Latin in every country. Both
     sides of a card are stamped with it — the sealed draw and the word. */
  var GRADE_HALLMARK = {
    gp: "GP \u00b7 GOLD PIN",
    ruby: "RUBY PIN",
    diamond: "DIAMOND PIN"
  };

  /* The maker's stamp (2026-12-14): the house's initials inside two hairline
     rings, drawn as SVG so the cut stays fine at 26px on a phone. */
  function sealedMonogram() {
    return '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false">' +
      '<circle cx="16" cy="16" r="14.7" fill="none" stroke="currentColor" stroke-width=".45" opacity=".68" />' +
      '<circle cx="16" cy="16" r="12.5" fill="none" stroke="currentColor" stroke-width=".22" opacity=".34" />' +
      '<text x="16" y="19.5" text-anchor="middle" font-size="9" letter-spacing=".25" ' +
        'font-family="Iowan Old Style, Georgia, &apos;Times New Roman&apos;, serif" ' +
        'fill="currentColor">SS</text>' +
      "</svg>";
  }

  function sealedJewel(pin) {
    var src = pin && SEAL_JEWELS[pin.key];
    if (!src) return "";
    return '<span class="sealed-jewel">' +
      '<span class="sealed-mark" aria-hidden="true"></span>' +
      '<img class="sealed-jewel-img" src="' + src + '" alt="" decoding="async" />' +
      "</span>";
  }

  /* The sealed card: the grade's metal around a night-sky back, the grade's
     own stone set in the middle, and the one sentence that says what a press
     will do. It is not a face of the card, so it cannot be turned — there is
     nothing on its other side until the card is dealt. */
  function sealedCard(pin) {
    var engraved = GRADE_HALLMARK[pin.key] || pin.code;
    return '<figure class="nft-face nft-sealed is-tier-' + pin.key + '">' +
      '<div class="nft-face-bar sealed-head"><span class="nft-brand">SOULSYNC</span></div>' +
      '<span class="tier-shine" aria-hidden="true"></span>' +
      tierCorners() +
      '<div class="sealed-body">' +
        sealedJewel(pin) +
        '<p class="sealed-label">' + escapeHtml(t("gift.sealedLabel")) + "</p>" +
        '<p class="sealed-pin"><i class="pin-gem is-' + pin.key + '" aria-hidden="true"></i>' +
          '<span class="sealed-pin-name">' + escapeHtml(engraved) + "</span></p>" +
        '<span class="sealed-mono" aria-hidden="true">' + sealedMonogram() + "</span>" +
      "</div>" +
      '<span class="nft-grain" aria-hidden="true"></span>' +
      "</figure>";
  }

  function renderGift() {
    var pin = pendingPin();
    if (!pin) return;
    var theme = themeByKey(gift.theme) || themeCards()[0];
    if (!theme) return;
    var random = giftRandom();
    var revealed = giftRevealed();
    if (el.giftPill) el.giftPill.textContent = t("gift.tierPin", { name: L(pin.name) });
    [el.giftModeDirect, el.giftModeRandom].forEach(function (btn) {
      if (!btn) return;
      var on = btn.getAttribute("data-mode") === giftMode();
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-checked", on ? "true" : "false");
    });
    // The number is the one this mint will take; it only becomes a card when
    // the reader confirms below, and the issuer never reuses it.
    var provisional = {
      serial: "#" + pin.code + "-" + pad3((state.nft.serial || 0) + 1),
      tier: pin.key,
      theme: theme.key,
      issuedAt: todayKey(),
      mode: mode === "catholic" ? "catholic" : "mind",
      version: 1
    };
    if (el.giftPreview) {
      var pendingLine = '<p class="gift-pending"><span aria-hidden="true">✦</span>' +
        escapeHtml(t("gift.pending")) + " · " + escapeHtml(provisional.serial) + "</p>";
      var boost = '<div class="gift-boost"><span class="gift-boost-label">' +
        escapeHtml(t("gift.booster")) + "</span><b>" + escapeHtml(L(theme.booster)) + "</b></div>";
      if (random && !revealed) {
        el.giftPreview.classList.add("is-sealed");
        el.giftPreview.innerHTML = '<div class="nft-stage is-sealed">' + sealedCard(pin) + "</div>" + pendingLine;
      } else {
        el.giftPreview.classList.remove("is-sealed");
        el.giftPreview.innerHTML = cardStage(provisional) + pendingLine + boost;
      }
    }
    if (el.themeGrid) {
      el.themeGrid.hidden = random;
      el.themeGrid.innerHTML = "";
      if (!random) {
        themeCards().forEach(function (item) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "theme-tile is-" + item.key + (item.key === theme.key ? " is-selected" : "");
          btn.setAttribute("role", "radio");
          btn.setAttribute("aria-checked", item.key === theme.key ? "true" : "false");
          btn.setAttribute("data-theme", item.key);
          btn.innerHTML = '<span class="theme-motif" aria-hidden="true"><i class="theme-motif-gem"></i></span>' +
            '<span class="theme-name">' + escapeHtml(L(item.name)) + "</span>";
          el.themeGrid.appendChild(btn);
        });
      }
    }
    if (el.giftHint) {
      var hint = !random ? "gift.chooseHint" : revealed ? "gift.drawnHint" : "gift.sealedHint";
      el.giftHint.setAttribute("data-i18n", hint);
      el.giftHint.textContent = t(hint);
    }
    if (el.giftMintBtn) {
      var key = random && !revealed ? "gift.draw" : "gift.pick";
      el.giftMintBtn.setAttribute("data-i18n", key);
      el.giftMintBtn.textContent = t(key);
      el.giftMintBtn.classList.toggle("is-draw", random && !revealed);
    }
    if (el.giftRedraw) el.giftRedraw.hidden = !revealed;
    if (el.giftMore) {
      var left = state.nft.pending.length - 1;
      el.giftMore.hidden = left <= 0;
      el.giftMore.textContent = left > 0 ? t("gift.more", { n: left }) : "";
    }
    fitGiftCard();
  }

  /* The chooser has to keep its mint button on a 390×844 phone, and the longest
     verses (Philippians 4:6-7 in Vietnamese, for one) print six lines on the
     card's other side. The card is the one thing that can give: it steps down
     a size, then the hint line goes, before the dialog is ever allowed to
     scroll under the reader's thumb. */
  function fitGiftCard() {
    if (!el.giftPreview || !el.giftModal) return;
    el.giftModal.classList.remove("is-tight", "is-tighter");
    if (el.giftModal.scrollHeight > el.giftModal.clientHeight + 1) {
      el.giftModal.classList.add("is-tight");
    }
    if (el.giftModal.scrollHeight > el.giftModal.clientHeight + 1) {
      el.giftModal.classList.add("is-tighter");
    }
  }

  /* Mint the chosen theme under the waiting pin. The serial is issued here, so
     a mint can never share a number with another card. */
  function mintCard(themeKey) {
    var pin = pendingPin();
    var theme = themeByKey(themeKey) || themeCards()[0];
    if (!pin || !theme) return null;
    state.nft.pending.shift();
    state.nft.serial = Math.max(0, Math.floor(Number(state.nft.serial) || 0)) + 1;
    var card = {
      id: theme.key + "-" + pin.key + "-" + state.nft.serial,
      theme: theme.key,
      tier: pin.key,
      serial: "#" + pin.code + "-" + pad3(state.nft.serial),
      issuedAt: todayKey(),
      owner: state.pi.username || null,
      mode: mode === "catholic" ? "catholic" : "mind",
      version: 1
    };
    state.nft.cards.push(card);
    save();
    renderGem();
    return card;
  }

  function chooseTheme(themeKey) {
    if (!themeByKey(themeKey)) return;
    gift.theme = themeKey;
    if (giftRandom()) gift.revealed = true;
    renderGift();
  }

  /* One deal from the eight themes. Every press is a fresh draw, so the same
     card can come twice — that is what a draw means — and the card is shown
     before it is kept, never minted on the press itself. */
  function drawGift() {
    var list = themeCards();
    if (!list.length) return false;
    var i = Math.floor(Math.random() * list.length);
    if (!(i >= 0 && i < list.length)) i = 0;
    gift.theme = list[i].key;
    gift.revealed = true;
    renderGift();
    buzz(10);
    chime("soft");
    toast(t("gift.drawn", { theme: L(list[i].name) }));
    return true;
  }

  function confirmGift() {
    if (giftRandom() && !gift.revealed) { drawGift(); return null; }
    var card = mintCard(gift.theme);
    if (!card) return null;
    closeGift();
    buzz(10);
    chime("finish");
    // The shelf is closed by default now, so the card just kept is opened for
    // the reader rather than minted into a drawer they cannot see.
    setFold("shelf", true);
    toast(t("gift.minted", { serial: card.serial }));
    return card;
  }

  /* ------------------------------------------------------ one card, opened */
  function findCard(id) {
    var found = null;
    ((state.nft && state.nft.cards) || []).forEach(function (c) { if (c.id === id) found = c; });
    return found;
  }

  /* Paint the open card again, keeping which face is showing: the flip is a
     property of the stage, not of the HTML, so it has to be read before the
     sheet is redrawn and put back after. */
  function paintCardView() {
    var card = findCard(cardview.id);
    if (!card || !el.cardviewSheet) return false;
    var stage = el.cardviewSheet.querySelector(".nft-stage");
    var flipped = !!stage && stage.getAttribute("data-flipped") === "true";
    if (el.cardviewTitle) {
      var theme = themeByKey(card.theme);
      el.cardviewTitle.textContent = (theme ? L(theme.name) + " " : "") +
        t(card.mode === "catholic" ? "card.faithTag" : "card.mindTag");
    }
    el.cardviewSheet.innerHTML = cardDetail(card);
    if (flipped) setFlip(el.cardviewSheet.querySelector(".nft-stage"), true);
    bindFlip(el.cardviewSheet);
    return true;
  }

  function openCardView(id) {
    if (!el.cardviewOverlay) return;
    if (!findCard(id)) return;
    cardview.open = true;
    cardview.id = id;
    el.cardviewOverlay.hidden = false;
    document.body.classList.add("gift-open");
    paintCardView();
    if (el.cardviewModal && el.cardviewModal.focus) {
      try { el.cardviewModal.focus({ preventScroll: true }); } catch (err) { el.cardviewModal.focus(); }
    }
  }

  function closeCardView() {
    if (!el.cardviewOverlay || !cardview.open) return;
    cardview.open = false;
    el.cardviewOverlay.hidden = true;
    document.body.classList.remove("gift-open");
    var back = cardview.returnFocus;
    cardview.returnFocus = null;
    if (back && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  /* -------------------------------------------------------------------- PI */
  var piAmount = 1;
  var AMOUNTS = [0.1, 1, 3.14];

  /* Pi amounts carry at most two decimals (1, 3.14, 0.1). One decimal would
     round 3.14 down, so the trailing zero is trimmed instead: 0.6, not 0.60. */
  function piText(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    v = Math.round(v * 100) / 100;
    return v % 1 === 0 ? String(v) : v.toFixed(2).replace(/0$/, "");
  }

  function solidarityBase() {
    return 12847 + (dayOfYear(new Date()) * 37) % 613;
  }

  function addSolidarity(n) {
    state.pi.mine = (state.pi.mine || 0) + n;
    save();
    renderPi();
  }

  // "live" = real Pi payments, "demoPay" = Pi Browser but no approval server
  // (static hosting), "demo" = no Pi session at all.
  function piUiState() {
    if (window.SS_PI.mode !== "pi") return "demo";
    return window.SS_PI.paymentMode === "demo" ? "demoPay" : "live";
  }

  function renderPi() {
    var piState = piUiState();
    var live = piState === "live";
    var connected = !!state.pi.connected;
    // The badge only ever states what is true: no wallet ("Pi 미연결"), a wallet
    // with the payment server answering ("Pi Browser · 실결제"), or a wallet in
    // Pi Browser whose server has not answered yet ("Pi Browser · 결제 확인 중").
    el.piModeBadge.textContent = !connected ? t("pi.demo")
      : (live ? t("pi.modeLive") : t("pi.modeNoServer"));
    el.piModeBadge.classList.toggle("live", live);

    el.piUserLine.hidden = !state.pi.connected;
    if (state.pi.connected) {
      el.piUserLine.innerHTML = t("pi.connectedAs") + ": <b>@" +
        escapeHtml(state.pi.username || t("pi.demoUser")) + "</b>";
    }
    el.piConnectBtn.hidden = !!state.pi.connected;
    el.piLogoutBtn.hidden = !state.pi.connected;
    // Signed in, the row's right column is empty: drop its 14px gap so the
    // handle's "연결 해제" reaches the card's own right edge, where the button
    // stands when signed out (2026-12-10).
    if (el.piRow) el.piRow.classList.toggle("is-connected", connected);
    // connectPi leaves "연결 중…" on the button; put the label back whenever the
    // layer is not connected (failed sign-in, or after disconnecting).
    if (!state.pi.connected) el.piConnectBtn.textContent = t("pi.connect");
    if (el.piHint) {
      // One line under the card, and it has to match the badge above it. A
      // wallet that can pay now says so; a wallet whose server is missing says
      // the server is missing; no wallet at all says where to connect one. No
      // state promises a pretend offering any more.
      var hintKey = !connected ? "pi.walletPrompt"
        : (live ? "pi.walletReady" : "pi.backendMissing");
      el.piHint.setAttribute("data-i18n", hintKey);
      el.piHint.textContent = t(hintKey);
    }
    syncPiChrome();

    // amounts
    el.piAmountChips.innerHTML = "";
    AMOUNTS.forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "amount-chip" + (a === piAmount ? " is-active" : "");
      b.setAttribute("data-amount", String(a));
      b.textContent = (a === 3.14 ? "3.14" : String(a)) + " π";
      el.piAmountChips.appendChild(b);
    });

    renderOfferings();
    renderA2u();
    renderPayments();
    // The chain's own half of the payment history, asked once a visit: a pioneer
    // who paid on the Testnet before this card existed still finds the coins
    // here, and can ask for them back.
    loadChainPayments();
    renderShare();

    var mine = state.pi.mine || 0;
    el.solidCount.textContent = (solidarityBase() + mine).toLocaleString(locale());
    el.solidMine.textContent = t("pi.solidMine", { n: mine });
  }

  /* ------------------------------------- 함께 만드는 선순환 (월 10% 나눔)
     The promise the Pi tab makes in the words above the wallet (2026-12-14):
     of what this app receives each month, 5% goes to the quiet music that
     carries it (므나) and 5% to whichever linked app was opened most from here.

     The month's order is counted in this browser alone — one key holding
     `{ month, counts }`, reset when the calendar turns — because the app has no
     server to ask. That is also why the card says so in its last line: the
     count is a local tally, and the month-end gift and its Pi transfer are what
     gets published. No number on this card is invented. */
  var SHARE_KEY = "soulsync_share_clicks";

  function shareMonthKey(d) {
    var now = d || new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1);
  }

  /* Every app the card lists, at zero, then whatever this month's record holds.
     A save from another month is simply not read: the month starts even. */
  function readShareClicks() {
    var counts = {};
    (D.shareApps || []).forEach(function (a) { counts[a.id] = 0; });
    try {
      var raw = window.localStorage.getItem(SHARE_KEY);
      var saved = raw ? JSON.parse(raw) : null;
      if (saved && saved.month === shareMonthKey() && saved.counts && typeof saved.counts === "object") {
        (D.shareApps || []).forEach(function (a) {
          counts[a.id] = Math.max(0, Math.floor(Number(saved.counts[a.id]) || 0));
        });
      }
    } catch (err) { /* private mode: the card still draws, at zero */ }
    return counts;
  }

  function bumpShareClick(id) {
    var counts = readShareClicks();
    if (!Object.prototype.hasOwnProperty.call(counts, id)) return counts;
    counts[id] += 1;
    try {
      window.localStorage.setItem(SHARE_KEY,
        JSON.stringify({ month: shareMonthKey(), counts: counts }));
    } catch (err) { /* private mode: the tap still opens the app */ }
    return counts;
  }

  /* The one app in front this month, or nobody: an even top is not a leader,
     and a month with no taps has none either. */
  function shareLeader(counts) {
    var best = null, top = 0, tie = false;
    (D.shareApps || []).forEach(function (a) {
      var n = counts[a.id] || 0;
      if (n > top) { top = n; best = a.id; tie = false; }
      else if (n === top && n > 0) tie = true;
    });
    return top > 0 && !tie ? best : null;
  }

  /* The grid is built once per paint, because every name is copy in the
     reader's language. Each cell is a real link: without JavaScript, or before
     it runs, the six addresses still go where they say they go. */
  function renderShare() {
    if (!el.shareApps) return;
    el.shareApps.innerHTML = "";
    (D.shareApps || []).forEach(function (a) {
      var name = L(a.name);
      var link = document.createElement("a");
      link.className = "share-app";
      link.href = a.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("data-share-app", a.id);
      link.setAttribute("aria-label", t("share.openAria", { name: name }));
      var head = document.createElement("span");
      head.className = "share-app-head";
      var label = document.createElement("span");
      label.className = "share-app-name";
      label.textContent = name;
      head.appendChild(label);
      var count = document.createElement("span");
      count.className = "share-app-count";
      link.appendChild(head);
      link.appendChild(count);
      el.shareApps.appendChild(link);
    });
    paintShare();
  }

  /* The counts and the leader's badge, painted in place: a tap must not take
     the link out from under the browser a moment before it opens it. */
  function paintShare() {
    if (!el.shareApps) return;
    var counts = readShareClicks();
    var leader = shareLeader(counts);
    var links = el.shareApps.querySelectorAll("[data-share-app]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var id = link.getAttribute("data-share-app");
      var isLeader = leader === id;
      link.classList.toggle("is-leader", isLeader);
      var count = link.querySelector(".share-app-count");
      if (count) count.textContent = t("share.count", { n: counts[id] || 0 });
      var head = link.querySelector(".share-app-head");
      var badge = link.querySelector(".share-app-badge");
      if (isLeader && head && !badge) {
        badge = document.createElement("span");
        badge.className = "share-app-badge";
        badge.textContent = t("share.top");
        head.appendChild(badge);
      } else if (!isLeader && badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
      } else if (isLeader && badge) {
        badge.textContent = t("share.top");
      }
    }
  }

  /* ------------------------------------------------- my own offerings
     The list behind 내 봉헌 내역 보기. It shows this device's own record and
     nothing else: state.pi.offerings holds one row per payment the server
     completed (offerPi writes it), so an empty line means no offering was
     ever made here, not that a server failed to answer. Folded away by
     default (2026-12-09) — the card is for making an offering, and the
     history is something the reader opens on purpose. The open/closed state
     survives a redraw (a language switch, a payment) but not the visit. */
  var recentOpen = false;

  // A record from today reads as a time; an older one as its date, because
  // "14:05" alone cannot say which day it was.
  function offeringWhen(at) {
    var d = new Date(at);
    if (!at || isNaN(d.getTime())) return "";
    if (dateKey(d) === todayKey()) return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    var md = (d.getMonth() + 1) + "." + d.getDate();
    return d.getFullYear() === new Date().getFullYear() ? md : d.getFullYear() + "." + md;
  }

  function renderOfferings() {
    var mind = mode === "mind";
    var list = state.pi.offerings || [];
    var count = list.length;

    el.piRecentToggle.setAttribute("aria-expanded", recentOpen ? "true" : "false");
    el.piRecentLabel.textContent = t(recentOpen
      ? (mind ? "pi.recentHideMind" : "pi.recentHide")
      : (mind ? "pi.recentToggleMind" : "pi.recentToggle"));
    el.piRecentCount.textContent = String(count);
    el.piRecentCount.hidden = count === 0;

    el.piRecentList.hidden = !recentOpen;
    el.piRecentSummary.hidden = !recentOpen || count === 0;
    el.piRecentList.innerHTML = "";

    if (!count) {
      el.piRecentSummary.textContent = "";
      var li = document.createElement("li");
      li.className = "recent-empty";
      li.textContent = t(mind ? "pi.noRecentMind" : "pi.noRecent");
      el.piRecentList.appendChild(li);
      return;
    }

    var total = 0;
    list.forEach(function (o) { total += Number(o.amount) || 0; });
    el.piRecentSummary.textContent = t(mind ? "pi.recentSummaryMind" : "pi.recentSummary",
      { count: count, total: piText(total) });

    var fallback = t(mind ? "pi.offerTitleMind" : "pi.offerTitle");
    list.forEach(function (o) {
      var item = document.createElement("li");
      item.innerHTML =
        "<span>" + escapeHtml(o.memo || fallback) + "</span>" +
        '<span class="amt">' + piText(o.amount) + " π</span>" +
        '<span class="when">' + escapeHtml(offeringWhen(o.at)) + "</span>";
      el.piRecentList.appendChild(item);
    });
  }

  /* ------------------------------------------- Test-Pi 송금 테스트 (A2U)
     The one coin that comes the other way (2026-12-10): the app wallet sends
     this pioneer 0.01 Test-Pi, a real transfer Pi's Outgoing checks look for.
     One tap, one a day — the server holds the one-a-day line, and this screen
     keeps today's receipt so the button does not ask twice. The label, the
     status line and the tone all come from state, so a language switch repaints
     the same truth in the new words. */

  /* --- which page is this, Mainnet or a Testnet place? ---------------------
     The Test-Pi card is a Testnet instrument: it moves real Test-Pi, and a
     Mainnet reviewer opening the Ecosystem Listing should see what Mainnet
     offers — 감사 봉헌 and Pi 지갑 연결 — not a coin coming back. So the card is
     drawn only where a Testnet or a developer's own machine stands:

       soulsync-sandy.vercel.app   the Testnet deployment
       .../soulsync/ under Pages   the same app beside its Mainnet copy
       localhost, 127.0.0.1, a file  a developer's own machine

     and it is concealed on Mainnet: soulsync-main.vercel.app (plus that
     project's own preview builds, which run the same contract) and the GitHub
     Pages root. An unrecognised host is treated as a dev place on purpose: a
     new preview URL should show the card rather than hide a working feature
     from the Testnet friends who use it. One rule, read by both the paint and
     the tap, so a hidden card cannot be claimed through the console either. */
  function mainnetPage() {
    var loc = window.location || {};
    var host = String(loc.hostname || "").toLowerCase();
    // "/" and "/index.html" are the same page at the Pages root.
    var path = String(loc.pathname || "/").replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
    if (/^soulsync-main(\.|-)/.test(host)) return true;
    if (host === "zaezal74-sketch.github.io" && path === "/") return true;
    return false;
  }
  var a2uPending = false;
  var a2uStatusKey = null;
  var a2uTone = "";
  // The server's own reason, kept beside the sentence so a live failure can be
  // read on the screen instead of guessed at from "지금은 받을 수 없어요".
  var a2uDetail = "";

  function rewardToday() {
    var r = state.pi.rewards;
    if (!r || typeof r !== "object" || r.date !== todayKey()) return null;
    return r;
  }

  function renderA2u() {
    if (!el.piA2uRow || !el.piA2uBtn) return;
    // Mainnet draws nothing for this card: [hidden] is display:none, so the
    // space it held closes up and the Pi tab reads as two cards there. The
    // labels below are still painted, so a Testnet page and a Mainnet page
    // share one render path and only the place decides what is seen.
    if (el.piA2uCard) el.piA2uCard.hidden = mainnetPage();
    var done = rewardToday();
    el.piA2uRow.classList.toggle("is-done", !!done && !a2uPending);
    el.piA2uBtn.disabled = a2uPending || !!done;
    var key = a2uPending ? "pi.a2uPending" : (done ? "pi.a2uDoneBtn" : "pi.a2uBtn");
    el.piA2uBtn.setAttribute("data-i18n", key);
    // The ready state spells out what the coin is; a finished day only has to
    // say what the button now is.
    var ariaKey = done && !a2uPending ? key : "pi.a2uAria";
    el.piA2uBtn.setAttribute("data-i18n-aria", ariaKey);
    el.piA2uBtn.setAttribute("aria-label", t(ariaKey));
    el.piA2uBtn.textContent = t(key);
    if (el.piA2uStatus) {
      el.piA2uStatus.hidden = !a2uStatusKey;
      el.piA2uStatus.textContent = a2uStatusKey
        ? t(a2uStatusKey) + (a2uDetail ? " (" + a2uDetail + ")" : "")
        : "";
      el.piA2uStatus.className = "a2u-status" + (a2uTone ? " is-" + a2uTone : "");
    }
    // One voice on the card's left (2026-12-10): while an outcome is written
    // there (received, sent, refused), the promise it answers steps aside, so the
    // card never says "받아요" over its own "받았어요" — and the row keeps the
    // wallet card's 114px while it does.
    if (el.piA2uNote) el.piA2uNote.hidden = !!a2uStatusKey;
  }

  /* A failure's short truth: the server's code, the transport's own word when
     no API answered (so a timeout reads as "network", not as a refusal), the
     HTTP status, and — when Pi itself refused the payment — Pi's status and
     reason, e.g. "A2U_PAYMENT_CREATE_FAILED 502 401 missing_scope". Every part
     is cut to a token, because a gateway's HTML error page or an English
     sentence must never fill the status line; the whole line stays under 60
     characters so it still reads on one phone row. */
  function a2uFailureDetail(res) {
    function token(v, max) {
      return String(v == null ? "" : v).replace(/[^A-Za-z0-9_.:-]/g, "").slice(0, max);
    }
    // Pi's reason may be a sentence ("User hasn't authorized ..."): its words
    // are kept, with runs of anything else turned into one space, so the line
    // stays readable without letting markup through.
    function phrase(v, max) {
      return String(v == null ? "" : v).replace(/[^A-Za-z0-9_.:'-]+/g, " ").trim().slice(0, max).trim();
    }
    var code = token(res && res.error, 40);
    // "network" is worth saying even beside a code: it means no answer came
    // back at all (a timeout, a lost connection).
    var kind = "";
    if (res && res.kind === "network") kind = "network";
    else if (!code && res && res.kind && res.kind !== "live") kind = String(res.kind);
    var status = res && Number(res.status) > 0 ? String(Number(res.status)) : "";
    // Pi's own answer, when the server passed it on. Its number is dropped when
    // it is the one already shown, so the line never says "502 502".
    var upstreamStatus = res && Number(res.upstreamStatus) > 0 ? String(Number(res.upstreamStatus)) : "";
    if (upstreamStatus === status) upstreamStatus = "";
    var upstreamError = phrase(res && res.upstreamError, 24);
    return [code, kind, status, upstreamStatus, upstreamError].filter(Boolean).join(" ").slice(0, 60);
  }

  function claimAttendanceReward() {
    if (a2uPending) return;
    // No Test-Pi moves on Mainnet, whether or not the card was found.
    if (mainnetPage()) return;
    // A wallet signs in on the way to receiving, exactly as it does on the way
    // to paying: one tap, one prompt, and the coins have somewhere to land.
    if (!state.pi.connected || window.SS_PI.mode !== "pi") {
      askForWallet();
      return;
    }
    if (rewardToday()) return;
    a2uPending = true;
    a2uStatusKey = null;
    a2uTone = "";
    a2uDetail = "";
    renderA2u();
    window.SS_PI.claimTestPi().then(function (res) {
      a2uPending = false;
      var code = (res && res.error) || "";
      if (/^(auth_|wallet_required)/.test(code)) {
        a2uStatusKey = null;
        a2uTone = "";
        a2uDetail = "";
        renderA2u();
        toast(code === "wallet_required" ? t("pi.walletPrompt") : t("pi.authFailed"));
        return;
      }
      if (res && res.paid) {
        state.pi.rewards = {
          date: todayKey(), amount: Number(res.amount) || 0.01,
          paymentId: res.paymentId || null, txid: res.txid || null,
          at: new Date().toISOString()
        };
        save();
        a2uTone = "ok";
        a2uStatusKey = res.duplicate ? "pi.a2uAlready" : "pi.a2uDone";
        a2uDetail = "";
        if (!res.duplicate) chime("finish");
        renderA2u();
        return;
      }
      if (res && res.sent) {
        // The transfer left the wallet; Pi has not confirmed it yet, so today's
        // cheer is taken (no second tap) but the words say "보냈어요", not
        // "받았어요".
        state.pi.rewards = {
          date: todayKey(), amount: Number(res.amount) || 0.01,
          paymentId: res.paymentId || null, txid: res.txid || null,
          at: new Date().toISOString(), sent: true
        };
        save();
        a2uTone = "";
        a2uStatusKey = "pi.a2uSent";
        a2uDetail = "";
        renderA2u();
        return;
      }
      a2uTone = "error";
      a2uStatusKey = "pi.a2uFailed";
      // Whatever the server (or the silence) said goes up with the sentence.
      a2uDetail = a2uFailureDetail(res);
      renderA2u();
    }, function (err) {
      a2uPending = false;
      a2uTone = "error";
      a2uStatusKey = "pi.a2uFailed";
      a2uDetail = a2uFailureDetail({ error: (err && err.code) || "claim_failed", kind: "error" });
      renderA2u();
    });
  }

  /* ------------------------------------------- 내 결제 내역 · 환불 (2026-12-16)
     The Test-Pi a reader paid can come back. This card lists the offerings this
     browser made — 항목 · 금액 · 날짜 — and each row can ask for the coins to be
     returned: the app wallet sends the whole amount back as one A2U transfer
     (api/pi/refund.js). That is why the card is a Testnet instrument like the
     one above it, and why it is drawn nowhere else.

     Two things a refund must never do: speak for a payment that is not this
     pioneer's, or show a refund that did not happen. A row says 환불 완료 only
     when the server answers refunded: true — the A2U flow's last step — and
     until then it says 환불 중… and cannot be asked twice. The reason chips are
     the deliberate part: 신청하기 stays off until a reason is chosen, so a tap
     on the wrong row does not send coins on its own. */

  var REFUND_REASONS = [
    { code: "wrong_tap", key: "pi.refundReasonWrong" },
    { code: "double_charge", key: "pi.refundReasonDouble" },
    { code: "test_check", key: "pi.refundReasonTest" },
    { code: "other", key: "pi.refundReasonOther" }
  ];

  // A half-answered question is not a record, so these live in the visit only:
  // which row's chips are open, which chip is chosen, which row waits on the
  // wallet right now, and what the card last heard back.
  var refundOpen = null;
  var refundChoice = null;
  var refundPending = null;
  var refundTone = "";
  var refundStatusKey = null;
  var refundDetail = "";

  /* The list rests folded (2026-12-17): a reader who came in from BoPi Avenue met
     twenty of her own payments standing open on the tab, so the card now opens
     the way the three cards of 루틴 do — closed is the resting state, and one tap
     on the head unfolds the rows. The flag lives here rather than on the DOM so a
     repaint a moment later (a refund step, a language change, a tab return) keeps
     whatever the reader opened; nothing is remembered past a reload, because a
     card that reopens on its own is a card the reader has to tidy before reading. */
  var refundListOpen = false;

  function applyRefundFold() {
    var open = !!refundListOpen;
    if (el.piRefundToggle) el.piRefundToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (el.piRefundBody) el.piRefundBody.hidden = !open;
  }

  /* The offerings this browser never recorded (2026-12-16): a pioneer who paid
     on the Testnet before this card existed — or on another phone — still owns
     those coins, so the server reads them back from the app wallet's own chain
     history and this list joins them to the local record by paymentId. Each
     row also carries the refund state the chain knows, so a payment given back
     from elsewhere reads 환불 완료 here too. */
  var chain = { state: "idle", at: 0, rows: [] };
  // One scan a minute is plenty: entering the tab again must not queue another
  // read of the chain for the same answer.
  var CHAIN_RETRY_MS = 60000;

  // The id a refund is asked about: the field the payment writes first, then
  // the one an older save kept (`id`). Both name Pi's own payment.
  function paymentIdOf(o) {
    return String((o && (o.paymentId || o.id)) || "");
  }

  function shortHash(txid) {
    var text = String(txid || "");
    return text.length > 12 ? text.slice(0, 6) + "…" + text.slice(-4) : text;
  }

  /* A payment's date, written as a column reads: 12.09, not 12.9, so three rows
     line their days up; today's row says the time instead, because "12.16" on
     a row paid this morning says less than 09:12 does. */
  function paymentWhen(at) {
    var d = new Date(at);
    if (!at || isNaN(d.getTime())) return "";
    if (dateKey(d) === todayKey()) return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    var md = pad2(d.getMonth() + 1) + "." + pad2(d.getDate());
    return d.getFullYear() === new Date().getFullYear() ? md : d.getFullYear() + "." + md;
  }

  /* A refund is a receipt with a date, or nothing at all. */
  function refundOf(o) {
    var r = o && o.refund;
    return r && typeof r === "object" && typeof r.at === "string" ? r : null;
  }

  /* The item a row names: the note the pioneer typed, without the app's own
     memo prefix ("SoulSync gratitude offering · 오늘 감사한 일" → "오늘 감사한 일").
     A local row already holds only the note, so its prefix is never there. */
  function paymentItem(o) {
    var memo = String((o && o.memo) || "");
    var prefix = (window.SS_PI && window.SS_PI.config && window.SS_PI.config.memoPrefix) || "";
    if (prefix && memo.indexOf(prefix) === 0) {
      memo = memo.slice(prefix.length).replace(/^\s*·\s*/, "");
    }
    return memo.trim();
  }

  /* A payment found on the chain wears the same shape as a local one, so one
     renderer draws both and a refund can be asked of either. */
  function chainRow(p) {
    return {
      id: String(p.paymentId || ""),
      paymentId: String(p.paymentId || ""),
      amount: Number(p.amount) || 0,
      memo: String(p.memo || ""),
      at: String(p.at || ""),
      txid: p.txid ? String(p.txid) : null,
      mode: "pi",
      chain: true,
      refund: p.refunded
        ? {
          at: String(p.refundAt || p.at || ""),
          txid: p.refundTxid ? String(p.refundTxid) : "",
          refundPaymentId: p.refundPaymentId || null,
          chain: true
        }
        : null
    };
  }

  /* The card's rows: this browser's own record first, then whatever the chain
     adds. A payment both know keeps the local receipt and takes the chain's
     when the local save has none. */
  function paymentRows() {
    var rows = (state.pi.offerings || []).slice();
    var known = {};
    rows.forEach(function (o) { known[paymentIdOf(o)] = o; });
    chain.rows.forEach(function (row) {
      var id = paymentIdOf(row);
      if (!id) return;
      if (known[id]) {
        var local = known[id];
        if (!refundOf(local) && refundOf(row)) local.refund = row.refund;
        return;
      }
      known[id] = row;
      rows.push(row);
    });
    rows.sort(function (a, b) {
      return String((b && b.at) || "").localeCompare(String((a && a.at) || ""));
    });
    return rows;
  }

  function findPayment(id) {
    var rows = paymentRows();
    for (var i = 0; i < rows.length; i++) {
      if (paymentIdOf(rows[i]) === id) return rows[i];
    }
    return null;
  }

  /* Read the pioneer's own history back from the chain, once per visit and at
     most once a minute. A page with no wallet, or a Mainnet page, asks nothing:
     this card is a Testnet instrument, and the server says the same.
     Only a wallet signed in on *this* page load is asked, because the call needs
     a session and a sign-in prompt nobody expected is not this card's to spend.
     The card's own "지난 결제 불러오기" is the deliberate way in when the page
     remembers a handle but holds no session. */
  function loadChainPayments(force) {
    if (mainnetPage()) return;
    if (window.SS_PI.mode !== "pi" || !state.pi.connected) return;
    if (!force && !window.SS_PI.hasSession()) return;
    if (chain.state === "loading") return;
    if (!force && chain.state !== "idle" && Date.now() - chain.at < CHAIN_RETRY_MS) return;
    chain.state = "loading";
    chain.at = Date.now();
    renderPayments();
    window.SS_PI.myPayments().then(function (res) {
      if (res && res.ok) {
        chain.rows = (res.payments || []).map(chainRow);
        chain.state = "ready";
      } else {
        // The local record is still true; the card says nothing it cannot back.
        chain.state = "failed";
      }
      renderPayments();
    }, function () {
      chain.state = "failed";
      renderPayments();
    });
  }

  /* The four reasons, in chips. Kept out of renderPayments so the reason a
     reader chose survives the repaint that choosing it causes. */
  function refundAsk(id) {
    var box = document.createElement("div");
    box.className = "refund-ask";
    var title = document.createElement("p");
    title.className = "refund-ask-title";
    title.textContent = t("pi.refundReasonTitle");
    box.appendChild(title);

    var chips = document.createElement("div");
    chips.className = "refund-chips";
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", t("pi.refundReasonTitle"));
    REFUND_REASONS.forEach(function (r) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "refund-chip" + (refundChoice === r.code ? " is-active" : "");
      chip.setAttribute("data-reason", r.code);
      chip.setAttribute("aria-pressed", refundChoice === r.code ? "true" : "false");
      chip.textContent = t(r.key);
      chips.appendChild(chip);
    });
    box.appendChild(chips);

    var actions = document.createElement("div");
    actions.className = "refund-ask-actions";
    var submit = document.createElement("button");
    submit.type = "button";
    submit.className = "btn btn-gold btn-sm refund-submit";
    submit.setAttribute("data-submit", id);
    submit.disabled = !refundChoice;
    submit.textContent = t("pi.refundSubmit");
    actions.appendChild(submit);
    var close = document.createElement("button");
    close.type = "button";
    close.className = "text-link subtle refund-close";
    close.setAttribute("data-close", id);
    close.textContent = t("pi.refundClose");
    actions.appendChild(close);
    box.appendChild(actions);
    return box;
  }

  function renderPayments() {
    if (!el.piRefundCard || !el.piRefundList) return;
    // One door, read twice: drawn only where a Testnet stands, and a Mainnet
    // page keeps the question it was holding quiet. Concealed means gone: not
    // one row is built, so there is no button to reach from the console either.
    el.piRefundCard.hidden = mainnetPage();
    if (el.piRefundCard.hidden) {
      refundOpen = null;
      el.piRefundList.innerHTML = "";
      if (el.piRefundCount) el.piRefundCount.hidden = true;
      if (el.piRefundEmpty) el.piRefundEmpty.hidden = true;
      if (el.piRefundStatus) el.piRefundStatus.hidden = true;
      if (el.piRefundLoad) el.piRefundLoad.hidden = true;
      if (el.piRefundBody) el.piRefundBody.hidden = true;
      return;
    }

    // The fold is the reader's, not the paint's: every repaint below leaves it
    // exactly where they left it.
    applyRefundFold();

    var list = paymentRows();
    if (el.piRefundCount) {
      el.piRefundCount.textContent = String(list.length);
      el.piRefundCount.hidden = list.length === 0;
    }
    // While the chain is being read, an empty card is not yet an empty history.
    var scanning = chain.state === "loading";
    if (el.piRefundEmpty) el.piRefundEmpty.hidden = list.length > 0 || scanning;
    // A page that knows its handle but holds no session this visit cannot read
    // the chain on its own; one tap says yes to that sign-in.
    if (el.piRefundLoad) {
      el.piRefundLoad.hidden = mainnetPage() || window.SS_PI.mode !== "pi" || !state.pi.connected ||
        window.SS_PI.hasSession() || scanning || chain.state === "ready";
    }
    el.piRefundList.innerHTML = "";

    if (el.piRefundStatus) {
      // The refund's own answer wins; otherwise the card says it is still
      // looking, so a slow scan never reads as "nothing there".
      var statusKey = refundStatusKey || (scanning ? "pi.historyScan" : null);
      var tone = refundStatusKey ? refundTone : "";
      el.piRefundStatus.hidden = !statusKey;
      el.piRefundStatus.textContent = statusKey
        ? t(statusKey) + (statusKey === refundStatusKey && refundDetail ? " (" + refundDetail + ")" : "")
        : "";
      el.piRefundStatus.className = "refund-status" + (tone ? " is-" + tone : "");
    }

    var fallback = t(mode === "mind" ? "pi.offerTitleMind" : "pi.offerTitle");
    list.forEach(function (o) {
      var id = paymentIdOf(o);
      var done = refundOf(o);
      var busy = !!id && refundPending === id;
      var row = document.createElement("li");
      row.className = "refund-row" + (done ? " is-done" : "") + (busy ? " is-pending" : "");
      row.setAttribute("data-payment", id);
      var line = document.createElement("div");
      line.className = "refund-line";

      // 항목 · 금액 · 날짜, on the card's left where the eye starts.
      var main = document.createElement("div");
      main.className = "refund-main";
      var item = document.createElement("span");
      item.className = "refund-item";
      item.textContent = paymentItem(o) || fallback;
      var meta = document.createElement("span");
      meta.className = "refund-meta";
      meta.textContent = piText(o.amount) + " π · " + paymentWhen(o.at);
      main.appendChild(item);
      main.appendChild(meta);
      line.appendChild(main);

      // The act, on the right edge: 환불 신청, 회불 중…, or 환불 완료 with the
      // transfer's short hash under it.
      var act = document.createElement("div");
      act.className = "refund-act";
      if (done) {
        var badge = document.createElement("span");
        badge.className = "refund-badge";
        badge.textContent = t("pi.refundDone");
        act.appendChild(badge);
        if (done.txid) {
          var tx = document.createElement("span");
          tx.className = "refund-tx";
          tx.textContent = shortHash(done.txid);
          tx.setAttribute("title", t("pi.refundTxid", { txid: done.txid }));
          act.appendChild(tx);
        }
      } else if (busy) {
        var waiting = document.createElement("span");
        waiting.className = "refund-badge is-waiting";
        waiting.textContent = t("pi.refundPending");
        act.appendChild(waiting);
      } else {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "refund-apply";
        btn.setAttribute("data-refund", id);
        btn.setAttribute("aria-label", t("pi.refundBtnAria", { amount: piText(o.amount) }));
        btn.setAttribute("aria-expanded", refundOpen === id ? "true" : "false");
        btn.textContent = t("pi.refundBtn");
        act.appendChild(btn);
      }
      line.appendChild(act);
      row.appendChild(line);

      // The reason chips take the row's whole width under it, so the answer
      // sits with the payment it is about.
      if (!done && !busy && refundOpen === id) row.appendChild(refundAsk(id));
      el.piRefundList.appendChild(row);
    });
  }

  function askRefundFor(id) {
    // No Test-Pi is returned on Mainnet, whether or not the row was found.
    if (mainnetPage()) return;
    if (refundPending) return;
    refundOpen = refundOpen === id ? null : id;
    refundChoice = null;
    refundTone = "";
    refundStatusKey = null;
    refundDetail = "";
    renderPayments();
  }

  function closeRefundAsk() {
    refundOpen = null;
    refundChoice = null;
    renderPayments();
  }

  function chooseRefundReason(code) {
    refundChoice = code;
    renderPayments();
  }

  function submitRefund(id) {
    // The same rule as the paint: a Mainnet page sends nothing back.
    if (mainnetPage() || refundPending || !id) return;
    // No reason chosen, no request: the chips are the deliberate part.
    if (!refundChoice) return;
    var payment = findPayment(id);
    if (!payment || refundOf(payment)) return;
    // A wallet signs in on the way to a refund, exactly as it does on the way
    // to paying: one tap, one prompt, and the coins have somewhere to land.
    if (!state.pi.connected || window.SS_PI.mode !== "pi") {
      askForWallet();
      return;
    }
    var reason = refundChoice;
    refundPending = id;
    refundTone = "";
    refundStatusKey = null;
    refundDetail = "";
    renderPayments();
    window.SS_PI.refund({ paymentId: id, reason: reason }).then(function (res) {
      refundPending = null;
      var code = (res && res.error) || "";
      if (/^(auth_|wallet_required)/.test(code)) {
        renderPayments();
        toast(code === "wallet_required" ? t("pi.walletPrompt") : t("pi.authFailed"));
        return;
      }
      if (res && res.refunded) {
        // The receipt the server sent, kept on the payment it belongs to: the
        // row wears 환불 완료 and cannot ask again, this visit or the next.
        payment.refund = {
          at: new Date().toISOString(),
          refundPaymentId: res.refundPaymentId || null,
          txid: res.txid || null,
          reason: reason,
          duplicate: !!res.duplicate
        };
        save();
        refundOpen = null;
        refundChoice = null;
        refundTone = "ok";
        refundStatusKey = "pi.refundOk";
        refundDetail = "";
        if (!res.duplicate) chime("finish");
        toast(t("pi.refundOk"));
        renderPayments();
        return;
      }
      refundTone = "error";
      refundStatusKey = "pi.refundFailed";
      // Whatever the server (or the silence) said goes up with the sentence.
      refundDetail = a2uFailureDetail(res);
      renderPayments();
    }, function (err) {
      refundPending = null;
      refundTone = "error";
      refundStatusKey = "pi.refundFailed";
      refundDetail = a2uFailureDetail({ error: (err && err.code) || "refund_failed", kind: "error" });
      renderPayments();
    });
  }

  function connectPi() {
    piLoginPending(true);
    window.SS_PI.authenticate().then(function (user) {
      state.pi.connected = true;
      state.pi.username = user.username;
      state.pi.uid = user.uid || null;
      save();
      piLoginPending(false);
      renderPi();
      // The card has asked its question and has an answer: it goes away, and the
      // header pill stays behind wearing the handle.
      closePiLogin();
      toast("✓ " + t("pi.connectedAs") + ": @" + user.username);
    }).catch(function (err) {
      // No invented pioneer: outside Pi Browser there is no wallet to sign in
      // to, so the card says where to find one instead of connecting a stand-in.
      var code = err && (err.code || String(err.message || ""));
      piLoginPending(false);
      renderPi();
      toast(code === "wallet_required" ? t("pi.walletPrompt") : t("pi.authFailed"));
    });
  }

  /* Both places that can ask for a sign-in (the routine card and the white
     card's button) speak the same pending state, so the two never disagree
     while an answer is on its way. */
  function piLoginPending(on) {
    if (el.piLoginBtn) {
      el.piLoginBtn.disabled = !!on;
      el.piLoginBtn.textContent = t(on ? "pi.loginPending" : "pi.loginBtn");
    }
    if (el.piConnectBtn) {
      el.piConnectBtn.disabled = !!on;
      if (on) el.piConnectBtn.textContent = t("pi.connecting");
      else if (!state.pi.connected) el.piConnectBtn.textContent = t("pi.connect");
    }
  }

  /* The header pill answers "is this phone signed in?" — "Pi 로그인" before,
     "@username" after. Since 루틴 and Pi parted (2026-12-10) the handle belongs
     to the Pi tab: the label there stays the same word in both states
     (2026-12-05: 혀니 님 asked for the handle to leave the bottom bar), while the
     screen reader label still carries it, so the sign-in is not lost. */
  function syncPiChrome() {
    var on = !!(state.pi && state.pi.connected);
    var handle = "@" + (state.pi.username || t("pi.demoUser"));
    if (el.piAuthBtn) {
      el.piAuthBtn.classList.toggle("is-connected", on);
      el.piAuthBtn.setAttribute("aria-label", on
        ? t("pi.headerAccountAria", { user: handle })
        : t("pi.headerLoginAria"));
      el.piAuthBtn.setAttribute("title", on ? handle : t("pi.headerLoginAria"));
    }
    if (el.piAuthLabel) el.piAuthLabel.textContent = on ? handle : t("pi.headerLogin");
    if (el.tabRoutine && el.tabRoutineLabel) {
      el.tabRoutineLabel.textContent = t("nav.routine");
      el.tabRoutine.setAttribute("aria-label", t("nav.routine"));
    }
    if (el.tabPi && el.tabPiLabel) {
      el.tabPiLabel.textContent = t("nav.pi");
      el.tabPi.setAttribute("aria-label",
        on ? t("nav.pi") + " · " + handle : t("nav.pi"));
    }
  }

  function openPiLogin() {
    if (!el.piLoginOverlay || piLogin.open) return;
    piLogin.open = true;
    piLogin.returnFocus = document.activeElement;
    // The demo line only speaks where a Pi session cannot be real: inside Pi
    // Browser the same card signs in for good.
    if (el.piLoginDemoNote) el.piLoginDemoNote.hidden = window.SS_PI.mode === "pi";
    piLoginPending(false);
    el.piLoginOverlay.hidden = false;
    document.body.classList.add("login-open");
    if (el.piLoginCard && el.piLoginCard.focus) {
      try { el.piLoginCard.focus({ preventScroll: true }); } catch (err) { el.piLoginCard.focus(); }
    }
  }

  function closePiLogin() {
    if (!el.piLoginOverlay || !piLogin.open) return;
    piLogin.open = false;
    el.piLoginOverlay.hidden = true;
    document.body.classList.remove("login-open");
    piLoginPending(false);
    var back = piLogin.returnFocus;
    piLogin.returnFocus = null;
    if (back && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function disconnectPi() {
    state.pi.connected = false;
    state.pi.username = null;
    state.pi.uid = null;
    window.SS_PI.reset();
    save();
    renderPi();
  }

  /* No wallet, no payment. The one answer a plain browser (or a Pi Browser that
     is not signed in) gets when it asks to offer: where to connect a wallet —
     inside Pi Browser the sign-in card opens in the same tap. */
  function askForWallet() {
    el.piStatus.className = "pi-status is-error";
    el.piStatus.textContent = t("pi.walletPrompt");
    toast(t("pi.walletPrompt"));
    if (window.SS_PI.mode === "pi" && !piLogin.open) openPiLogin();
    renderPi();
  }

  function offerPi() {
    if (!state.pi.connected || window.SS_PI.mode !== "pi") {
      askForWallet();
      return;
    }
    var memo = el.piMemo.value.trim();
    el.piOfferBtn.disabled = true;
    el.piStatus.className = "pi-status";
    el.piStatus.textContent = t("pi.processing");
    window.SS_PI.pay({ amount: piAmount, memo: memo }).then(function (res) {
      // Only a payment the server has completed gets here; there is no local
      // pretend receipt to write down.
      state.pi.offerings.unshift({
        amount: res.amount,
        memo: res.memo,
        at: new Date().toISOString(),
        mode: res.mode,
        // The completed payment's own id, under both names: `paymentId` is what
        // a refund is asked about (api/pi/refund.js), `id` is what this list and
        // every save before 2026-12-16 already carried.
        id: res.identifier,
        paymentId: res.identifier,
        txid: res.txid || null
      });
      if (state.pi.offerings.length > 20) state.pi.offerings.length = 20;
      save();
      el.piOfferBtn.disabled = false;
      el.piMemo.value = "";
      el.piStatus.className = "pi-status is-ok";
      el.piStatus.textContent = t(mode === "mind" ? "pi.successMind" : "pi.success");
      chime("finish");
      renderPi();
    }).catch(function (err) {
      el.piOfferBtn.disabled = false;
      var code = err && (err.code || String(err.message || ""));
      if (code.indexOf("wallet_required") === 0) {
        askForWallet();
        return;
      }
      var cancelled = code.indexOf("cancelled") === 0;
      var authCancelled = code.indexOf("auth_cancelled") === 0;
      var authFailed = code.indexOf("auth_") === 0;
      var serverDown = code.indexOf("backend_unavailable") === 0 || code.indexOf("backend_missing") === 0;
      el.piStatus.className = "pi-status is-error";
      el.piStatus.textContent = (cancelled || authCancelled) ? t("pi.cancelled")
        : authFailed ? t("pi.authFailed")
          : (serverDown ? t("pi.backendMissing") : t("pi.failed"));
      renderPi();
    });
  }

  /* A Pi wallet exists only inside Pi Browser. A save that says otherwise — a
     session carried over from a plain browser, or the demo pioneer of an older
     build — is not a wallet, and leaving it on the card would promise a payment
     that cannot happen. It is cleared once the environment has settled. */
  function dropImpossibleWallet() {
    if (!window.SS_PI || (state.pi.connected && window.SS_PI.mode === "pi")) return;
    if (!state.pi.connected) return;
    state.pi.connected = false;
    state.pi.username = null;
    save();
  }

  function resetData() {
    if (!window.confirm(t(mode === "mind" ? "pi.resetConfirmMind" : "pi.resetConfirm"))) return;
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaultState();
    state.lang = lang;
    rosary = window.SS_ROSARY.create(state.rosary.mystery);
    piAmount = 1;
    save();
    applyMode(state.mode);
    toast(t("pi.reset"));
  }

  /* ------------------------------------------------------------------ tabs */
  var activeTab = "home";
  function switchTab(name) {
    if (!name) return;
    if (activeTab === "rosary" && name !== "rosary") {
      // Leaving the prayer keeps the place: the sound stops, and ▶ picks the
      // session up again at the same bead and the same word.
      if (auto.on) pauseAuto();
      else {
        pauseSpeech();
        rosaryLive = false;
        ambientManual = false;
        syncAmbient();
      }
    }
    // A meditation paused on the way out keeps its place the same way — and
    // takes its pad with it.
    if (activeTab === "meditation" && name !== "meditation") pauseMeditation();
    activeTab = name;
    // The mode bar belongs to the first screen: hiding it elsewhere gives the
    // rosary and meditation screens back the height v1 was tuned to.
    document.body.setAttribute("data-tab", name);
    var views = document.querySelectorAll(".view");
    for (var i = 0; i < views.length; i++) {
      views[i].classList.toggle("is-active", views[i].getAttribute("data-view") === name);
    }
    var tabs = el.tabbar.querySelectorAll(".tab");
    for (var j = 0; j < tabs.length; j++) {
      var on = tabs[j].getAttribute("data-tab") === name;
      tabs[j].classList.toggle("is-active", on);
      if (on) tabs[j].setAttribute("aria-current", "page");
      else tabs[j].removeAttribute("aria-current");
      if (on) flash(tabs[j], "is-just-set", 420);
    }
    el.appMain.classList.toggle("is-coach", name === "coach");
    // A keyboard still up from another screen's box has nothing to do here.
    syncKeyboardInset();
    el.appMain.scrollTop = 0;
    el.coachThread.scrollTop = 0;
    if (name === "routine") {
      el.bestValue.textContent = state.best;
      renderRoutine();
    }
    // The Pi room is painted on arrival like every other: the badge, the
    // handle, the reward's one-a-day state and the wallet's one line.
    if (name === "pi") renderPi();
    if (name === "rosary") renderRosary();
    if (name === "meditation") renderMeditation();
    if (name === "coach") scrollThread();
    if (name === "music") renderMusic();
    // A new screen may be a room the piano may or may not enter: leaving the
    // prayer frees it, entering the rosary gives it back to the prayer.
    syncBgm();
    // And the home plate's credit was measured while it was off screen: back
    // home, it is laid out again and flows again if the song is playing.
    syncBgmMarquee();
  }

  /* ------------------------------------------------------------------ mode */
  // The second tab, the hero plate, the copy and the three daily things all
  // follow the mode. Switching never throws work away: a paused rosary keeps
  // its bead, a paused meditation keeps its minute.
  var MODE_TAB = { mind: "meditation", catholic: "rosary" };

  function renderModeBar() {
    if (!el.modeBar) return;
    var btns = el.modeBar.querySelectorAll("[data-mode]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-mode") === mode;
      btns[i].classList.toggle("is-active", on);
      btns[i].setAttribute("aria-selected", on ? "true" : "false");
      btns[i].tabIndex = on ? 0 : -1;
      if (on) flash(btns[i], "is-just-set", 460);
    }
  }

  function applyMode(next, opts) {
    var want = next === "catholic" ? "catholic" : "mind";
    var changed = want !== mode;
    mode = want;
    state.mode = mode;
    save();

    document.body.setAttribute("data-mode", mode);
    renderModeBar();

    var tabs = el.tabbar ? el.tabbar.querySelectorAll(".tab") : [];
    if (tabs[1]) tabs[1].setAttribute("data-tab", MODE_TAB[mode]);

    var onRosary = activeTab === "rosary";
    var onMeditation = activeTab === "meditation";
    var leaving = (mode === "mind" && onRosary) || (mode === "catholic" && onMeditation);
    if (mode === "mind" && onRosary) {
      if (auto.on) pauseAuto();
      stopSpeech();
      rosaryLive = false;
      ambientManual = false;
      syncAmbient();
    }
    if (mode === "catholic" && onMeditation) pauseMeditation();

    applyI18n();
    renderAll();
    renderWelcome();
    if (leaving) switchTab("home");
    syncAmbient(); // a mode change is also a change of room
    syncMindPad();

    if (opts && opts.toast && changed) {
      toast((mode === "mind" ? "🌿 " : "✝ ") +
        t(mode === "mind" ? "mode.switchedMind" : "mode.switchedCatholic"));
    }
    return changed;
  }

  /* --------------------------------------------------------------- welcome */
  // A first visit opens on a choice rather than on a default: the same two
  // modes the bar offers, as two cards over the softly dimmed home, with a
  // ten-second guide under them. Two flags remember the answer —
  // `soulsync_mode_chosen` what was picked, `soulsync_welcome_seen` that the
  // dialog was answered (a × without choosing counts) — so it never returns on
  // its own. The header's ? opens the same panel at any time; on that path the
  // card of the mode in use carries a ring, and × closes without changing it.
  var WELCOME_SEEN_KEY = "soulsync_welcome_seen";
  var MODE_CHOSEN_KEY = "soulsync_mode_chosen";
  var welcome = { open: false, mark: false };

  function readFlag(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }
  function writeFlag(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* private mode */ }
  }
  // Remembering the choice is what lets the welcome rest (2026-12-22, the
  // reader's note plus midpoint feedback): an answer from the two cards is both
  // flags; "seen" without a mode chosen (a dismissal) still wants the choice,
  // so the next start opens with the guide before the day's bead.
  function modeChosen() {
    var v = readFlag(MODE_CHOSEN_KEY);
    return v === "mind" || v === "catholic";
  }
  function welcomeWanted() { return readFlag(WELCOME_SEEN_KEY) !== "1" || !modeChosen(); }

  function renderWelcome() {
    if (!el.welcomeCards) return;
    var cards = el.welcomeCards.querySelectorAll("[data-welcome-mode]");
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute("data-welcome-mode") === mode;
      // The ring belongs to a revisit: on a first visit neither card may look
      // as if it had already been chosen for the visitor.
      cards[i].classList.toggle("is-current", on && welcome.mark);
      if (on) cards[i].setAttribute("aria-current", "true");
      else cards[i].removeAttribute("aria-current");
    }
  }

  // The sheet can only be as wide as what the glass actually shows. On a
  // phone whose browser is zoomed, text-scaled or laid out wider than its
  // screen (the 2026-12-22 screenshot: the right column of the cards and
  // +10 SP were cut at the edge), the overlay still spans the layout box
  // while the reader sees a narrower strip. The visible width goes into
  // --welcome-vvw and the stylesheet caps the panel to it minus its gutters.
  function syncWelcomeViewport() {
    if (!el.welcomeOverlay) return;
    var vv = window.visualViewport;
    var visible = vv && vv.width ? Math.round(vv.width) : 0;
    var layout = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 0;
    if (visible && layout && visible < layout - 1) {
      var off = vv && typeof vv.offsetLeft === "number" ? Math.round(vv.offsetLeft) : 0;
      el.welcomeOverlay.style.setProperty("--welcome-vvw", visible + "px");
      el.welcomeOverlay.style.setProperty("--welcome-vvx", off + "px");
      el.welcomeOverlay.classList.add("welcome-cap");
    } else {
      try {
        el.welcomeOverlay.style.removeProperty("--welcome-vvw");
        el.welcomeOverlay.style.removeProperty("--welcome-vvx");
      } catch (err) { /* ignore */ }
      el.welcomeOverlay.classList.remove("welcome-cap");
    }
  }

  function openWelcome(opts) {
    if (!el.welcomeOverlay) return;
    welcome.open = true;
    welcome.mark = !!(opts && opts.mark);
    el.welcomeOverlay.hidden = false;
    document.body.classList.add("welcome-open");
    syncWelcomeViewport();
    renderWelcome();
    // Focus the panel itself, not a card: a card that takes focus also takes
    // the violet focus ring, and on a first visit that reads as "already
    // chosen" when nothing has been.
    if (el.welcomePanel && el.welcomePanel.focus) {
      try { el.welcomePanel.focus({ preventScroll: true }); } catch (err) { el.welcomePanel.focus(); }
    }
  }

  function closeWelcome() {
    if (!el.welcomeOverlay) return;
    welcome.open = false;
    welcome.mark = false;
    el.welcomeOverlay.hidden = true;
    document.body.classList.remove("welcome-open");
    writeFlag(WELCOME_SEEN_KEY, "1");
    if (el.guideBtn && el.guideBtn.focus) {
      try { el.guideBtn.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
    // A first visit's welcome has just ended: the day's bead may be waiting
    // behind it, and now nothing is stacked on anything.
    showAttendanceIfDue();
  }

  function chooseWelcomeMode(next) {
    var want = next === "catholic" ? "catholic" : "mind";
    writeFlag(MODE_CHOSEN_KEY, want);
    writeFlag(WELCOME_SEEN_KEY, "1");
    welcome.open = false;
    welcome.mark = false;
    if (el.welcomeOverlay) el.welcomeOverlay.hidden = true;
    document.body.classList.remove("welcome-open");
    var changed = applyMode(want, { toast: true });
    // Picking the mode the app already opened in has nothing to announce to
    // applyMode, but the tap should still get its answer.
    if (!changed) toast(t(want === "mind" ? "mode.switchedMind" : "mode.switchedCatholic"));
    switchTab("home");
    showAttendanceIfDue();
    return want;
  }

  /* ------------------------------------------------------------------ init */
  function setLangMenu(open) {
    langMenuOpen = !!open;
    if (!el.langDropdown || !el.langToggle) return;
    if (langMenuOpen) {
      el.langDropdown.hidden = false;
      el.langToggle.setAttribute("aria-expanded", "true");
      // A keyboard opens where the reader already is: the checked row.
      var current = el.langDropdown.querySelector('[data-lang="' + lang + '"]');
      if (current && typeof current.focus === "function") current.focus();
    } else {
      el.langDropdown.hidden = true;
      el.langToggle.setAttribute("aria-expanded", "false");
    }
  }

  function moveLangFocus(step) {
    if (!el.langDropdown) return;
    var items = Array.prototype.slice.call(el.langDropdown.querySelectorAll("[data-lang]"));
    if (!items.length) return;
    var at = items.indexOf(document.activeElement);
    var next = (at + step + items.length) % items.length;
    if (typeof items[next].focus === "function") items[next].focus();
  }

  function setLanguage(next) {
    lang = D.langs.indexOf(next) === -1 ? "ko" : next;
    state.lang = lang;
    save();
    setLangMenu(false);
    applyI18n();
    renderAll();
  }

  function renderAll() {
    renderHeader();
    renderHome();
    renderRosary();
    renderMeditation();
    renderCoach();
    renderRoutine();
    // The home badge is painted after the routine card, so the two always
    // agree about the balance they show.
    renderSp();
    // The Pi card and the header pill both speak in labels (데모 모드, 계정 이름),
    // so they are drawn again with the rest when the language or the mode moves.
    renderPi();
    if (minute.open) renderMinute();
    if (attend.open) paintAttendance();
    if (gift.open) renderGift();
    if (cardview.open) paintCardView();
    el.phoneFrame.classList.toggle("focus-mode", !!state.settings.focus);
  }

  function bindEvents() {
    // The five-language menu in the header: the button opens and closes it, a
    // row picks a language, a tap outside or Escape closes it, and the arrows
    // walk the rows for a keyboard. The button wears the current tag, so the
    // menu never asks the reader to guess which language is on.
    el.langToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      buzz(6);
      setLangMenu(!langMenuOpen);
    });
    if (el.langDropdown) {
      el.langDropdown.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-lang]");
        if (!btn) return;
        buzz(8);
        setLanguage(btn.getAttribute("data-lang"));
        if (el.langToggle && typeof el.langToggle.focus === "function") el.langToggle.focus();
      });
      el.langDropdown.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); moveLangFocus(1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); moveLangFocus(-1); }
        else if (e.key === "Escape") { e.preventDefault(); setLangMenu(false); el.langToggle.focus(); }
      });
    }
    document.addEventListener("click", function (e) {
      if (!langMenuOpen) return;
      if (el.langMenu && el.langMenu.contains(e.target)) return;
      buzz(4);
      setLangMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !langMenuOpen) return;
      setLangMenu(false);
      if (el.langToggle && typeof el.langToggle.focus === "function") el.langToggle.focus();
    });

    // The two ways in: one tap swaps the whole screen, and the choice is kept
    // for the next visit.
    el.modeBar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-mode]");
      if (!btn) return;
      buzz(8);
      // Picking a mode from the bar is just as much an answer as the welcome
      // cards: remember it, so the welcome stops asking for one (2026-12-22).
      writeFlag(MODE_CHOSEN_KEY, btn.getAttribute("data-mode") === "catholic" ? "catholic" : "mind");
      applyMode(btn.getAttribute("data-mode"), { toast: true });
    });

    // The welcome dialog: ? opens it, × (or a tap outside the panel) closes it,
    // and a card is the choice itself.
    if (el.guideBtn) {
      el.guideBtn.addEventListener("click", function () {
        buzz(8);
        openWelcome({ mark: true });
      });
    }
    if (el.welcomeClose) el.welcomeClose.addEventListener("click", function () { buzz(6); closeWelcome(); });
    // The sheet's own language pill, between its title and its ×: the first
    // screen can be read in the visitor's language before a mode is chosen, and
    // one pick repaints the dialog and the app behind it together.
    if (el.welcomeLang) {
      el.welcomeLang.addEventListener("change", function () {
        buzz(8);
        setLanguage(el.welcomeLang.value);
      });
    }
    if (el.welcomeOverlay) {
      el.welcomeOverlay.addEventListener("click", function (e) {
        if (e.target === el.welcomeOverlay) closeWelcome();
      });
      // A pinch, a rotation or a font-scale change alters what the glass
      // shows while the sheet is up: keep the width cap in step with it.
      window.addEventListener("resize", syncWelcomeViewport);
      if (window.visualViewport && window.visualViewport.addEventListener) {
        window.visualViewport.addEventListener("resize", syncWelcomeViewport);
      }
    }
    if (el.welcomeCards) {
      el.welcomeCards.addEventListener("click", function (e) {
        var card = e.target.closest("[data-welcome-mode]");
        if (!card) return;
        buzz(10);
        chooseWelcomeMode(card.getAttribute("data-welcome-mode"));
      });
    }
    if (el.welcomePanel) {
      // Tab stays inside the dialog while it is up: the page behind is not
      // part of the question the visitor is answering.
      el.welcomePanel.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var items = el.welcomePanel.querySelectorAll(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el.welcomePanel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }

    el.tabbar.addEventListener("click", function (e) {
      var btn = e.target.closest(".tab");
      if (btn) switchTab(btn.getAttribute("data-tab"));
    });

    /* The day's own card: × , the backdrop, Escape and 닫기 all close it, and
       the routine card's small button opens it again for the rest of the day. */
    if (el.attendClose) el.attendClose.addEventListener("click", function () { buzz(6); closeAttendance(); });
    if (el.attendDoneBtn) el.attendDoneBtn.addEventListener("click", function () { buzz(6); closeAttendance(); });
    if (el.attendOverlay) {
      el.attendOverlay.addEventListener("click", function (e) {
        if (e.target === el.attendOverlay) closeAttendance();
      });
    }

    /* 보석 핀와 소장 카드 (2026-12-13): the chip in the home header opens the
       routine tab at the pin card, the shelf opens one card, and both dialogs
       close on ×, the backdrop or Escape. */
    if (el.homePinChip) {
      el.homePinChip.addEventListener("click", function () {
        buzz(8);
        switchTab("routine");
        if (el.gemCard && typeof el.gemCard.scrollIntoView === "function") {
          try { el.gemCard.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (err) { el.gemCard.scrollIntoView(); }
        }
      });
    }
    if (el.gemGiftBtn) {
      el.gemGiftBtn.addEventListener("click", function () {
        buzz(8);
        gift.returnFocus = el.gemGiftBtn;
        openGift();
      });
    }
    bindFlip(el.giftModal);
    bindFlip(el.cardviewSheet);
    if (el.collectionStrip) {
      el.collectionStrip.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-card]") : null;
        if (!btn) return;
        buzz(8);
        cardview.returnFocus = btn;
        openCardView(btn.getAttribute("data-card"));
      });
    }
    // The three heads that fold their card open (2026-12-14, fifth pass).
    if (el.spToggle) el.spToggle.addEventListener("click", function () { toggleFold("sp"); });
    if (el.gemToggle) el.gemToggle.addEventListener("click", function () { toggleFold("gem"); });
    if (el.collectionToggle) el.collectionToggle.addEventListener("click", function () { toggleFold("shelf"); });
    if (el.giftClose) el.giftClose.addEventListener("click", function () { buzz(6); closeGift(); });
    if (el.giftOverlay) {
      el.giftOverlay.addEventListener("click", function (e) {
        if (e.target === el.giftOverlay) closeGift();
      });
    }
    if (el.themeGrid) {
      el.themeGrid.addEventListener("click", function (e) {
        var tile = e.target.closest ? e.target.closest("[data-theme]") : null;
        if (!tile) return;
        buzz(6);
        chooseTheme(tile.getAttribute("data-theme"));
      });
    }
    if (el.giftModes) {
      el.giftModes.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-mode]") : null;
        if (!btn) return;
        if (btn.getAttribute("data-mode") === giftMode()) return;
        buzz(6);
        setGiftMode(btn.getAttribute("data-mode"));
      });
    }
    // One primary button: it deals the card while the draw is still sealed,
    // and keeps the card once a face is showing (which 직접 고르기 shows from
    // the start). 탭 on the card itself only turns it over.
    if (el.giftMintBtn) el.giftMintBtn.addEventListener("click", function () { buzz(10); confirmGift(); });
    if (el.giftRedraw) el.giftRedraw.addEventListener("click", function () { buzz(8); drawGift(); });
    // Tab stays inside whichever of the two cards is up, like the welcome and
    // the day's own card: the app behind is not part of the question.
    [el.giftModal, el.cardviewModal].forEach(function (modal) {
      if (!modal) return;
      modal.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var items = modal.querySelectorAll(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === modal)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    });
    if (el.cardviewClose) el.cardviewClose.addEventListener("click", function () { buzz(6); closeCardView(); });
    if (el.cardviewDone) el.cardviewDone.addEventListener("click", function () { buzz(6); closeCardView(); });
    if (el.cardviewOverlay) {
      el.cardviewOverlay.addEventListener("click", function (e) {
        if (e.target === el.cardviewOverlay) closeCardView();
      });
    }
    if (el.attendOpenBtn) {
      el.attendOpenBtn.addEventListener("click", function () {
        buzz(8);
        attend.returnFocus = el.attendOpenBtn;
        openAttendance(attendanceSnapshot());
      });
    }
    if (el.attendModal) {
      // Tab stays inside the card while it is up, like the welcome dialog.
      el.attendModal.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var items = el.attendModal.querySelectorAll(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el.attendModal)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }

    el.moodChips.addEventListener("click", function (e) {
      var chip = e.target.closest(".mood-chip");
      if (chip) selectMood(chip.getAttribute("data-mood"));
    });

    /* The gratitude row's words are a door, its circle is a tick: a tap on the
       label opens the coach with the caret already in the box, while the circle
       keeps the plain manual check the rest of the list has. */
    function openJournalNote() {
      switchTab("coach");
      var input = el.coachInput;
      if (!input) return;
      try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); }
      // A phone lifts its keyboard under the composer; centring the box keeps
      // the line being written above it instead of behind it.
      if (typeof input.scrollIntoView === "function") {
        input.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }

    function todoClick(e) {
      var item = e.target.closest("[data-todo]");
      if (!item) return;
      if (item.getAttribute("data-go") && e.target.closest(".label")) {
        openJournalNote();
        buzz(6);
        return;
      }
      toggleRoutine(item.getAttribute("data-todo"));
      buzz(6);
    }
    el.todoList.addEventListener("click", todoClick);

    el.todoList.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var item = e.target.closest("[data-todo]");
        if (item) { e.preventDefault(); toggleRoutine(item.getAttribute("data-todo")); }
      }
    });

    // 내 봉헌 내역 보기: the record opens and closes in place, without a repaint
    // of the whole Pi card (the amount chips and the memo keep what they had).
    if (el.piRecentToggle) {
      el.piRecentToggle.addEventListener("click", function () {
        recentOpen = !recentOpen;
        buzz(6);
        renderOfferings();
      });
    }

    // 함께 만드는 선순환: the music half is a door into this app, not out of it.
    // A tap opens the BGM room, where the songs that 5% pays for are kept.
    if (el.shareMusicGo) {
      el.shareMusicGo.addEventListener("click", function () {
        buzz(6);
        switchTab("music");
      });
    }

    // 함께 만드는 선순환: a tap on one of the six apps opens it in a new window
    // and adds one to this month's tally for it. The link is left in place —
    // paintShare() only refreshes the counts and the badge — so the browser's
    // own default action still carries the reader to the app.
    if (el.shareApps) {
      el.shareApps.addEventListener("click", function (e) {
        var link = e.target && e.target.closest ? e.target.closest("[data-share-app]") : null;
        if (!link) return;
        buzz(8);
        bumpShareClick(link.getAttribute("data-share-app"));
        paintShare();
      });
    }

    // 흐름 피드백의 한 줄 (2026-12-22): one tap resumes the short routine right
    // where the reader is — the 1분 호흡 sheet in Mind Care or the 1분 기도 sheet
    // in Catholic mode — so a routine is never held behind a journal entry.
    if (el.routineTodayLink) {
      el.routineTodayLink.addEventListener("click", function () {
        buzz(6);
        openMinute();
      });
    }

    // The verse card's ✓ is the routine list's "말씀 1개" — one tap, one state.
    el.verseCheckBtn.addEventListener("click", function () {
      toggleRoutine("word");
      buzz(6);
    });
    // …and the mind line's ✓ is "오늘의 한 줄".
    el.mindLineCheckBtn.addEventListener("click", function () {
      toggleRoutine("mindLine");
      buzz(6);
    });

    // The home badge is a door, not just a number: it opens the tab that holds
    // the SP card and the rules behind the number.
    if (el.homeSpChip) {
      el.homeSpChip.addEventListener("click", function () {
        switchTab("routine");
        if (el.spBalanceWrap && el.spBalanceWrap.scrollIntoView) {
          try { el.spBalanceWrap.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (err) { /* older browsers */ }
        }
      });
    }

    el.startPrayerBtn.addEventListener("click", openMinute);
    el.homeMinuteLink.addEventListener("click", openMinute);
    el.startMeditationBtn.addEventListener("click", function () { switchTab("meditation"); });
    el.startRosaryBtn.addEventListener("click", function () {
      var mood = todayMood();
      if (mood) {
        var m = D.moods.filter(function (x) { return x.key === mood; })[0];
        if (m && m.mystery !== rosary.mystery) {
          state.rosary.mystery = m.mystery;
          save();
          rosary = window.SS_ROSARY.create(m.mystery);
        }
      }
      switchTab("rosary");
    });

    el.mysteryTabs.addEventListener("click", function (e) {
      var b = e.target.closest(".seg");
      if (b) setMystery(b.getAttribute("data-mystery"));
    });

    /* ------------------------------------------------------- meditation */
    el.medTopics.addEventListener("click", function (e) {
      var b = e.target.closest("[data-topic]");
      if (b) setMedTopic(b.getAttribute("data-topic"));
    });
    el.medDurations.addEventListener("click", function (e) {
      var b = e.target.closest("[data-minutes]");
      if (b) setMedMinutes(Number(b.getAttribute("data-minutes")));
    });
    el.medStartBtn.addEventListener("click", startMeditation);
    el.medResetBtn.addEventListener("click", function () { resetMeditation(); buzz(6); });
    el.medAgainBtn.addEventListener("click", function () {
      resetMeditation();
      startMeditation();
    });
    el.medRoutineBtn.addEventListener("click", function () { switchTab("routine"); });
    el.medFocusBtn.addEventListener("click", toggleFocus);
    if (el.medSoundBtn) el.medSoundBtn.addEventListener("click", toggleMindSound);

    el.beadBtn.addEventListener("click", function () {
      var btn = el.beadBtn;
      btn.classList.remove("is-pulse");
      void btn.offsetWidth;
      btn.classList.add("is-pulse");
      advanceRosary(true);
    });

    el.autoBtn.addEventListener("click", toggleAuto);
    el.voiceBtn.addEventListener("click", toggleVoice);
    el.bgmBtn.addEventListener("click", toggleAmbient);
    if (el.bgmToggle) el.bgmToggle.addEventListener("click", toggleBgm);
    // A phone turned or a window resized gives the credit a new window to fit
    // into: measured again, it flows or rests by what now fits.
    window.addEventListener("resize", syncBgmMarquee);
    // The same holds for the masthead's deck: a rotated phone hands the brand
    // column more room, and the type it gave up comes back.
    var taglineFitRaf = 0;
    window.addEventListener("resize", function () {
      if (taglineFitRaf) return;
      taglineFitRaf = window.requestAnimationFrame(function () {
        taglineFitRaf = 0;
        fitBrandTagline();
      });
    });
    // The BGM 듣기 screen speaks through the same switch and the same element:
    // ▶ starts (or resumes) the song at once, ❚❚ pauses it and keeps the place,
    // and a touch on the bar moves through the track.
    if (el.musicPlayBtn) el.musicPlayBtn.addEventListener("click", toggleBgm);
    // The playlist: a tap on a row makes that row the song and starts it at
    // once, the way a hand on a record player would.
    if (el.musicList) {
      el.musicList.addEventListener("click", function (e) {
        var row = e.target.closest("[data-track]");
        if (!row) return;
        buzz(6);
        selectBgmTrack(Number(row.getAttribute("data-track")), true);
      });
    }
    if (el.musicTrack) {
      el.musicTrack.addEventListener("pointerdown", function (e) {
        var r = el.musicTrack.getBoundingClientRect();
        if (!r || !r.width || typeof e.clientX !== "number") return;
        seekMusic((e.clientX - r.left) / r.width);
      });
    }
    // The first touch anywhere — the welcome card, a bead, a language pill, a
    // plain tap — lets the piano in, the one gesture a phone requires before
    // any sound may start. Every later touch also gives it a way back if the
    // phone itself interrupted the sound (a call, another app, a browser that
    // refused one start); syncBgm does nothing when the piano is already fine.
    document.addEventListener("pointerdown", function () {
      if (!bgmUnlocked) { unlockBgm(); return; }
      syncBgm();
    }, { passive: true });
    document.addEventListener("keydown", unlockBgm, { once: true, passive: true });
    el.prevStepBtn.addEventListener("click", function () { jumpStep(-1); });
    el.nextStepBtn.addEventListener("click", function () { jumpStep(1); });

    // Dragging or tapping the progress line moves the prayer itself: the bar,
    // the clock and (when it is loaded) the voice go to the same place.
    el.seekBar.addEventListener("pointerdown", function (e) {
      seeking = true;
      el.seekBar.classList.add("is-touching");
      try { el.seekBar.setPointerCapture(e.pointerId); } catch (err) { /* older */ }
      seekFromEvent(e);
      buzz(4);
      e.preventDefault();
    });
    el.seekBar.addEventListener("pointermove", function (e) {
      if (seeking) seekFromEvent(e);
    });
    el.seekBar.addEventListener("pointerup", endSeek);
    el.seekBar.addEventListener("pointercancel", endSeek);
    el.seekBar.addEventListener("keydown", function (e) {
      var f = stepFraction();
      if (e.key === "ArrowLeft") { seekTo(f - 0.05); e.preventDefault(); }
      else if (e.key === "ArrowRight") { seekTo(f + 0.05); e.preventDefault(); }
      else if (e.key === "Home") { seekTo(0); e.preventDefault(); }
      else if (e.key === "End") { seekTo(1); e.preventDefault(); }
    });
    el.voiceGender.addEventListener("click", function (e) {
      var b = e.target.closest("[data-gender]");
      if (b) setVoiceGender(b.getAttribute("data-gender"));
    });
    el.voicePace.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pace]");
      if (b) setVoicePace(b.getAttribute("data-pace"));
    });
    el.focusBtn.addEventListener("click", toggleFocus);
    el.resetBtn.addEventListener("click", resetRosary);
    el.doneAgainBtn.addEventListener("click", function () {
      resetRosary();
      el.appMain.scrollTop = 0;
    });
    el.doneRoutineBtn.addEventListener("click", function () { switchTab("routine"); });

    el.coachSend.addEventListener("click", function () {
      sendCoach(el.coachInput.value);
    });
    el.coachInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendCoach(el.coachInput.value);
      }
    });
    // The keyboard opens a frame or two after the caret lands, and closes the
    // same way; the visual viewport says when, on both counts.
    el.coachInput.addEventListener("focus", syncKeyboardInset);
    el.coachInput.addEventListener("blur", syncKeyboardInset);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleKeyboardInset);
      window.visualViewport.addEventListener("scroll", scheduleKeyboardInset);
    }
    el.coachChips.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-chip]");
      if (chip) sendCoach(chip.getAttribute("data-chip"));
    });
    el.coachInput.addEventListener("input", resizeCoachInput);
    el.coachThread.addEventListener("click", function (e) {
      var medBtn = e.target.closest("[data-medit]");
      if (medBtn) {
        setMedTopic(medBtn.getAttribute("data-medit"));
        switchTab("meditation");
        return;
      }
      var btn = e.target.closest("[data-pray]");
      if (!btn) return;
      var key = btn.getAttribute("data-pray");
      if (D.mysteries[key]) {
        state.rosary.mystery = key;
        save();
        rosary = window.SS_ROSARY.create(key);
      }
      switchTab("rosary");
      toast(L(D.mysteries[rosary.mystery].label));
    });

    el.minuteClose.addEventListener("click", closeMinute);
    el.minuteStartBtn.addEventListener("click", startMinute);
    el.minuteDoneBtn.addEventListener("click", function () { finishMinute(true); });
    if (el.minuteVoiceBtn) el.minuteVoiceBtn.addEventListener("click", toggleMinuteVoice);
    if (el.minuteSoundBtn) el.minuteSoundBtn.addEventListener("click", toggleMindSound);
    el.minuteSheet.addEventListener("click", function (e) {
      if (e.target === el.minuteSheet) closeMinute();
    });

    // The three challenge cards are rendered, so one delegated handler serves
    // join / check-in / claim for all of them.
    if (el.challengeList) {
      el.challengeList.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-act]");
        if (!btn) return;
        var card = btn.closest("[data-challenge]");
        if (!card) return;
        var id = card.getAttribute("data-challenge");
        var act = btn.getAttribute("data-act");
        if (act === "join") joinChallenge(id);
        else if (act === "checkin") checkInChallenge(id);
        else if (act === "claim") claimChallenge(id);
      });
    }

    el.piConnectBtn.addEventListener("click", connectPi);
    el.piLogoutBtn.addEventListener("click", disconnectPi);
    // The header pill asks for a sign-in while signed out; signed in, the same
    // pill is a shortcut to the screen that holds the account and its
    // "연결 해제".
    if (el.piAuthBtn) el.piAuthBtn.addEventListener("click", function () {
      if (state.pi.connected) { switchTab("pi"); return; }
      openPiLogin();
    });
    if (el.piLoginBtn) el.piLoginBtn.addEventListener("click", connectPi);
    if (el.piLoginClose) el.piLoginClose.addEventListener("click", closePiLogin);
    if (el.piLoginOverlay) el.piLoginOverlay.addEventListener("click", function (e) {
      if (e.target === el.piLoginOverlay) closePiLogin();
    });
    if (el.piLoginCard) {
      // Tab stays inside the card, like the welcome dialog: the page behind is
      // not part of the question.
      el.piLoginCard.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var items = el.piLoginCard.querySelectorAll(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el.piLoginCard)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }
    el.piOfferBtn.addEventListener("click", offerPi);
    if (el.piA2uBtn) el.piA2uBtn.addEventListener("click", claimAttendanceReward);
    // 내 결제 내역: one listener for the whole list, because its rows are painted
    // again on every refund step. A row's 환불 신청 opens its chips, a chip is
    // the reason, 신청하기 hands the payment over, 닫기 puts the question away.
    if (el.piRefundLoad) {
      el.piRefundLoad.addEventListener("click", function () { loadChainPayments(true); });
    }
    // The head is the whole card while it is closed: one tap unfolds the list,
    // and another folds it back.
    if (el.piRefundToggle) {
      el.piRefundToggle.addEventListener("click", function () {
        refundListOpen = !refundListOpen;
        applyRefundFold();
      });
    }
    if (el.piRefundList) {
      el.piRefundList.addEventListener("click", function (e) {
        var node = e.target;
        if (!node || !node.closest) return;
        var ask = node.closest("[data-refund]");
        if (ask) { askRefundFor(ask.getAttribute("data-refund")); return; }
        var reason = node.closest("[data-reason]");
        if (reason) { chooseRefundReason(reason.getAttribute("data-reason")); return; }
        var submit = node.closest("[data-submit]");
        if (submit) { submitRefund(submit.getAttribute("data-submit")); return; }
        if (node.closest("[data-close]")) closeRefundAsk();
      });
    }
    el.piAmountChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-amount]");
      if (!b) return;
      piAmount = Number(b.getAttribute("data-amount"));
      renderPi();
    });
    el.resetDataBtn.addEventListener("click", resetData);

    document.addEventListener("visibilitychange", function () {
      // A phone that sleeps or an app that goes away must not keep the organ
      // humming unseen; it comes back with the screen.
      if (document.hidden) {
        if (window.SS_ORGAN) window.SS_ORGAN.stop();
        if (window.SS_PAD) window.SS_PAD.stop();
        syncBgm(); // the piano rests with the screen
      } else {
        syncAmbient();
        syncMindPad();
        // Coming back after dark or after dawn: the plate should match the sky.
        paintHeroSlot();
        // And if the day turned while the phone slept, today's bead is added now.
        rolloverAttendance();
      }
    });

    // The soft light under every tap. One delegated listener, captured before
    // the tap's own work runs, so the glow starts with the press.
    document.addEventListener("pointerdown", function (e) {
      if (!motionOK() || (e.button && e.button > 0)) return;
      var node = e.target && e.target.closest ? e.target.closest(RIPPLE_TARGETS) : null;
      if (!node || node.disabled || node.getAttribute("aria-disabled") === "true") return;
      spawnRipple(node, e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      // The welcome panel sits on top of everything, so it takes the key first.
      if (piLogin.open) { closePiLogin(); return; }
      if (welcome.open) { closeWelcome(); return; }
      if (cardview.open) { closeCardView(); return; }
      if (gift.open) { closeGift(); return; }
      if (attend.open) { closeAttendance(); return; }
      if (minute.open) closeMinute();
      // The reason chips are a question on the page, not a dialog, so they take
      // Escape only after every dialog above has had it.
      if (refundOpen) closeRefundAsk();
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    init();
  }

  function init() {
    cacheEls();
    lang = state.lang;
    // A language the device picked on this first launch becomes the reader's
    // own answer, so a later visit opens the same way without asking again.
    if (langFromDevice) save();
    // The old demo pioneer was never a wallet, so it never survives a load.
    if (state.pi.username === "demo_pioneer") {
      state.pi.connected = false;
      state.pi.username = null;
      save();
    }
    // A sign-in can also happen because a payment asked for one (a returning
    // pioneer whose @username was restored, but whose wallet session was not).
    // The header pill and the card must then wear the handle the wallet actually
    // answered with, not the one left over from an earlier visit.
    window.SS_PI.onUser = function (user) {
      if (!user || !user.username) return;
      if (state.pi.connected && state.pi.username === user.username) return;
      state.pi.connected = true;
      state.pi.username = user.username;
      state.pi.uid = user.uid || state.pi.uid || null;
      save();
      renderPi();
    };
    window.SS_PI.init(function () {
      // The SDK can arrive a moment after start-up inside Pi Browser.
      dropImpossibleWallet();
      renderPi();
    });
    bindEvents();
    applyMode(state.mode || "mind");
    switchTab("home");
    // The header's note starts in the state the reader left it in.
    renderBgm();
    // Reflect the live/demo Pi environment in the routine header.
    renderPi();
    // First visit: the choice comes first, over the home it lands on.
    if (welcomeWanted()) openWelcome();
    // Today's bead is counted on every load; its card waits behind the welcome
    // so the two dialogs never stack.
    startAttendance();
  }

  // This script sits at the end of <body>, so the markup above it is parsed and
  // can be used immediately. Listening for DOMContentLoaded as well keeps the
  // app working when it is injected after load (webviews, test harnesses, Pi
  // Browser); `start()` makes sure init only ever runs once.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  }
  start();

  /* Expose a tiny surface for debugging / automated smoke tests. */
  window.SoulSync = {
    get state() { return state; },
    t: t,
    lang: function () { return lang; },
    setLanguage: setLanguage,
    mode: function () { return mode; },
    applyMode: applyMode,
    switchTab: switchTab,
    // The header's sign-in card, so a check can open it, read it and close it.
    piLogin: function () {
      return { open: piLogin.open, focused: document.activeElement === el.piLoginCard };
    },
    openPiLogin: openPiLogin,
    closePiLogin: closePiLogin,
    connectPi: connectPi,
    // The month's own tally behind 함께 만드는 선순환, for a check or a debugger.
    shareClicks: readShareClicks,
    shareLeader: function () { return shareLeader(readShareClicks()); },
    // The welcome dialog, its remembered answer, and the way back into it.
    welcome: function () {
      return {
        open: welcome.open,
        marked: welcome.mark,
        seen: readFlag(WELCOME_SEEN_KEY) === "1",
        wanted: welcomeWanted(),
        chosen: readFlag(MODE_CHOSEN_KEY)
      };
    },
    openWelcome: openWelcome,
    closeWelcome: closeWelcome,
    chooseWelcomeMode: chooseWelcomeMode,
    // The meditation session, so a check can read the breath and the clock
    // without waiting ten real minutes.
    meditation: function () {
      return {
        topic: med.topic,
        minutes: med.minutes,
        running: med.running,
        finished: med.finished,
        elapsed: med.elapsed,
        total: medTotal(),
        cycle: MED_CYCLE
      };
    },
    // The inverted-triangle guide at any second of the cycle (0–12), so a
    // check can walk the in-breath, the hold and the out-breath without
    // waiting on a real clock.
    meditationGuide: medGuideAt,
    meditationTriangle: function () { return { start: MED_TRI.start, A: MED_TRI.A, B: MED_TRI.B, C: MED_TRI.C, length: MED_TRI.length }; },
    startMeditation: startMeditation,
    pauseMeditation: pauseMeditation,
    resetMeditation: resetMeditation,
    setMedTopic: setMedTopic,
    setMedMinutes: setMedMinutes,
    selectMood: selectMood,
    // The heart's word for a given day and mode, so a check can move the date
    // without moving the clock.
    moodWordFor: moodWordFor,
    // The challenge loop: records, the free join, the daily check-in and the
    // SP completion bonus.
    challenges: function () { return state.challenges; },
    // 소울포인트 (SP): the balance, the day's slice, and the rules that credit
    // it, so a check can follow a tick all the way to the number on screen.
    sp: function () { return state.sp; },
    spRules: function () { return { attend: SP_RULES.attend, routine: SP_RULES.routine, practice: SP_RULES.practice }; },
    spAward: spAward,
    spToday: spToday,
    renderSp: renderSp,
    recordRoutine: recordRoutine,
    toggleRoutine: toggleRoutine,
    // The daily attendance bead: the record, the decade it sits in, and the
    // day's card, so a check can move the day without moving the clock.
    attendance: function () { return state.attendance; },
    attendanceView: function () {
      var v = decadeView(state.attendance.total);
      return { decade: v.decade, filled: v.filled, today: attendanceToday() };
    },
    attendanceModal: function () {
      return { open: attend.open, pending: attend.pending, milestone: attend.info ? attend.info.milestone : null };
    },
    recordAttendance: recordAttendance,
    openAttendance: openAttendance,
    closeAttendance: closeAttendance,
    joinChallenge: joinChallenge,
    checkInChallenge: checkInChallenge,
    claimChallenge: claimChallenge,
    challengeTotals: challengeTotals,
    // 보석 핀과 소장 카드: the earned stones, the shelf, and the gift that mints
    // one theme card, so a check can follow a finished challenge all the way to
    // a serial printed on a card.
    pins: function () { return state.pins; },
    nft: function () { return state.nft; },
    gemPin: function () { return currentPin(); },
    openPinGift: openGift,
    closePinGift: closeGift,
    giftState: function () {
      return {
        open: gift.open, theme: gift.theme, mode: giftMode(), revealed: giftRevealed(),
        pending: state.nft.pending.slice()
      };
    },
    setGiftMode: setGiftMode,
    drawGift: drawGift,
    flip: function (flipped) {
      var stage = el.cardviewSheet && el.cardviewSheet.querySelector(".nft-stage");
      if (!stage) return false;
      setFlip(stage, typeof flipped === "boolean" ? flipped : stage.getAttribute("data-flipped") !== "true");
      return stage.getAttribute("data-flipped") === "true";
    },
    chooseTheme: chooseTheme,
    mintCard: mintCard,
    openCardView: openCardView,
    closeCardView: closeCardView,
    cardViewState: function () { return { open: cardview.open, id: cardview.id }; },
    awardBoosters: awardBoosters,
    boosterSp: function () { return BOOSTER_SP; },
    advanceRosary: advanceRosary,
    startAuto: startAuto,
    stopAuto: stopAuto,
    pauseAuto: pauseAuto,
    jumpStep: jumpStep,
    seekTo: seekTo,
    minuteSteps: minuteSteps,
    openMinute: openMinute,
    renderAll: renderAll,
    voiceProfile: voiceProfile,
    setVoiceGender: setVoiceGender,
    setVoicePace: setVoicePace,
    autoDuration: function () { return auto.duration; },
    autoState: function () {
      return { on: auto.on, paused: auto.paused, elapsed: auto.elapsed, duration: auto.duration };
    },
    ambient: function () {
      return {
        setting: !!state.settings.ambient,
        manual: ambientManual,
        live: rosaryLive,
        intro: ORGAN_INTRO,
        warmMs: padWarmAt ? Date.now() - padWarmAt : null,
        waiting: prayerIntroPending,
        minute: {
          open: minute.open,
          running: minute.running,
          finished: minute.finished,
          live: minuteAmbientLive()
        },
        organ: window.SS_ORGAN ? window.SS_ORGAN.status() : null
      };
    },
    // The mind mode's own pad, read the same way: whether a session should
    // have it, whether the switch is on, and what the sound graph reports.
    meditationPad: function () {
      return {
        setting: !!state.settings.mindSound,
        live: mindPadLive(),
        pad: window.SS_PAD ? window.SS_PAD.status() : null
      };
    },
    // The live audio objects, so a browser check can read the voice's real
    // playhead and the organ's context state.
    debugAudio: function () { return { ctx: audioCtx, voicing: prayerAudio, bgm: bgmAudio }; },
    // The song: the choice, whether a gesture has let it in, why it is silent
    // right now, and what the element itself is doing.
    bgm: function () {
      return {
        enabled: bgmOn(),
        unlocked: bgmUnlocked,
        shouldPlay: bgmShouldPlay(),
        voice: bgmVoiceLive(),
        sitting: bgmSittingLive(),
        playing: !!(bgmAudio && !bgmAudio.paused),
        time: bgmAudio ? bgmAudio.currentTime : null,
        duration: bgmAudio && isFinite(bgmAudio.duration) ? bgmAudio.duration : null,
        readyState: bgmAudio ? bgmAudio.readyState : null,
        src: bgmAudio ? bgmAudio.src : null,
        loop: bgmAudio ? bgmAudio.loop : null,
        volume: bgmAudio ? bgmAudio.volume : null,
        level: bgmLevel(),
        bed: BGM_BED,
        listen: BGM_LISTEN,
        // The playlist: which of the tracks is the song right now.
        track: bgmTrackIndex(),
        trackId: bgmTrack().id,
        title: t(bgmTrack().titleKey),
        tracks: BGM_TRACKS.length
      };
    },
    toggleBgm: toggleBgm,
    syncBgm: syncBgm,
    seekBgm: seekMusic,
    playTrack: selectBgmTrack,
    rosary: function () { return rosary; }
  };
})();
