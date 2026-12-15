/* =========================================================================
   SoulSync — pi-adapter.js
   One small layer that speaks for the Pi wallet, and only for the wallet:
     • In Pi Browser (window.Pi on a Pi host) → real Pi.authenticate and
       Pi.createPayment, approved by this app's own server.
     • In any normal browser                  → no sign-in and no payment. The
       promise rejects with `wallet_required` and the app points the reader at
       Pi Browser. Nothing is ever recorded as a pretend payment.

   There is no demo offering any more (2026-12-07). A pioneer who had really
   signed in through Pi Browser was shown "데모 모드로 봉헌을 기록했어요 (실제
   결제 없음)" when a single start-up probe failed, which read like a receipt
   for money that never moved. An offering that cannot be paid for is now
   refused with a reason the app can put into words:

     wallet_required     — no Pi session (a normal browser, or not signed in)
     backend_unavailable — Pi Browser, but no approval server answered
     sdk_error, cancelled, payment_error … — the payment sheet itself

   `CONFIG.requireApprovalServer` keeps the one safety rule that matters on a
   static host: the approve endpoint is asked (a real POST) before any payment
   sheet opens, so a page without a server is told so plainly instead of failing
   in the middle of a payment.

   A payment also needs a sign-in from *this* page load (2026-12-07). Pi Browser
   asks for a fresh Pi.authenticate on every visit, so a @username carried in
   localStorage is a remembered name, not a wallet session; Pi.createPayment
   refuses one. A pioneer who returns and taps 응원하기 used to meet "결제를
   완료하지 못했어요" and had to disconnect and sign in again by hand. Now pay()
   signs in first when the session is missing and goes straight on to the
   payment sheet, and the app is told the handle that answered.
   ========================================================================= */
(function (root) {
  "use strict";

  var CONFIG = {
    // Pi SDK version required by the Pi Browser SDK.
    version: "2.0",
    // Keep sandbox=false for production payments (mainnet). Set true while testing.
    sandbox: false,
    // Your backend that approves/completes payments (see README).
    apiBase: "", // "" = same origin
    endpoints: {
      approve: "/api/pi/approve",
      complete: "/api/pi/complete",
      incomplete: "/api/pi/incomplete",
      // A finished challenge's reward claim is handed over here; the A2U
      // transfer itself is sent by the app wallet (PI_WALLET_SEED), never by
      // this page.
      reward: "/api/pi/reward",
      // A Test-Pi offering handed back: the app wallet returns the coins the
      // pioneer paid, again as an A2U transfer. Testnet only, refused by the
      // server on Mainnet.
      refund: "/api/pi/refund",
      // The card's other half: the offerings this browser never recorded, read
      // back from the chain so a pioneer who paid before the card existed still
      // finds them. Answers an empty list on Mainnet.
      myPayments: "/api/pi/my-payments"
    },
    // The Testnet cheer: one fixed, tiny A2U transfer a pioneer can claim once
    // a day, straight into their own Pi wallet.
    attendanceReward: 0.01,
    // Wallet/app memo shown in the Pi payment sheet.
    memoPrefix: "SoulSync gratitude offering",
    // Only fetched inside Pi Browser when the SDK was not injected by the shell.
    sdkUrl: "https://sdk.minepi.com/pi-sdk.js",

    /* --- the approval server, asked first ---------------------------------
       true  : before any payment sheet opens, POST the approve endpoint once
               as a probe. A 404/405/501 or an HTML page means "no server
               here", and the offering is refused with backend_unavailable
               instead of failing halfway through a payment.
       false : skip the probe and go straight to Pi.createPayment (only for a
               deployment that is certain its server is there). */
    requireApprovalServer: true,
    // How long the capability check / approve call may take before we treat
    // the backend as unavailable (ms).
    requestTimeoutMs: 6000,
    // The re-check that a real offering makes gets a longer window than the
    // start-up probe: a serverless function can still be cold when the pioneer
    // taps 1 π, and a payment should not be refused because of it.
    payProbeTimeoutMs: 12000,
    // A reward is not one request but six in a row: the incomplete-payment
    // sweep, POST /v2/payments, Horizon /accounts, Horizon /fee_stats,
    // POST /transactions (which itself waits ~5s for the ledger to close), and
    // /complete. At the 6s probe window the browser hung up on a transfer that
    // was already moving, so a claim gets its own, longer window.
    rewardTimeoutMs: 25000,
    // A refund is the same six-call road as a reward (one more, actually: the
    // payment is looked up first), so it gets the same window.
    refundTimeoutMs: 25000,
    // Reading a pioneer's own history opens several payment records and two
    // Horizon lists, so it is slower than one send and is allowed to be.
    historyTimeoutMs: 20000,
    // How long Pi.authenticate may take before the sign-in counts as failed.
    // 12s, not 30s: a Pi Browser that does not answer must not leave the
    // connect button spinning.
    authTimeoutMs: 12000,
    // How long to wait for the async Pi SDK script before giving up on it.
    sdkWatchMs: 8000
  };

  // Statuses a static host (or a router with no such route) answers with.
  var MISSING_STATUS = [404, 405, 501];

  function hasPiSdk() {
    return typeof root.Pi !== "undefined" &&
      typeof root.Pi.authenticate === "function" &&
      typeof root.Pi.createPayment === "function";
  }

  /* --- which host is this page in? -------------------------------------
     Pi Browser is the only host that can answer the SDK, and it leaves its own
     signs on the page. They matter because index.html now loads the Pi SDK in
     every browser: SDK presence alone would turn a desktop visitor into a
     "Pi Browser" (12s sign-in waits, payment sheets that cannot open), while
     the app points a plain browser at Pi Browser. Any one sign is
     enough; `?pi=1` is the manual override for a Pi Browser build we cannot
     recognise. */
  function piHostSignals() {
    var signals = { userAgent: false, injected: false, framed: false, referrer: false, forced: false };
    var nav = root.navigator || {};
    signals.userAgent = /PiBrowser/i.test(nav.userAgent || "");
    // The host injected its own SDK before our scripts ran (see index.html).
    signals.injected = !!root.__SS_PI_INJECTED;
    try { signals.framed = !!root.parent && root.parent !== root; } catch (e) { signals.framed = false; }
    var referrer = "";
    try { referrer = (root.document && root.document.referrer) || ""; } catch (e) { referrer = ""; }
    signals.referrer = /minepi\.com|pinet\.com|piappengine\.com/i.test(referrer);
    var search = "";
    try { search = (root.location && root.location.search) || ""; } catch (e) { search = ""; }
    signals.forced = /[?&]pi=1(&|$)/.test(search);
    return signals;
  }

  function isPiHost() {
    var s = piHostSignals();
    return !!(s.userAgent || s.injected || s.framed || s.referrer || s.forced);
  }

  function endpointUrl(name) {
    return CONFIG.apiBase + CONFIG.endpoints[name];
  }

  /* The page's own bottom clearance depends on the host (see --tabbar-pad-b in
     styles.css): only Android Pi Browser has its system navigation bar painted
     over the page. index.html's inline script already stamps that class before
     the first paint from the user agent and the injected SDK; this repeats it
     for a Pi Browser that only reveals itself when its SDK answers. Adding a
     class that is already there costs nothing. */
  function markPiChrome() {
    var doc = root.document;
    if (!doc || !doc.documentElement || !doc.documentElement.classList) return;
    var nav = root.navigator || {};
    doc.documentElement.classList.add("is-pi-browser");
    if (/Android/i.test(nav.userAgent || "")) doc.documentElement.classList.add("is-pi-android");
  }

  function isMissingStatus(status) {
    return MISSING_STATUS.indexOf(status) !== -1;
  }

  /* A refused sign-in is told apart by what Pi said: a pioneer who dismissed
     the sheet is not the same as a domain that could not sign in. */
  function authErrorCode(reason) {
    return /cancel|dismiss|denied|reject/i.test(String(reason || ""))
      ? "auth_cancelled"
      : "auth_failed";
  }

  function httpError(code, status) {
    var err = new Error(code);
    err.code = code;
    err.status = status || 0;
    return err;
  }

  /**
   * One JSON POST that never throws.
   * @returns {Promise<{status:number, ok:boolean, isJson:boolean, data:*, kind:string}>}
   *   kind: "live"    — an API answered (2xx, or a JSON error status)
   *         "error"   — an answer we cannot read as an API (non-JSON error page)
   *         "missing" — 404/405/501, or a static HTML page instead of an API
   *         "network" — offline, CORS, timeout, no fetch
   */
  function sendJSON(url, body, timeoutMs) {
    if (typeof root.fetch !== "function") {
      return Promise.resolve({ status: 0, ok: false, isJson: false, data: null, kind: "network" });
    }
    var controller = typeof root.AbortController === "function" ? new root.AbortController() : null;
    var timer = setTimeout(function () {
      if (!controller) return;
      try { controller.abort(); } catch (e) { /* ignore */ }
    }, timeoutMs || CONFIG.requestTimeoutMs);

    var init = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
      cache: "no-store"
    };
    if (controller) init.signal = controller.signal;

    return root.fetch(url, init).then(function (res) {
      clearTimeout(timer);
      var ct = "";
      try { ct = (res.headers && res.headers.get && res.headers.get("content-type")) || ""; } catch (e) { /* ignore */ }
      var isJson = /json/i.test(ct);
      return res.json().catch(function () { return null; }).then(function (data) {
        return {
          status: res.status,
          ok: !!res.ok,
          isJson: isJson,
          data: data,
          kind: classify(res.status, res.ok, ct)
        };
      });
    }).catch(function () {
      clearTimeout(timer);
      return { status: 0, ok: false, isJson: false, data: null, kind: "network" };
    });
  }

  function classify(status, ok, contentType) {
    if (!status) return "network";
    if (isMissingStatus(status)) return "missing";
    // A static host can answer POST with its own page (200 + text/html).
    if (ok && /html/i.test(contentType)) return "missing";
    if (ok || /json/i.test(contentType)) return "live";
    return "error";
  }

  /**
   * What the reward endpoint answered, in the shape the screens expect.
   * `paid` is only true when the server says Pi accepted the transfer's txid;
   * `sent` marks the one case where the coins moved but Pi did not confirm it
   * yet, so the app can say "보냈어요" without calling it received.
   * `duplicate` is the same receipt handed back for a second tap today.
   * @returns {{ok:boolean, paid:boolean, mode:string, status:number, error:string|null}}
   */
  function readRewardAnswer(res) {
    var body = res.data || {};
    var live = res.kind === "live";
    return {
      ok: live && !!body.ok,
      paid: !!body.paid,
      sent: !!body.sent,
      duplicate: !!body.duplicate,
      mode: "pi",
      status: res.status,
      paymentId: body.paymentId || null,
      txid: body.txid || null,
      amount: body.amount,
      network: body.network || null,
      // Pi's own answer when the server could not create or finish the
      // payment: the HTTP status upstream and the sentence behind it. Kept
      // beside our code so a 400/401 reads as Pi's reason, not as our guess.
      upstreamStatus: body.upstreamStatus || null,
      upstreamError: body.upstreamError || null,
      // The transport's own word for a failed call ("live" | "missing" |
      // "error" | "network"), so a screen can tell a timeout from a refusal.
      kind: res.kind || null,
      error: body.error || (live ? null : "backend_missing")
    };
  }

  /*
   * What the refund endpoint answered, in the shape the payment history needs.
   * `refunded` is only true when the server says the app wallet's transfer was
   * accepted by Pi; `duplicate` is the receipt handed back for a payment that
   * was already refunded. Nothing here is called refunded on a promise.
   * @returns {{ok:boolean, refunded:boolean, duplicate:boolean, status:number,
   *   paymentId:string|null, refundPaymentId:string|null, txid:string|null,
   *   amount:*, network:string|null, error:string|null}}
   */
  function readRefundAnswer(res) {
    var body = res.data || {};
    var live = res.kind === "live";
    return {
      ok: live && !!body.ok,
      refunded: !!body.refunded,
      duplicate: !!body.duplicate,
      status: res.status,
      paymentId: body.paymentId || null,
      refundPaymentId: body.refundPaymentId || null,
      txid: body.txid || null,
      amount: body.amount,
      network: body.network || null,
      upstreamStatus: body.upstreamStatus || null,
      upstreamError: body.upstreamError || null,
      max: body.max,
      kind: res.kind || null,
      error: body.error || (live ? null : "backend_missing")
    };
  }

  /**
   * What the history endpoint answered: the pioneer's own offerings, newest
   * first, each carrying whether it was already refunded. A failed read is an
   * empty list with the reason beside it, never an invented payment.
   * @returns {{ok:boolean, payments:Array, error:string|null}}
   */
  function readHistoryAnswer(res) {
    var body = res.data || {};
    var live = res.kind === "live";
    var list = live && body.ok && Array.isArray(body.payments) ? body.payments : [];
    return {
      ok: live && !!body.ok,
      status: res.status,
      network: body.network || null,
      payments: list.filter(function (p) {
        return p && typeof p.paymentId === "string" && p.paymentId && Number(p.amount) > 0;
      }),
      error: body.error || (live ? null : "backend_missing"),
      kind: res.kind || null
    };
  }

  var adapter = {
    mode: "demo",           // "pi" | "demo"          (sign-in + overall behaviour)
    paymentMode: "demo",    // "pi" | "demo"          (whether Pi.createPayment is used)
    backend: "unknown",     // "unknown" | "live" | "missing"
    backendDetail: null,    // why: "live" | "missing" (404/405/HTML) | "network" | "error"
    notice: null,           // "no_backend" | "sdk_error" | null
    authError: null,
    config: CONFIG,
    user: null,
    initialized: false,
    // Did Pi.authenticate succeed during *this* page load? Only this flag — not
    // a username remembered in localStorage — says a payment may open.
    sessionAuthenticated: false,
    // Called with the Pi user whenever a sign-in succeeds, including the one a
    // payment makes for itself, so the screen can wear the live handle.
    onUser: null,

    isPiBrowser: function () { return hasPiSdk() && isPiHost(); },

    /** Detect the environment once at start-up.
     *  @param {Function} [onChange] called if the SDK or payment capability becomes available later.
     */
    init: function (onChange) {
      this._onChange = typeof onChange === "function" ? onChange : null;
      if (hasPiSdk()) {
        if (isPiHost()) this._enablePi();
        else this._stayDemoOnForeignHost();
        return this.mode;
      }
      this.mode = "demo";
      this.paymentMode = "demo";
      this.initialized = true;
      // index.html loads the SDK asynchronously; it can arrive a moment later.
      this._awaitSdk();
      return this.mode;
    },

    /** SDK present, but this page is not a Pi host (a plain browser loaded it). */
    _stayDemoOnForeignHost: function () {
      this.mode = "demo";
      this.paymentMode = "demo";
      this.notice = this.notice || "no_host";
      this.initialized = true;
      if (this._onChange) this._onChange(this.mode);
      return this.mode;
    },

    /**
     * Wait (briefly) for the async SDK script. It is added by index.html; a
     * page without the tag gets one only when the host is recognisably Pi
     * Browser, so a plain browser never fetches it twice.
     */
    _awaitSdk: function () {
      var self = this;
      if (self._sdkWatch) return;
      var doc = root.document;
      if (!doc || typeof setInterval !== "function") return;
      var tagged = false;
      try { tagged = !!(doc.querySelector && doc.querySelector('script[src*="pi-sdk.js"]')); } catch (e) { tagged = false; }
      if (!tagged && isPiHost()) self._loadSdk();

      var waited = 0;
      var timer = setInterval(function () {
        if (hasPiSdk()) {
          clearInterval(timer);
          self._sdkWatch = null;
          if (isPiHost()) self._enablePi();
          else self._stayDemoOnForeignHost();
          return;
        }
        waited += 150;
        if (waited >= CONFIG.sdkWatchMs) {
          clearInterval(timer);
          self._sdkWatch = null;
        }
      }, 150);
      // Node (the test harness) would otherwise stay alive for the whole wait.
      if (timer && typeof timer.unref === "function") timer.unref();
      self._sdkWatch = timer;
    },

    _enablePi: function () {
      markPiChrome();
      if (this.mode === "pi") return this.mode;
      try {
        var started = root.Pi.init({ version: CONFIG.version, sandbox: CONFIG.sandbox });
        // A newer SDK returns a promise; a rejection (host not answering) must
        // not become an unhandled one.
        if (started && typeof started.then === "function") started.then(null, function () {});
        this.mode = "pi";
        this.paymentMode = "pi";
      } catch (err) {
        this.mode = "demo";
        this.paymentMode = "demo";
      }
      this.initialized = true;
      if (this._onChange) this._onChange(this.mode);
      // Ask the approve endpoint — before any payment — whether a real backend
      // is there. On static hosting this answers 404/405 and an offering is
      // refused instead; no payment sheet is ever opened against a dead route.
      if (this.mode === "pi") this.checkBackend();
      return this.mode;
    },

    /** Inject the SDK once (only used when the page did not include the tag). */
    _loadSdk: function () {
      var self = this;
      if (!root.document || self._loading) return;
      self._loading = true;
      var s = root.document.createElement("script");
      s.src = CONFIG.sdkUrl;
      s.async = true;
      s.onload = function () { self._loading = false; };
      s.onerror = function () { self._loading = false; };
      root.document.head.appendChild(s);
    },

    _setPaymentMode: function (mode, notice) {
      var changed = this.paymentMode !== mode || (notice && this.notice !== notice);
      this.paymentMode = mode;
      if (notice) this.notice = notice;
      if (changed && this._onChange) this._onChange(this.mode);
    },

    /**
     * Is a usable approval backend present? Cached for the session; the answer
     * is a POST to the approve endpoint with a harmless capability body (no
     * paymentId), because only a POST can tell a real route from a static 405.
     * @returns {Promise<"live"|"missing">}
     */
    checkBackend: function (force, timeoutMs) {
      var self = this;
      if (!CONFIG.requireApprovalServer) {
        self.backend = "live";
        return Promise.resolve("live");
      }
      if (self._backendPromise && !force) return self._backendPromise;
      self._backendPromise = sendJSON(endpointUrl("approve"), { probe: "soulsync-capability-check" }, timeoutMs)
        .then(function (res) {
          var live = res.kind === "live";
          self.backend = live ? "live" : "missing";
          self.backendDetail = res.kind;
          if (self.mode === "pi") {
            if (live) {
              // A later check found the server: go back to real payments.
              var back = self.paymentMode !== "pi";
              self.paymentMode = "pi";
              self.notice = null;
              if (back && self._onChange) self._onChange(self.mode);
            } else {
              self._setPaymentMode("demo", "no_backend");
            }
          }
          return self.backend;
        });
      return self._backendPromise;
    },

    /**
     * Is the approval server there, asked once more because the user is about to
     * offer for real?
     *
     * The start-up probe decides what the badge says, but it is only one POST on
     * a phone at the edge of the network: a cold serverless function can make it
     * time out, and an edge 404 can arrive while a deployment is warming up.
     * Either one used to lock the whole session out of real payments — the
     * pioneer had signed in through Pi and the offering was quietly recorded
     * without money moving. So an offering attempt re-asks the server (with a
     * longer window) before it gives up. A static host still answers 404/405, so
     * a page without an approval endpoint refuses the offering and says why
     * (backend_unavailable) instead of opening a sheet against a dead route.
     * @returns {Promise<boolean>} true when a real payment may proceed.
     */
    ensurePaymentBackend: function () {
      var self = this;
      if (!CONFIG.requireApprovalServer) return Promise.resolve(true);
      if (self.backend === "live" && self.paymentMode === "pi") return Promise.resolve(true);
      if (self._payProbe) return self._payProbe;
      // A pending start-up probe is already the freshest answer; take it.
      var first = self.backend === "unknown" && self._backendPromise
        ? self._backendPromise
        : self.checkBackend(true, CONFIG.payProbeTimeoutMs);
      self._payProbe = first.then(function (state) {
        self._payProbe = null;
        return state === "live";
      }, function () {
        self._payProbe = null;
        return false;
      });
      return self._payProbe;
    },

    /** Handle a payment that was interrupted earlier (Pi SDK requirement). */
    onIncompletePaymentFound: function (payment) {
      var id = payment && payment.identifier;
      if (!id) return;
      // Fire and forget: a missing backend must not break start-up.
      sendJSON(endpointUrl("incomplete"), { paymentId: id });
    },

    /**
     * Sign in — with the real Pi account, or not at all.
     *
     * A normal browser has no wallet to sign in to ({wallet_required}), so the
     * app can point the reader at Pi Browser; no stand-in account is invented.
     * Inside Pi Browser a failed Pi.authenticate (domain not registered in the
     * Pi Developer Portal, dismissed by the pioneer, offline) rejects too: the
     * pioneer stays signed out, and nothing is claimed on their behalf.
     * @returns {Promise<{uid:string, username:string, mode:string, accessToken?:string}>}
     */
    authenticate: function () {
      var self = this;
      if (self.mode !== "pi" || !hasPiSdk()) {
        return Promise.reject(httpError("wallet_required"));
      }

      return new Promise(function (resolve, reject) {
        var settled = false;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          self.authError = "timeout";
          reject(httpError("auth_timeout"));
        }, CONFIG.authTimeoutMs);

        function done(user) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          self.user = user;
          self.sessionAuthenticated = true;
          self.authError = null;
          if (typeof self.onUser === "function") {
            try { self.onUser(user); } catch (e) { /* a listener cannot fail a sign-in */ }
          }
          resolve(user);
        }
        function fallBack(reason) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          self.authError = reason;
          reject(httpError(authErrorCode(reason)));
        }

        try {
          // wallet_address (2026-12-10): an A2U reward pays this pioneer, and Pi
          // will not reveal the recipient's public key unless they granted this
          // scope — without it POST /v2/payments is answered with 400/401
          // missing_scope, which read on the screen as A2U_PAYMENT_CREATE_FAILED.
          // The grant belongs to the pioneer, so an earlier sign-in is asked
          // once more here and Pi Browser shows the new consent.
          var attempt = root.Pi.authenticate(["username", "payments", "wallet_address"], function (payment) {
            self.onIncompletePaymentFound(payment);
          });
          if (!attempt || typeof attempt.then !== "function") {
            fallBack("no_promise");
            return;
          }
          attempt.then(function (auth) {
            var user = (auth && auth.user) || {};
            if (!user.uid && !user.username) {
              fallBack("empty_auth");
              return;
            }
            done({
              uid: user.uid || "",
              username: user.username || "pioneer",
              mode: "pi",
              // Only present because the sign-in asked for the wallet_address
              // scope (2026-12-10). The history scan uses it to look for this
              // pioneer's own payments; the server still checks the uid.
              walletAddress: user.wallet_address || "",
              accessToken: auth && auth.accessToken
            });
          }, function (err) {
            fallBack((err && (err.message || String(err))) || "auth_rejected");
          });
        } catch (err) {
          fallBack(err && (err.message || String(err)));
        }
      });
    },

    /**
     * Does this page load hold a wallet session? A @username saved by an earlier
     * visit does not count: Pi Browser asks for Pi.authenticate on every visit.
     */
    hasSession: function () { return !!this.sessionAuthenticated; },

    /**
     * Make sure this page load is signed in before a payment.
     *
     * A returning pioneer still has their @username on screen but no session
     * this visit, so paying would otherwise meet an unauthenticated wallet. This
     * runs Pi.authenticate once (sharing one attempt with any other caller) and
     * resolves with the user; a refusal rejects with
     *   auth_failed / auth_timeout / auth_cancelled
     * so the app can say the sign-in could not start, or was cancelled.
     * @returns {Promise<{uid:string, username:string, mode:string}>}
     */
    ensureSession: function () {
      var self = this;
      if (self.sessionAuthenticated && self.user) return Promise.resolve(self.user);
      if (self._sessionPromise) return self._sessionPromise;
      self._sessionPromise = self.authenticate().then(function (user) {
        self._sessionPromise = null;
        return user;
      }, function (err) {
        self._sessionPromise = null;
        throw err;
      });
      return self._sessionPromise;
    },

    /** Real Pi payment. Only called once the approval backend has answered. */
    _piPay: function (amount, userMemo, paymentMemo, kind, metadata) {
      var self = this;
      return new Promise(function (resolve, reject) {
        var meta = { app: "soulsync", kind: kind || "gratitude", note: userMemo, ts: Date.now() };
        if (metadata && typeof metadata === "object") {
          Object.keys(metadata).forEach(function (k) { if (meta[k] === undefined) meta[k] = metadata[k]; });
        }
        var paymentData = {
          amount: amount,
          memo: paymentMemo,
          metadata: meta
        };
        var callbacks = {
          // 1) ask our backend to approve the payment with the Pi API
          onReadyForServerApproval: function (paymentId) {
            sendJSON(endpointUrl("approve"), { paymentId: paymentId }).then(function (res) {
              if (res.kind === "missing") {
                // The backend vanished between the check and the payment.
                self._setPaymentMode("demo", "no_backend");
                reject(httpError("backend_missing", res.status));
                return;
              }
              if (res.kind !== "live" || (res.data && res.data.ok === false)) {
                reject(httpError("approve_failed", res.status));
              }
            });
          },
          // 2) after the user signs in Pi, complete it server-side
          onReadyForServerCompletion: function (paymentId, txid) {
            sendJSON(endpointUrl("complete"), { paymentId: paymentId, txid: txid }).then(function (res) {
              if (res.kind !== "live" || (res.data && res.data.ok === false)) {
                reject(httpError("complete_failed", res.status));
                return;
              }
              resolve({
                identifier: paymentId,
                txid: txid,
                amount: amount,
                memo: userMemo,
                mode: "pi"
              });
            });
          },
          onCancel: function (paymentId) { reject(httpError("cancelled:" + paymentId)); },
          onError: function (error, payment) {
            reject(httpError("payment_error:" + (payment && payment.identifier)));
          }
        };
        try {
          root.Pi.createPayment(paymentData, callbacks);
        } catch (err) {
          // The sheet never opened, so nothing was charged and nothing may be
          // recorded: the offering fails, plainly.
          reject(httpError("sdk_error"));
        }
      });
    },

    /**
     * Pay a small offering — a gratitude offering, or a challenge entry.
     *
     * There is no pretend path: a payment either runs through Pi.createPayment
     * and the server's approval, or the promise rejects with
     *   wallet_required      no Pi session here (normal browser / signed out)
     *   auth_failed / auth_cancelled / auth_timeout
     *                        the sign-in this payment had to make was refused
     *   backend_unavailable  Pi Browser, but no approval server answered
     *   cancelled / approve_failed / complete_failed / sdk_error
     * so the app can say what actually happened instead of writing a receipt.
     * @param {{amount:number, memo:string, prefix?:string, kind?:string, metadata?:object}} opts
     * @returns {Promise<{identifier:string, txid?:string, amount:number, memo:string, mode:string}>}
     */
    pay: function (opts) {
      var self = this;
      var amount = Number(opts && opts.amount);
      var userMemo = (opts && opts.memo) || "";
      var prefix = (opts && opts.prefix) || CONFIG.memoPrefix;
      var kind = (opts && opts.kind) || "gratitude";
      var metadata = (opts && opts.metadata) || null;
      var paymentMemo = prefix + (userMemo ? " · " + userMemo : "");
      if (!isFinite(amount) || amount <= 0) {
        return Promise.reject(new Error("invalid_amount"));
      }

      if (self.mode !== "pi" || !hasPiSdk()) {
        return Promise.reject(httpError("wallet_required"));
      }

      return self.ensurePaymentBackend().then(function (live) {
        if (!live) {
          self._setPaymentMode("demo", "no_backend");
          throw httpError("backend_unavailable");
        }
        // The re-check can be the thing that found the server: make the layer
        // (and the card in front of the user) say live before the sheet opens.
        if (self.paymentMode !== "pi" || self.notice) {
          self.paymentMode = "pi";
          self.notice = null;
          if (self._onChange) self._onChange(self.mode);
        }
        // Pi.createPayment needs a sign-in from this visit. Sign in first when
        // the page does not have one yet (a returning pioneer whose @username
        // was restored from localStorage), then pay in the same tap.
        return self.ensureSession().then(function () {
          return self._piPay(amount, userMemo, paymentMemo, kind, metadata);
        });
      });
    },

    /**
     * Hand a finished challenge's reward claim to the server so the app wallet
     * (PI_WALLET_SEED) can send it as an A2U transfer. This page never sends
     * coins: `paid` is only true when the server says the wallet actually paid,
     * and until then the claim stays visibly "지급 대기".
     * Only a server that answers can hand the claim to a wallet; there is no
     * pretend payout.
     * A reward is addressed to a pioneer's uid, so the call signs in first when
     * this page load has no wallet session yet (the same one-prompt rule a
     * payment follows).
     * @param {{challengeId:string, amount:number, days?:number, paymentId?:string, username?:string}} opts
     * @returns {Promise<{ok:boolean, paid:boolean, mode:string, payout?:string, error?:string}>}
     */
    requestReward: function (opts) {
      var self = this;
      var payload = {
        kind: "challenge",
        challengeId: (opts && opts.challengeId) || "",
        amount: Number(opts && opts.amount),
        days: (opts && opts.days) || 0,
        paymentId: (opts && opts.paymentId) || null,
        username: (opts && opts.username) || null
      };
      if (!isFinite(payload.amount) || payload.amount <= 0) {
        return Promise.resolve({ ok: false, paid: false, mode: self.mode, error: "invalid_amount" });
      }
      // A plain browser has no wallet behind the claim.
      if (self.mode !== "pi") {
        return Promise.resolve({ ok: false, paid: false, mode: "demo", error: "wallet_required" });
      }
      return self.ensureSession().then(function (user) {
        payload.uid = user.uid;
        payload.accessToken = user.accessToken || null;
        payload.username = payload.username || user.username;
        return sendJSON(endpointUrl("reward"), payload, CONFIG.rewardTimeoutMs).then(readRewardAnswer);
      }, function (err) {
        return { ok: false, paid: false, mode: "pi", error: (err && err.code) || "auth_failed" };
      });
    },

    /**
     * Test-Pi 리워드: ask the server to send this pioneer 0.01 Test-Pi from
     * the app wallet. One tap, one real transfer, one a day on the server's
     * side. Nothing is recorded as received here unless the server answers
     * paid: true.
     * @returns {Promise<{ok:boolean, paid:boolean, mode:string, amount?:number,
     *   paymentId?:string, txid?:string, sent?:boolean, error?:string}>}
     */
    claimTestPi: function () {
      var self = this;
      if (self.mode !== "pi") {
        return Promise.resolve({ ok: false, paid: false, mode: "demo", error: "wallet_required" });
      }
      return self.ensureSession().then(function (user) {
        return sendJSON(endpointUrl("reward"), {
          kind: "attendance",
          amount: CONFIG.attendanceReward,
          uid: user.uid,
          username: user.username,
          accessToken: user.accessToken || null
        }, CONFIG.rewardTimeoutMs).then(readRewardAnswer);
      }, function (err) {
        return { ok: false, paid: false, mode: "pi", error: (err && err.code) || "auth_failed" };
      });
    },

    /**
     * A Test-Pi offering comes back: ask the server to return the amount this
     * pioneer paid, as one A2U transfer from the app wallet to their own wallet.
     * Testnet only — the server answers 403 TESTNET_ONLY on Mainnet, so a page
     * there learns the truth instead of showing a refund that cannot happen.
     * A refund is addressed to a uid, so the call signs in first when this page
     * load has no wallet session yet (the same one-prompt rule a payment and a
     * reward follow).
     * @param {{paymentId:string, reason?:string}} opts
     * @returns {Promise<{ok:boolean, refunded:boolean, mode:string,
     *   refundPaymentId?:string, txid?:string, amount?:number, error?:string}>}
     */
    refund: function (opts) {
      var self = this;
      var paymentId = (opts && opts.paymentId) || "";
      if (!paymentId) {
        return Promise.resolve({ ok: false, refunded: false, mode: self.mode, error: "payment_required" });
      }
      if (self.mode !== "pi") {
        return Promise.resolve({ ok: false, refunded: false, mode: "demo", error: "wallet_required" });
      }
      return self.ensureSession().then(function (user) {
        return sendJSON(endpointUrl("refund"), {
          paymentId: paymentId,
          uid: user.uid,
          reason: (opts && opts.reason) || "other",
          username: user.username,
          accessToken: user.accessToken || null
        }, CONFIG.refundTimeoutMs).then(readRefundAnswer);
      }, function (err) {
        return { ok: false, refunded: false, mode: "pi", error: (err && err.code) || "auth_failed" };
      });
    },

    /**
     * The offerings this pioneer paid that this browser has no record of: read
     * back from the chain by the server, so a Testnet friend who paid before
     * 내 결제 내역 existed can still ask for the coins back. A plain browser or
     * a Mainnet host never calls it (the server answers an empty list there).
     * @returns {Promise<{ok:boolean, payments:Array, error:string|null}>}
     */
    myPayments: function () {
      var self = this;
      if (self.mode !== "pi") {
        return Promise.resolve({ ok: false, payments: [], error: "wallet_required" });
      }
      return self.ensureSession().then(function (user) {
        return sendJSON(endpointUrl("myPayments"), {
          uid: user.uid,
          walletAddress: user.walletAddress || "",
          username: user.username,
          accessToken: user.accessToken || null
        }, CONFIG.historyTimeoutMs).then(readHistoryAnswer);
      }, function (err) {
        return { ok: false, payments: [], error: (err && err.code) || "auth_failed" };
      });
    },

    reset: function () {
      this.user = null;
      this.authError = null;
      this.sessionAuthenticated = false;
      this._sessionPromise = null;
    }
  };

  root.SS_PI = adapter;
  if (typeof module !== "undefined" && module.exports) module.exports = adapter;
})(typeof window !== "undefined" ? window : globalThis);
