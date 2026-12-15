/* =========================================================================
   SoulSync — api/_lib/pi-a2u.js
   App-to-User (A2U) payments on the Pi Testnet: the app wallet sends Test-Pi
   to a pioneer's own wallet, so a reward is a real transfer and not a note on
   a screen.

   The flow is Pi's (developers.minepi.com · Advanced Payments), in this order:

     1. GET  /v2/payments/incomplete_server_payments
              An unfinished A2U payment for this pioneer is picked up first, so
              a retry after a timeout never pays the same person twice.
     2. POST /v2/payments        { payment: { amount, memo, metadata, uid } }
              Pi answers with `identifier` and `to_address` (the pioneer's
              current wallet). Pi is told about the payment before any money
              moves, which is what lets it help us avoid a double send.
     3. GET  <horizon>/accounts/<app wallet>       current sequence number
        GET  <horizon>/fee_stats                   the base fee Pi charges
              Both are read fresh on every payment: the account may have moved
              on since the last one, and a stale sequence loses the fee.
     4. Build one native Payment to `to_address`, memo = the payment
        identifier, signed by the app wallet — then POST <horizon>/transactions.
     5. POST /v2/payments/<identifier>/complete   { txid }
              Only now is the payment complete, and only now may the app say
              "지급되었어요".

   A2U is currently a Testnet feature; Pi's own documentation says so, and the
   payment's `network` field decides which chain the transfer goes to.

   Nothing here logs, returns, or repeats PI_WALLET_SEED or PI_API_KEY. Errors
   carry a stable code and, where it is safe, the upstream status and Stellar
   result codes — never the secret or the raw request.
   ========================================================================= */
"use strict";

const { piRequest } = require("./pi");
const stellar = require("./stellar");

const NETWORKS = {
  "Pi Testnet": { passphrase: "Pi Testnet", horizon: "https://api.testnet.minepi.com" },
  "Pi Network": { passphrase: "Pi Network", horizon: "https://api.mainnet.minepi.com" }
};
const DEFAULT_NETWORK = "Pi Testnet";

const HORIZON_TIMEOUT_MS = 10000;
// How long the signed transaction stays valid; Pi's own SDK uses 180s.
const TX_TIMEOUT_SECONDS = 180;
// Pi's minimum base fee today is 0.01 π (100,000 stroops) per operation. The
// live fee is read from Horizon; this is only the answer if that call fails.
const FALLBACK_BASE_FEE = 100000;

function networkFor(name) {
  const key = String(name || "").trim();
  if (NETWORKS[key]) return NETWORKS[key];
  return NETWORKS[DEFAULT_NETWORK];
}

/* A2U_PI_NETWORK=testnet|mainnet (or an exact "Pi Testnet"/"Pi Network"). */
function networkFromEnv(value) {
  const text = String(value || "").trim().toLowerCase();
  if (text === "mainnet" || text === "pi network") return "Pi Network";
  return "Pi Testnet";
}

function a2uError(code, status, extra) {
  const err = new Error(code);
  err.code = code;
  err.status = status || 502;
  if (extra) {
    Object.keys(extra).forEach(function (k) {
      if (extra[k] !== undefined) err[k] = extra[k];
    });
  }
  return err;
}

/* --------------------------------------------------------------- Horizon */
async function horizon(method, network, path, form) {
  if (typeof fetch !== "function") throw a2uError("A2U_HORIZON_UNREACHABLE");
  const base = networkFor(network).horizon;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = setTimeout(function () {
    if (controller) { try { controller.abort(); } catch (e) { /* ignore */ } }
  }, HORIZON_TIMEOUT_MS);
  try {
    const init = { method: method, headers: { Accept: "application/json" } };
    if (form) {
      init.headers["Content-Type"] = "application/x-www-form-urlencoded";
      init.body = form;
    }
    if (controller) init.signal = controller.signal;
    const res = await fetch(base + path, init);
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    return { status: res.status, ok: res.ok, data: data };
  } catch (err) {
    throw a2uError("A2U_HORIZON_UNREACHABLE", 502, {
      detail: (err && err.name === "AbortError") ? "timeout" : "network"
    });
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------- Pi platform API */
async function incompletePayments(key) {
  const res = await piRequest("GET", "/payments/incomplete_server_payments", key);
  if (!res.ok) return { status: res.status, list: [] };
  const data = res.data;
  if (Array.isArray(data)) return { status: res.status, list: data };
  if (data && Array.isArray(data.payments)) return { status: res.status, list: data.payments };
  if (data && Array.isArray(data.incomplete_server_payments)) {
    return { status: res.status, list: data.incomplete_server_payments };
  }
  return { status: res.status, list: [] };
}

function recipientOf(payment) {
  return String((payment && (payment.to_address || payment.recipient)) || "").trim();
}

function paymentNetwork(payment) {
  const name = payment && payment.network;
  return NETWORKS[name] ? name : null;
}

/* Every logged Transaction carries the memo it was sent with, which is how a
   transfer that reached the chain but never reached /complete is found again. */
async function findSentTransaction(network, address, memo) {
  if (!memo) return "";
  const res = await horizon("GET", network, "/accounts/" + encodeURIComponent(address) +
    "/transactions?order=desc&limit=25");
  const records = (res.ok && res.data && res.data._embedded && res.data._embedded.records) || null;
  if (!Array.isArray(records)) return "";
  const hit = records.filter(function (tx) {
    return tx && tx.successful !== false && tx.memo === memo;
  })[0];
  return hit ? String(hit.hash || "") : "";
}

/* The app wallet's latest payment operations, so an old offering can be found
   by the wallet that paid it (api/pi/my-payments.js). Each record carries
   from, to, amount and transaction_hash; the memo — Pi's payment id — has to be
   read from the transaction itself. @returns {Promise<Array>} [] on no answer */
async function recentPayments(network, address, limit) {
  if (!address) return [];
  const res = await horizon("GET", network, "/accounts/" + encodeURIComponent(address) +
    "/payments?order=desc&limit=" + (Number(limit) > 0 ? Math.floor(Number(limit)) : 25));
  const records = (res.ok && res.data && res.data._embedded && res.data._embedded.records) || null;
  return Array.isArray(records) ? records : [];
}

/* The app wallet's latest transfers, each with the memo it was sent under.
   Every A2U transfer names its payment in the memo, so a transfer whose answer
   was lost is found again here — and so is a refund this server has forgotten
   (api/pi/refund.js). @returns {Promise<Array>} [] when Horizon cannot answer */
async function recentTransfers(network, address, limit) {
  if (!address) return [];
  const res = await horizon("GET", network, "/accounts/" + encodeURIComponent(address) +
    "/transactions?order=desc&limit=" + (Number(limit) > 0 ? Math.floor(Number(limit)) : 25));
  const records = (res.ok && res.data && res.data._embedded && res.data._embedded.records) || null;
  return Array.isArray(records) ? records : [];
}

async function complete(key, paymentId, txid) {
  const res = await piRequest("POST", "/payments/" + encodeURIComponent(paymentId) + "/complete", key, { txid: txid });
  if (!res.ok) {
    throw a2uError("A2U_COMPLETE_FAILED", 502, {
      paymentId: paymentId,
      txid: txid,
      sent: true,
      upstreamStatus: res.status
    });
  }
  return res.data || {};
}

async function cancel(key, paymentId) {
  const res = await piRequest("POST", "/payments/" + encodeURIComponent(paymentId) + "/cancel", key);
  return !!res.ok;
}

/* ---------------------------------------------------------- the whole flow */
/**
 * Send `amount` Test-Pi from the app wallet to the pioneer with this uid.
 *
 * @param {{apiKey:string, seed:string, uid:string, amount:number,
 *          memo?:string, metadata?:object, network?:string}} opts
 * @returns {Promise<{paid:true, paymentId:string, txid:string, amount:number, network:string}>}
 * @throws an error with a stable `code` (A2U_…) and a safe `status`
 */
async function payTestPi(opts) {
  const key = String(opts.apiKey || "").trim();
  const uid = String(opts.uid || "").trim();
  const amount = Number(opts.amount);
  if (!key) throw a2uError("PI_API_KEY_NOT_CONFIGURED", 501);
  if (!uid) throw a2uError("UID_REQUIRED", 400);
  if (!isFinite(amount) || amount <= 0) throw a2uError("AMOUNT_REQUIRED", 400);

  let wallet;
  try {
    wallet = stellar.keypairFromSeed(opts.seed);
  } catch (err) {
    throw a2uError("A2U_INVALID_SEED", 501, { detail: err && err.message });
  }
  // The address is public; the seed is not. When the deployment names its app
  // wallet (PI_WALLET_ADDRESS), a seed that derives some other key is caught
  // here — before Pi is told about a payment — instead of after the first
  // send is refused.
  const expectedAddress = String(opts.walletAddress || process.env.PI_WALLET_ADDRESS || "").trim();
  if (expectedAddress && expectedAddress !== wallet.publicKey) {
    throw a2uError("A2U_WALLET_ADDRESS_MISMATCH", 501);
  }

  const requestedNetwork = networkFromEnv(opts.network || process.env.PI_A2U_NETWORK);

  /* 1 — an unfinished payment for this pioneer comes first. */
  const open = await incompletePayments(key);
  const mine = open.list.filter(function (p) {
    return p && p.user_uid === uid && !(p.status && p.status.cancelled);
  });
  for (let i = 0; i < mine.length; i++) {
    const sameAmount = Math.abs(Number(mine[i].amount) - amount) < 0.0000001;
    const settled = await settleExisting(key, wallet, mine[i]);
    // Only the payment this claim is about can answer for it. One left open
    // for another amount is finished (if its coins already went out) or
    // retired, so Pi's one-at-a-time rule does not block today's claim.
    if (settled && sameAmount) return settled;
    // Nothing reached the chain for it, so it is safe to retire before asking
    // for a new one (Pi allows one A2U payment at a time).
    if (!settled) await cancel(key, mine[i].identifier);
  }

  /* 2 — tell Pi first, then pay the address it hands back. */
  const created = await piRequest("POST", "/payments", key, {
    payment: {
      amount: amount,
      memo: String(opts.memo || "SoulSync reward").slice(0, 100),
      metadata: opts.metadata || { app: "soulsync" },
      uid: uid
    }
  });
  if (!created.ok || !created.data || !created.data.identifier) {
    const upstreamError = created.data && (created.data.error || created.data.message);
    throw a2uError("A2U_PAYMENT_CREATE_FAILED", 502, {
      upstreamStatus: created.status,
      upstreamError: typeof upstreamError === "string" ? upstreamError.slice(0, 160) : undefined
    });
  }
  const payment = created.data;
  const paymentId = String(payment.identifier);
  const to = recipientOf(payment);
  if (!to) throw a2uError("A2U_NO_RECIPIENT_ADDRESS", 502, { paymentId: paymentId });
  // Pi verifies that the transaction pays exactly what the payment was
  // created for, so its number is the one that goes on the chain.
  const payAmount = Number(payment.amount) > 0 ? Number(payment.amount) : amount;

  // The wallet that pays must be the wallet Pi knows for this app: a seed from
  // another wallet would send real Pi from the wrong account.
  const from = String(payment.from_address || "").trim();
  if (from && from !== wallet.publicKey) {
    throw a2uError("A2U_WALLET_MISMATCH", 502, { paymentId: paymentId });
  }

  const network = paymentNetwork(payment) || requestedNetwork;

  /* 3 & 4 — build, sign, submit. One retry, because the only failure worth
     retrying is a sequence number that moved between the read and the send. */
  let txid = "";
  let lastCodes = null;
  for (let attempt = 0; attempt < 2 && !txid; attempt++) {
    const account = await horizon("GET", network, "/accounts/" + encodeURIComponent(wallet.publicKey));
    if (account.status === 404) throw a2uError("A2U_WALLET_NOT_FOUND", 502, { paymentId: paymentId });
    if (!account.ok || !account.data || account.data.sequence === undefined) {
      throw a2uError("A2U_HORIZON_UNREACHABLE", 502, { paymentId: paymentId, upstreamStatus: account.status });
    }
    const feeStats = await horizon("GET", network, "/fee_stats");
    const baseFee = feeStats.ok && feeStats.data && Number(feeStats.data.last_ledger_base_fee)
      ? Number(feeStats.data.last_ledger_base_fee)
      : FALLBACK_BASE_FEE;

    let envelope;
    try {
      envelope = stellar.buildPaymentEnvelope({
        source: wallet,
        sequence: account.data.sequence,
        fee: baseFee,
        destination: to,
        amount: payAmount,
        memoText: paymentId,
        passphrase: networkFor(network).passphrase,
        minTime: 0,
        maxTime: Math.floor(Date.now() / 1000) + TX_TIMEOUT_SECONDS
      });
    } catch (err) {
      throw a2uError(/memo/.test(String(err && err.message)) ? "A2U_MEMO_TOO_LONG" : "A2U_BUILD_FAILED",
        502, { paymentId: paymentId });
    }

    const submitted = await horizon("POST", network, "/transactions",
      "tx=" + encodeURIComponent(envelope.envelope));
    if (submitted.ok && submitted.data && submitted.data.hash) {
      txid = String(submitted.data.hash);
      break;
    }
    lastCodes = (submitted.data && submitted.data.extras && submitted.data.extras.result_codes) || null;
    const txCode = lastCodes && lastCodes.transaction;
    if (txCode !== "tx_bad_seq" || attempt === 1) {
      throw a2uError("A2U_SUBMIT_FAILED", 502, {
        paymentId: paymentId,
        upstreamStatus: submitted.status,
        resultCodes: txCode ? { transaction: txCode } : undefined
      });
    }
  }
  if (!txid) throw a2uError("A2U_SUBMIT_FAILED", 502, { paymentId: paymentId });

  /* 5 — hand Pi the txid so the payment closes and the pioneer's wallet can
     show where it came from. */
  await complete(key, paymentId, txid);
  return { paid: true, paymentId: paymentId, txid: txid, amount: payAmount, network: network };
}

/**
 * A payment that is already on Pi's books: complete it if its transfer exists,
 * and answer with the same receipt if it does not need paying again.
 * @returns the paid result, or null when nothing was sent for it yet
 */
async function settleExisting(key, wallet, payment) {
  const paymentId = String(payment.identifier || "");
  if (!paymentId) return null;
  const amount = Number(payment.amount);
  const from = String(payment.from_address || "").trim();
  if (from && from !== wallet.publicKey) return null;   // not ours to finish
  const network = paymentNetwork(payment) || DEFAULT_NETWORK;

  // Pi already has a txid for it: the transfer exists, so just close it.
  if (payment.transaction && payment.transaction.txid) {
    const txid = String(payment.transaction.txid);
    await complete(key, paymentId, txid);
    return { paid: true, paymentId: paymentId, txid: txid, amount: amount, network: network, recovered: true };
  }

  // Or the transfer reached the chain and the answer was lost on the way back.
  const sent = await findSentTransaction(network, wallet.publicKey, paymentId);
  if (sent) {
    await complete(key, paymentId, sent);
    return { paid: true, paymentId: paymentId, txid: sent, amount: amount, network: network, recovered: true };
  }
  return null;
}

module.exports = {
  NETWORKS,
  DEFAULT_NETWORK,
  FALLBACK_BASE_FEE,
  networkFromEnv,
  networkFor,
  payTestPi,
  incompletePayments,
  recentTransfers,
  recentPayments
};
