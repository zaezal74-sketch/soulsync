/* =========================================================================
   SoulSync — POST /api/pi/refund
   A pioneer who paid a Test-Pi offering gets the same coins back. The app
   wallet returns the full amount the pioneer paid, as one A2U transfer to the
   pioneer's own wallet — the same road api/pi/reward.js uses to send, read in
   reverse.

     POST /api/pi/refund
       { paymentId, uid, reason?, username?, accessToken? }
       → 200 { ok: true, refunded: true, paymentId, refundPaymentId, txid,
               amount, network }
       → 200 { ok: true, refunded: true, duplicate: true, paymentId,
               refundPaymentId, txid, amount }
                                                (this payment was refunded already)
       → 400 { ok: false, error: "PAYMENT_ID_REQUIRED" | "UID_REQUIRED"
                       | "NOT_A_USER_PAYMENT" | "PAYMENT_CANCELLED"
                       | "PAYMENT_NOT_COMPLETED" | "AMOUNT_INVALID"
                       | "REFUND_AMOUNT_TOO_LARGE" | "PAYMENT_NOT_TO_THIS_APP" }
       → 403 { ok: false, error: "TESTNET_ONLY" | "NOT_YOUR_PAYMENT" | "UID_MISMATCH" }
       → 404 { ok: false, error: "PAYMENT_NOT_FOUND" }
       → 501 { ok: false, error: "REFUND_WALLET_NOT_CONFIGURED"
                       | "PI_API_KEY_NOT_CONFIGURED" | "A2U_INVALID_SEED" }
       → 502 { ok: false, error: "PI_API_UNREACHABLE" | "A2U_…", paymentId?,
               txid?, upstreamStatus?, resultCodes? }
       → 405 (not a POST)

   Why each guard is here, because this route spends coins from a public URL:
     • Testnet only. On Mainnet the route does not exist (403 TESTNET_ONLY):
       a refinery of refunds is a Testnet instrument, not a Mainnet feature.
     • The payment is looked up at Pi, never taken from the request: its owner
       must be the uid asking, it must be money this app received
       (direction user_to_app, completed and verified), and its amount — the
       only amount ever sent back — is Pi's own number, capped at
       MAX_REFUND_AMOUNT.
     • One refund per payment. A warm instance remembers the receipt; after a
       cold start the app wallet's own chain history answers instead, because
       every refund carries "SS-REFUND:<paymentId>" as its memo (and the same
       id in metadata.originalPaymentId).
     • PI_WALLET_SEED and PI_API_KEY never appear in a response or a log line.

   `refunded: true` only ever means the A2U flow's last step answered: Pi
   accepted the txid of the transfer that pays the pioneer back.
   ========================================================================= */
"use strict";

const {
  sendJson,
  requirePost,
  readJson,
  paymentIdOf,
  apiKey,
  piRequest,
  handler
} = require("../_lib/pi");
const a2u = require("../_lib/pi-a2u");
const stellar = require("../_lib/stellar");

const MAX_ID_LENGTH = 200;
// An offering is small (1 π, 3.14 π …). One transfer never returns more than
// this, whatever a payment record says.
const MAX_REFUND_AMOUNT = 10;
// The reason codes the app offers, in the app's own words; anything else is
// filed as "other" rather than refused, so an older page still refunds.
const REASONS = ["wrong_tap", "double_charge", "test_check", "other"];
// The refund's own name on Pi's books: memo "SS-REFUND:<paid payment id>" and
// metadata.originalPaymentId. This is how the chain history finds a refund the
// memory map forgot (a cold start).
const REFUND_MEMO_PREFIX = "SS-REFUND:";
// How many of the app wallet's latest transfers are read back when looking for
// an earlier refund, and how many of their payment records are opened.
const HISTORY_LIMIT = 25;
const HISTORY_LOOKUPS = 8;

function textOf(value, max) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > (max || MAX_ID_LENGTH)) return "";
  return trimmed;
}

function reasonOf(value) {
  const code = textOf(value, 40).toLowerCase().replace(/[^a-z_]/g, "");
  return REASONS.indexOf(code) === -1 ? "other" : code;
}

/* One refund per payment: the receipt already sent, keyed by the payment that
   was refunded. A warm serverless instance remembers it; nothing is written to
   disk, and the entry carries only ids. */
const refunded = new Map();

function remember(paymentId, receipt) {
  if (refunded.size > 500) {
    const first = refunded.keys().next();
    if (!first.done) refunded.delete(first.value);
  }
  refunded.set(paymentId, Object.assign({ at: Date.now() }, receipt));
}

/* Ask Pi who owns an access token, and refuse only when it answers with a
   different pioneer. The payment's own user_uid is the real lock (step 7); this
   is the same courtesy api/pi/reward.js pays a claim. */
async function uidMatches(key, accessToken, uid) {
  const token = textOf(accessToken);
  if (!token) return true;
  const res = await piRequest("GET", "/me", "", undefined, { bearer: token });
  if (!res.ok || !res.data) return true;
  const owner = res.data.uid || (res.data.user && res.data.user.uid);
  if (!owner) return true;
  return String(owner) === uid;
}

/* A refund that reached the chain before the memory map was lost is found by
   the name it was sent under: each of the app wallet's latest transfers carries
   a payment id as its memo, and that payment record says what it was for.
   `since` is the payment's own timestamp: a refund of it cannot be older, so
   only the transfers after that moment are opened at Pi. */
async function earlierRefund(key, network, address, paymentId, since) {
  const memo = REFUND_MEMO_PREFIX + paymentId;
  let records;
  try {
    records = await a2u.recentTransfers(network, address, HISTORY_LIMIT);
  } catch (err) {
    // Horizon unreadable is not proof of anything; the memory map and Pi's own
    // incomplete-payment sweep still stand behind this payment.
    return null;
  }
  const candidates = [];
  for (let i = 0; i < records.length; i++) {
    const tx = records[i];
    if (since && String((tx && tx.created_at) || "") < since) continue;
    const id = String((tx && tx.memo) || "").trim();
    if (!id || id === paymentId || candidates.indexOf(id) !== -1) continue;
    candidates.push(id);
  }
  for (let i = 0; i < candidates.length && i < HISTORY_LOOKUPS; i++) {
    const id = candidates[i];
    const res = await piRequest("GET", "/payments/" + encodeURIComponent(id), key);
    if (!res.ok || !res.data) continue;
    const payment = res.data;
    const meta = (payment && payment.metadata) || {};
    const sameReason = String(payment.memo || "") === memo;
    const sameSource = String(meta.originalPaymentId || "") === paymentId;
    if (!sameReason && !sameSource) continue;
    const tx = records.filter(function (r) {
      return String((r && r.memo) || "") === id && r && r.successful !== false;
    })[0];
    const txid = (tx && tx.hash) ||
      (payment.transaction && payment.transaction.txid) || "";
    return {
      refundPaymentId: id,
      txid: String(txid),
      amount: Number(payment.amount) || 0
    };
  }
  return null;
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

  // 1 — Testnet only. A2U itself is a Testnet feature, and a refund route on
  // Mainnet could only ever be an accident: answer before reading the body.
  if (a2u.networkFromEnv(process.env.PI_A2U_NETWORK) === "Pi Network") {
    return sendJson(res, 403, { ok: false, error: "TESTNET_ONLY" });
  }

  const seed = String(process.env.PI_WALLET_SEED || "").trim();
  if (!seed) {
    return sendJson(res, 501, { ok: false, error: "REFUND_WALLET_NOT_CONFIGURED" });
  }
  const key = apiKey();
  if (!key) {
    return sendJson(res, 501, { ok: false, error: "PI_API_KEY_NOT_CONFIGURED" });
  }
  // The wallet that pays back must be this app's wallet; the address is public,
  // the seed is not, and a seed that derives no key can refund nothing.
  let wallet;
  try {
    wallet = stellar.keypairFromSeed(seed);
  } catch (err) {
    return sendJson(res, 501, { ok: false, error: "A2U_INVALID_SEED" });
  }

  const body = await readJson(req);
  const paymentId = paymentIdOf(body);
  if (!paymentId) {
    return sendJson(res, 400, { ok: false, error: "PAYMENT_ID_REQUIRED" });
  }
  const uid = textOf(body && body.uid);
  if (!uid) {
    return sendJson(res, 400, { ok: false, error: "UID_REQUIRED" });
  }
  const reason = reasonOf(body && body.reason);

  // 2 — What Pi says about this payment, not what the request claims.
  const found = await piRequest("GET", "/payments/" + encodeURIComponent(paymentId), key);
  if (found.error) {
    return sendJson(res, 502, { ok: false, error: "PI_API_UNREACHABLE", detail: found.error });
  }
  if (!found.ok || !found.data || !found.data.identifier) {
    return sendJson(res, 404, {
      ok: false,
      error: "PAYMENT_NOT_FOUND",
      upstreamStatus: found.status
    });
  }
  const payment = found.data;
  const status = payment.status || {};

  // 3 — Only the pioneer who paid may be refunded, and only into their hands.
  if (String(payment.user_uid || "") !== uid) {
    return sendJson(res, 403, { ok: false, error: "NOT_YOUR_PAYMENT" });
  }
  if (!(await uidMatches(key, body && body.accessToken, uid))) {
    return sendJson(res, 403, { ok: false, error: "UID_MISMATCH" });
  }

  // 4 — A refund returns money this app actually received: a user-to-app
  // payment that Pi finished and verified. Anything else is not ours to send.
  if (String(payment.direction || "") !== "user_to_app") {
    return sendJson(res, 400, { ok: false, error: "NOT_A_USER_PAYMENT" });
  }
  if (status.cancelled) {
    return sendJson(res, 400, { ok: false, error: "PAYMENT_CANCELLED" });
  }
  if (!status.developer_completed || !status.transaction_verified) {
    return sendJson(res, 400, { ok: false, error: "PAYMENT_NOT_COMPLETED" });
  }
  const to = String(payment.to_address || "").trim();
  if (to && to !== wallet.publicKey) {
    // Paid to some other app's wallet: not a payment this wallet can return.
    return sendJson(res, 400, { ok: false, error: "PAYMENT_NOT_TO_THIS_APP" });
  }

  // 5 — The amount is Pi's own number, and it is capped.
  const amount = Number(payment.amount);
  if (!isFinite(amount) || amount <= 0) {
    return sendJson(res, 400, { ok: false, error: "AMOUNT_INVALID" });
  }
  // Two decimals is all an offering ever has (1 / 3.14); a tenth of a stroop
  // left over from Pi's own arithmetic is not a reason to refuse.
  const refundAmount = Math.round(amount * 100) / 100;
  if (refundAmount > MAX_REFUND_AMOUNT) {
    return sendJson(res, 400, {
      ok: false,
      error: "REFUND_AMOUNT_TOO_LARGE",
      max: MAX_REFUND_AMOUNT
    });
  }

  // 6 — One refund per payment, remembered or read back from the chain.
  const known = refunded.get(paymentId);
  if (known) {
    return sendJson(res, 200, {
      ok: true,
      refunded: true,
      duplicate: true,
      paymentId: paymentId,
      refundPaymentId: known.refundPaymentId,
      txid: known.txid,
      amount: known.amount || refundAmount
    });
  }
  const network = a2u.networkFromEnv(process.env.PI_A2U_NETWORK);
  const earlier = await earlierRefund(key, network, wallet.publicKey, paymentId, String(payment.created_at || ""));
  if (earlier) {
    remember(paymentId, earlier);
    return sendJson(res, 200, {
      ok: true,
      refunded: true,
      duplicate: true,
      paymentId: paymentId,
      refundPaymentId: earlier.refundPaymentId,
      txid: earlier.txid,
      amount: earlier.amount || refundAmount
    });
  }

  // 7 — Pay it back, as one A2U transfer to the pioneer's own wallet.
  try {
    const receipt = await a2u.payTestPi({
      apiKey: key,
      seed: seed,
      uid: uid,
      amount: refundAmount,
      memo: REFUND_MEMO_PREFIX + paymentId,
      metadata: {
        app: "soulsync",
        kind: "refund",
        originalPaymentId: paymentId,
        reason: reason
      },
      network: network
    });
    remember(paymentId, {
      refundPaymentId: receipt.paymentId,
      txid: receipt.txid,
      amount: receipt.amount
    });
    return sendJson(res, 200, {
      ok: true,
      refunded: true,
      paymentId: paymentId,
      refundPaymentId: receipt.paymentId,
      txid: receipt.txid,
      amount: receipt.amount,
      network: receipt.network
    });
  } catch (err) {
    return failure(res, err);
  }
});
