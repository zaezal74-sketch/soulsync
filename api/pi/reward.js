/* =========================================================================
   SoulSync — POST /api/pi/reward
   A finished heart challenge's reward claim is handed over here, so the A2U
   transfer that returns a pioneer's stake with its completion bonus can be
   sent from the app wallet once that wallet is wired up.

     POST /api/pi/reward
       { challengeId, amount, days?, paymentId?, username? }
       → 200 { ok: true, accepted: true, payout: "pending", paid: false }
       → 501 { ok: false, error: "REWARD_WALLET_NOT_CONFIGURED" }
       → 400 { ok: false, error: "..." }        (bad claim)

   What this function does NOT do: move coins. It validates the claim and
   reports whether a paying wallet exists. The transfer itself needs the app
   wallet's secret seed (PI_WALLET_SEED) and an A2U send; that is deliberately
   not implemented here, so no reward is ever reported as paid until a real
   transfer has gone out. The app already shows exactly that state —
   "리워드 청구 완료 · A2U 지급 대기" — and only switches to "지급되었어요" when a
   response carries paid: true.

   The seed is read here and never returned, echoed, or logged; like
   PI_API_KEY it lives only in the deployment's environment variables.
   ========================================================================= */
"use strict";

const {
  sendJson,
  requirePost,
  readJson,
  handler
} = require("../_lib/pi");

const MAX_ID_LENGTH = 200;
const MAX_REWARD = 1000;

function textOf(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_ID_LENGTH) return "";
  return trimmed;
}

function amountOf(value) {
  const n = Number(value);
  if (!isFinite(n) || n <= 0 || n > MAX_REWARD) return 0;
  // Two decimals is all a reward ever has (0.11 / 0.35 / 0.6).
  return Math.round(n * 100) / 100;
}

module.exports = handler(async function (req, res) {
  if (!requirePost(req, res)) return;

  const seed = String(process.env.PI_WALLET_SEED || "").trim();
  if (!seed) {
    return sendJson(res, 501, { ok: false, error: "REWARD_WALLET_NOT_CONFIGURED" });
  }

  const body = await readJson(req);
  const challengeId = textOf(body && body.challengeId);
  if (!challengeId) {
    return sendJson(res, 400, { ok: false, error: "CHALLENGE_ID_REQUIRED" });
  }

  const amount = amountOf(body && body.amount);
  if (!amount) {
    return sendJson(res, 400, { ok: false, error: "AMOUNT_REQUIRED" });
  }

  // Accepted, not paid: the wallet worker is what signs and sends the A2U
  // transfer. Until it reports back, the claim stays pending on the device.
  return sendJson(res, 200, {
    ok: true,
    accepted: true,
    challengeId,
    amount,
    payout: "pending",
    paid: false
  });
});
