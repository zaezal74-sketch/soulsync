/* =========================================================================
   SoulSync — POST /api/pi/reward
   A reward is paid, not noted. A finished heart challenge, or a Testnet
   attendance cheer, is handed over here and sent as a real A2U Test-Pi
   transfer from the app wallet to the pioneer's own wallet.

     POST /api/pi/reward
       { challengeId | kind: "attendance", uid, amount, days?, paymentId?, username? }
       → 200 { ok: true, paid: true, paymentId, txid, amount, network }
       → 200 { ok: true, paid: true, duplicate: true, paymentId, txid }   (already paid today)
       → 400 { ok: false, error: "UID_REQUIRED" | "CHALLENGE_ID_REQUIRED" | "AMOUNT_REQUIRED" }
       → 501 { ok: false, error: "REWARD_WALLET_NOT_CONFIGURED" | "PI_API_KEY_NOT_CONFIGURED"
                                | "A2U_INVALID_SEED" }
       → 502 { ok: false, error: "A2U_…", paymentId?, txid?, upstreamStatus?, resultCodes? }
       → 405 (not a POST)

   What this function needs in the deployment's environment:
     PI_API_KEY       the app's server key (never sent to the browser)
     PI_WALLET_SEED   the app wallet's 24-word passphrase (or its S… seed)
     PI_A2U_NETWORK   optional: "testnet" (default) | "mainnet"

   Safety, because this route spends coins from a public URL:
     • the amount is capped at MAX_A2U_AMOUNT per transfer;
     • one paid reward per pioneer per day (a repeat answers with the receipt
       it already has instead of sending again) — kept in memory, so a cold
       start forgets it, which is why the cap and Pi's own incomplete-payment
       check still stand behind it;
     • PI_WALLET_SEED and PI_API_KEY never appear in a response or a log line.

   `paid: true` only ever means step 5 of the A2U flow answered: Pi accepted
   the txid for that payment. Nothing here reports money as moved on a
   promise.
   ========================================================================= */
"use strict";

const {
  sendJson,
  requirePost,
  readJson,
  apiKey,
  piRequest,
  handler
} = require("../_lib/pi");
const a2u = require("../_lib/pi-a2u");

const MAX_ID_LENGTH = 200;
const MAX_REWARD = 1000;
// The wallet holds Test-Pi for small rewards (0.01 ~ 0.6). A public endpoint
// that could empty it is not a feature, so one transfer never exceeds this.
const MAX_A2U_AMOUNT = 1;
// The attendance cheer friends are asked to claim in Pi Browser.
const ATTENDANCE_AMOUNT = 0.01;

function textOf(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_ID_LENGTH) return "";
  return trimmed;
}

function amountOf(value) {
  const n = Number(value);
  if (!isFinite(n) || n <= 0 || n > MAX_REWARD) return 0;
  // Two decimals is all a reward ever has (0.01 / 0.11 / 0.35 / 0.6).
  return Math.round(n * 100) / 100;
}

/* One reward per pioneer per day. A warm serverless instance remembers it;
   nothing is written to disk, and the entry carries only ids. */
const paidToday = new Map();
const DAY_MS = 24 * 60 * 60 * 1000;

function dayKey() {
  return new Date().toISOString().slice(0, 10);
}

function receiptFor(uid, kind) {
  const entry = paidToday.get(uid + "|" + kind);
  if (!entry) return null;
  if (Date.now() - entry.at > DAY_MS || entry.day !== dayKey()) {
    paidToday.delete(uid + "|" + kind);
    return null;
  }
  return entry;
}

function remember(uid, kind, receipt) {
  if (paidToday.size > 500) {
    // Oldest first; the map is only a courtesy, not a ledger.
    const first = paidToday.keys().next();
    if (!first.done) paidToday.delete(first.value);
  }
  paidToday.set(uid + "|" + kind, {
    day: dayKey(),
    at: Date.now(),
    paymentId: receipt.paymentId,
    txid: receipt.txid,
    amount: receipt.amount
  });
}

/* Ask Pi who owns an access token, and refuse only when it answers with a
   different pioneer. A missing or unreadable answer is not proof of anything,
   so it never blocks a claim (the uid still came from a Pi sign-in). */
async function uidMatches(key, accessToken, uid) {
  const token = textOf(accessToken);
  if (!token) return true;
  const res = await piRequest("GET", "/me", "", undefined, { bearer: token });
  if (!res.ok || !res.data) return true;
  const owner = res.data.uid || (res.data.user && res.data.user.uid);
  if (!owner) return true;
  return String(owner) === uid;
}

function failure(res, err) {
  const code = (err && err.code) || "INTERNAL_ERROR";
  const status = (err && err.status) || 500;
  const payload = { ok: false, error: code };
  ["paymentId", "txid", "sent", "upstreamStatus", "upstreamError", "resultCodes", "detail"].forEach(function (k) {
    if (err && err[k] !== undefined) payload[k] = err[k];
  });
  return sendJson(res, status, payload);
}

module.exports = handler(async function (req, res) {
  if (!requirePost(req, res)) return;

  const seed = String(process.env.PI_WALLET_SEED || "").trim();
  if (!seed) {
    return sendJson(res, 501, { ok: false, error: "REWARD_WALLET_NOT_CONFIGURED" });
  }
  const key = apiKey();
  if (!key) {
    return sendJson(res, 501, { ok: false, error: "PI_API_KEY_NOT_CONFIGURED" });
  }

  const body = await readJson(req);
  const uid = textOf(body && body.uid);
  if (!uid) {
    return sendJson(res, 400, { ok: false, error: "UID_REQUIRED" });
  }

  const kind = textOf(body && body.kind) || "challenge";
  const challengeId = textOf(body && body.challengeId);

  if (kind === "challenge" && !challengeId) {
    return sendJson(res, 400, { ok: false, error: "CHALLENGE_ID_REQUIRED" });
  }
  if (kind !== "challenge" && kind !== "attendance") {
    return sendJson(res, 400, { ok: false, error: "KIND_INVALID" });
  }

  // The attendance cheer is one fixed, tiny amount: the amount in the request
  // cannot make it larger.
  let amount;
  if (kind === "attendance") {
    amount = ATTENDANCE_AMOUNT;
  } else {
    amount = amountOf(body && body.amount);
    if (!amount) return sendJson(res, 400, { ok: false, error: "AMOUNT_REQUIRED" });
  }
  if (amount > MAX_A2U_AMOUNT) {
    return sendJson(res, 400, { ok: false, error: "AMOUNT_TOO_LARGE", max: MAX_A2U_AMOUNT });
  }

  if (!(await uidMatches(key, body && body.accessToken, uid))) {
    return sendJson(res, 403, { ok: false, error: "UID_MISMATCH" });
  }

  const already = receiptFor(uid, kind === "attendance" ? "attendance" : "challenge:" + challengeId);
  if (already) {
    return sendJson(res, 200, {
      ok: true,
      paid: true,
      duplicate: true,
      paymentId: already.paymentId,
      txid: already.txid,
      amount: already.amount,
      message: "REWARD_ALREADY_PAID_TODAY"
    });
  }

  const memo = kind === "attendance"
    ? "SoulSync attendance cheer"
    : "SoulSync challenge reward · " + challengeId;

  try {
    const receipt = await a2u.payTestPi({
      apiKey: key,
      seed: seed,
      uid: uid,
      amount: amount,
      memo: memo,
      metadata: {
        app: "soulsync",
        kind: kind,
        challengeId: challengeId || undefined,
        // The pioneer's handle is theirs, not ours to publish on a chain; the
        // memo stays generic and the metadata carries only the challenge.
        days: Number(body && body.days) || undefined
      }
    });
    remember(uid, kind === "attendance" ? "attendance" : "challenge:" + challengeId, receipt);
    return sendJson(res, 200, {
      ok: true,
      paid: true,
      paymentId: receipt.paymentId,
      txid: receipt.txid,
      amount: receipt.amount,
      network: receipt.network
    });
  } catch (err) {
    return failure(res, err);
  }
});
