/* =========================================================================
   SoulSync — POST /api/pi/my-payments
   "지난번에 낸 Test-Pi도 돌려받을 수 있나요?" — a pioneer who paid before this
   card existed still has their coins on the chain, so the list is rebuilt from
   there instead of from the browser that paid.

     POST /api/pi/my-payments   { uid, walletAddress?, accessToken? }
       → 200 { ok: true, network: "testnet", payments: [
                 { paymentId, amount, at, memo, txid, from,
                   refunded, refundTxid, refundAt } ] }
       → 200 { ok: true, network: "mainnet", payments: [] }   (nothing to show)
       → 400 { ok: false, error: "UID_REQUIRED" }
       → 403 { ok: false, error: "UID_MISMATCH" }
       → 501 { ok: false, error: "REFUND_WALLET_NOT_CONFIGURED" | "PI_API_KEY_NOT_CONFIGURED" | "A2U_INVALID_SEED" }
       → 502 { ok: false, error: "PI_API_UNREACHABLE" }
       → 405 (not a POST)

   How a payment is found and believed:
     1. the app wallet's own Horizon history is read — the payment operations
        paid *to* it, and the transactions, whose memo is Pi's payment id;
     2. a payment the pioneer claims is only listed when Pi says it is theirs
        (`user_uid` is the uid asking), it is money this app received
        (user_to_app, completed, verified) — the wallet address in the body is a
        filter for the scan, never a permission;
     3. a refund is the app wallet's own outgoing transfer whose memo resolves
        to a refund record naming that payment ("SS-REFUND:<paymentId>"), so a
        row paid back last week reads 환불 완료 here too, not only in the browser
        that did it.

   On Mainnet this route answers an empty list: the card is a Testnet
   instrument, and nothing about it should exist there.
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
const stellar = require("../_lib/stellar");

const MAX_ID_LENGTH = 200;
// How many chain records are read, and how many of them are opened at Pi. There
// is no time window: a payment paid last month is as refundable as one paid
// today, so the scan walks the places a Testnet offering can still be (the
// app wallet's last hundred operations), and the card shows the newest twenty.
const SCAN_LIMIT = 100;
const INFLOW_LOOKUPS = 20;
const REFUND_LOOKUPS = 10;
// What the card can hold, newest first.
const MAX_PAYMENTS = 20;
const REFUND_MEMO_PREFIX = "SS-REFUND:";

function textOf(value, max) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > (max || MAX_ID_LENGTH)) return "";
  return trimmed;
}

function sameAddress(a, b) {
  return !!a && !!b && String(a).trim().toUpperCase() === String(b).trim().toUpperCase();
}

// Horizon hands the memo back as text for a text memo and as base64 for a hash
// memo; only the text form can be a payment id.
function memoOf(tx) {
  const memo = tx && typeof tx.memo === "string" ? tx.memo.trim() : "";
  return memo;
}

async function uidMatches(key, accessToken, uid) {
  const token = textOf(accessToken);
  if (!token) return true;
  const res = await piRequest("GET", "/me", "", undefined, { bearer: token });
  if (!res.ok || !res.data) return true;
  const owner = res.data.uid || (res.data.user && res.data.user.uid);
  if (!owner) return true;
  return String(owner) === uid;
}

// Pi is asked about several payments, four at a time: a phone should not wait
// on thirty single calls in a row, and four abreast is not a burst.
const LOOKUP_BATCH = 4;

/** The records Pi holds for these payment ids, in the order asked (null for
 *  one it does not know). Never throws. */
async function lookUpPayments(key, ids) {
  const out = [];
  for (let start = 0; start < ids.length; start += LOOKUP_BATCH) {
    const slice = ids.slice(start, start + LOOKUP_BATCH);
    const answered = await Promise.all(slice.map(function (id) {
      return piRequest("GET", "/payments/" + encodeURIComponent(id), key);
    }));
    answered.forEach(function (res) {
      out.push(res && res.ok && res.data ? res.data : null);
    });
  }
  return out;
}

/* Every refund the app wallet sent lately, by the payment it gave back. The
   refund's memo names its own A2U payment, and that payment's record names the
   one it refunds — so one lookup per recent outgoing transfer answers it. */
async function refundsByPayment(key, outgoing, memoOfHash) {
  const map = {};
  const candidates = [];
  for (let i = 0; i < outgoing.length && candidates.length < REFUND_LOOKUPS; i++) {
    const op = outgoing[i];
    const refundPaymentId = memoOfHash[op.transaction_hash] || "";
    if (!refundPaymentId || candidates.indexOf(refundPaymentId) !== -1) continue;
    candidates.push(refundPaymentId);
  }
  const records = await lookUpPayments(key, candidates);
  candidates.forEach(function (refundPaymentId, i) {
    const record = records[i];
    if (!record) return;
    const meta = record.metadata || {};
    let original = String(meta.originalPaymentId || "");
    if (!original && String(record.memo || "").indexOf(REFUND_MEMO_PREFIX) === 0) {
      original = String(record.memo).slice(REFUND_MEMO_PREFIX.length);
    }
    // Only a record that says it is a refund may retire a payment.
    if (!original || (meta.kind && meta.kind !== "refund")) return;
    if (map[original]) return;
    const op = outgoing.filter(function (o) { return memoOfHash[o.transaction_hash] === refundPaymentId; })[0];
    map[original] = {
      refundTxid: String((op && op.transaction_hash) || (record.transaction && record.transaction.txid) || ""),
      refundPaymentId: refundPaymentId,
      refundAt: (op && op.created_at) || record.created_at || ""
    };
  });
  return map;
}

module.exports = handler(async function (req, res) {
  if (!requirePost(req, res)) return;

  // Mainnet: no Test-Pi exists there, so the answer is an empty list rather
  // than an error — a Mainnet page simply has nothing to show.
  if (a2u.networkFromEnv(process.env.PI_A2U_NETWORK) === "Pi Network") {
    return sendJson(res, 200, { ok: true, network: "mainnet", payments: [] });
  }

  const seed = String(process.env.PI_WALLET_SEED || "").trim();
  if (!seed) {
    return sendJson(res, 501, { ok: false, error: "REFUND_WALLET_NOT_CONFIGURED" });
  }
  const key = apiKey();
  if (!key) {
    return sendJson(res, 501, { ok: false, error: "PI_API_KEY_NOT_CONFIGURED" });
  }
  let wallet;
  try {
    wallet = stellar.keypairFromSeed(seed);
  } catch (err) {
    return sendJson(res, 501, { ok: false, error: "A2U_INVALID_SEED" });
  }

  const body = await readJson(req);
  const uid = textOf(body && body.uid);
  if (!uid) {
    return sendJson(res, 400, { ok: false, error: "UID_REQUIRED" });
  }
  if (!(await uidMatches(key, body && body.accessToken, uid))) {
    return sendJson(res, 403, { ok: false, error: "UID_MISMATCH" });
  }
  // The pioneer's wallet is a hint for the scan, not a permission: every row is
  // still checked against Pi's own user_uid below.
  const walletHint = textOf(body && body.walletAddress);
  const app = wallet.publicKey;
  const network = a2u.networkFromEnv(process.env.PI_A2U_NETWORK);

  let operations;
  let transfers;
  try {
    operations = await a2u.recentPayments(network, app, SCAN_LIMIT);
    transfers = await a2u.recentTransfers(network, app, SCAN_LIMIT);
  } catch (err) {
    return sendJson(res, 502, { ok: false, error: "PI_API_UNREACHABLE" });
  }

  // The transaction's memo is the Pi payment id this transfer belongs to.
  const memoOfHash = {};
  transfers.forEach(function (tx) {
    if (!tx || !tx.hash) return;
    if (tx.successful === false) return;
    const memo = memoOf(tx);
    if (memo) memoOfHash[String(tx.hash)] = memo;
  });

  const incoming = [];
  const outgoing = [];
  operations.forEach(function (op) {
    if (!op || op.type !== "payment") return;
    if (op.transaction_successful === false) return;
    // Only Test-Pi: another asset in this wallet is not an offering.
    if (op.asset_type && op.asset_type !== "native") return;
    if (sameAddress(op.to, app)) incoming.push(op);
    else if (sameAddress(op.from, app)) outgoing.push(op);
  });

  const refunds = await refundsByPayment(key, outgoing, memoOfHash);

  // The flows this pioneer may have paid, newest first, and Pi's record of each.
  const flowIds = [];
  const flowOps = [];
  for (let i = 0; i < incoming.length && flowIds.length < INFLOW_LOOKUPS; i++) {
    const op = incoming[i];
    if (walletHint && !sameAddress(op.from, walletHint)) continue;
    const paymentId = memoOfHash[op.transaction_hash] || "";
    if (!paymentId) continue;
    flowIds.push(paymentId);
    flowOps.push(op);
  }
  const flowRecords = await lookUpPayments(key, flowIds);

  const payments = [];
  for (let i = 0; i < flowIds.length; i++) {
    const payment = flowRecords[i];
    if (!payment) continue;
    const op = flowOps[i];
    const paymentId = flowIds[i];
    const status = payment.status || {};
    // Only the pioneer's own money, only what this app received, only what Pi
    // finished and verified.
    if (String(payment.user_uid || "") !== uid) continue;
    if (String(payment.direction || "") !== "user_to_app") continue;
    if (status.cancelled) continue;
    if (!status.developer_completed || !status.transaction_verified) continue;
    const amount = Number(payment.amount);
    if (!isFinite(amount) || amount <= 0) continue;
    const refund = refunds[paymentId] || null;
    payments.push({
      paymentId: paymentId,
      amount: amount,
      at: op.created_at || "",
      memo: String(payment.memo || ""),
      txid: String(op.transaction_hash || ""),
      from: String(op.from || ""),
      refunded: !!refund,
      refundTxid: refund ? refund.refundTxid : null,
      refundPaymentId: refund ? refund.refundPaymentId : null,
      refundAt: refund ? refund.refundAt : null
    });
  }

  // Newest first, and no further than the card can hold.
  payments.sort(function (a, b) {
    return String(b.at).localeCompare(String(a.at));
  });

  return sendJson(res, 200, {
    ok: true,
    network: "testnet",
    payments: payments.slice(0, MAX_PAYMENTS)
  });
});
