/* =========================================================================
   SoulSync — api/_lib/stellar.js
   Just enough of Stellar/Pi to move one Test-Pi payment, and no more.

   Why this file exists at all: an A2U payout needs a signed Stellar
   transaction, and this project is a static site with no package.json on
   purpose (Vercel builds it as plain files, GitHub Pages mirrors it, and the
   tests run with `node tests/*.test.js` and nothing installed). Pulling in
   `@stellar/stellar-sdk` for one payment would put a build step — and a way
   for a deploy to fail — between the page and the wallet. So the two things
   the wallet actually needs are written here against Node's own `crypto`:

     • the app wallet's key: 24-word passphrase → BIP39 seed → SLIP-0010
       ed25519 at Pi's path m/44'/314159'/0' (an S… secret seed is accepted
       too, for a wallet exported that way)
     • one native Payment operation inside a TransactionV1Envelope, signed
       for the network passphrase ("Pi Testnet" / "Pi Network")

   Every byte of the envelope was checked against `@stellar/stellar-sdk` 14
   (same input, same key → the same base64, byte for byte), and
   tests/a2u-envelope.test.js keeps one of those envelopes as a fixture, so
   this file can never quietly drift into transactions Pi would reject.

   The seed is used here and nowhere else: it is never returned, logged, or
   put into an error message.
   ========================================================================= */
"use strict";

const crypto = require("crypto");

/* ------------------------------------------------------------------ base32 */
/* Stellar account ids and secret seeds are RFC 4648 base32 (no padding) with
   a version byte and a CRC16 checksum, which is all "strkey" is. */
const B32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const B32_LOOKUP = (function () {
  const map = {};
  for (let i = 0; i < B32_ALPHABET.length; i++) map[B32_ALPHABET[i]] = i;
  return map;
})();

function base32Encode(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      out += B32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(text) {
  const clean = String(text || "").toUpperCase().replace(/=+$/, "");
  let bits = 0;
  let value = 0;
  const out = [];
  for (let i = 0; i < clean.length; i++) {
    const v = B32_LOOKUP[clean[i]];
    if (v === undefined) throw new Error("base32: bad character");
    value = (value << 5) | v;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

/* CRC16-XModem, which strkey uses for its last two bytes. */
function crc16(buf) {
  let crc = 0;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xffff;
    }
  }
  return crc;
}

const VERSION_ACCOUNT = 6 << 3;   // 48  → "G…"
const VERSION_SEED = 18 << 3;     // 144 → "S…"

function strkey(version, raw) {
  const payload = Buffer.concat([Buffer.from([version]), raw]);
  const sum = crc16(payload);
  return base32Encode(Buffer.concat([payload, Buffer.from([sum & 0xff, (sum >> 8) & 0xff])]));
}

function unstrkey(version, text) {
  const raw = base32Decode(text);
  if (raw.length !== 35) throw new Error("strkey: wrong length");
  if (raw[0] !== version) throw new Error("strkey: wrong version");
  const body = raw.subarray(0, 33);
  const sum = crc16(body);
  if (raw[33] !== (sum & 0xff) || raw[34] !== ((sum >> 8) & 0xff)) throw new Error("strkey: bad checksum");
  return body.subarray(1);
}

function accountIdFromRaw(raw) {
  if (!Buffer.isBuffer(raw) || raw.length !== 32) throw new Error("account id needs 32 bytes");
  return strkey(VERSION_ACCOUNT, raw);
}

function rawFromAccountId(text) {
  return unstrkey(VERSION_ACCOUNT, text);
}

function secretFromRaw(raw) {
  if (!Buffer.isBuffer(raw) || raw.length !== 32) throw new Error("secret seed needs 32 bytes");
  return strkey(VERSION_SEED, raw);
}

function rawFromSecret(text) {
  return unstrkey(VERSION_SEED, text);
}

/* ------------------------------------------------------- mnemonic → key */
/* BIP39: the passphrase is stretched with PBKDF2-HMAC-SHA512, 2048 rounds,
   salt "mnemonic" + optional password. The word list is not consulted: Pi's
   wallet passphrase is a 24-word BIP39 phrase in practice, and a phrase that
   merely is not in our word list must not be silently replaced by a
   different key. */
function mnemonicToSeed(mnemonic, password) {
  const phrase = String(mnemonic || "").trim().replace(/\s+/g, " ").normalize("NFKD");
  const salt = ("mnemonic" + String(password || "")).normalize("NFKD");
  return crypto.pbkdf2Sync(Buffer.from(phrase, "utf8"), Buffer.from(salt, "utf8"), 2048, 64, "sha512");
}

/* SLIP-0010 ed25519: HMAC-SHA512 chain, hardened child keys only — the only
   kind ed25519 derivation allows. */
function deriveEd25519(seed, path) {
  let I = crypto.createHmac("sha512", Buffer.from("ed25519 seed")).update(seed).digest();
  let key = I.subarray(0, 32);
  let chain = I.subarray(32);
  parsePath(path).forEach(function (index) {
    const data = Buffer.alloc(37);
    data[0] = 0;
    key.copy(data, 1);
    data.writeUInt32BE(index, 33);
    I = crypto.createHmac("sha512", chain).update(data).digest();
    key = I.subarray(0, 32);
    chain = I.subarray(32);
  });
  return Buffer.from(key);
}

/* "m/44'/314159'/0'" → [44 | HARDENED, 314159 | HARDENED, 0 | HARDENED]. */
const HARDENED = 0x80000000;
function parsePath(path) {
  const text = String(path || "").trim();
  if (!/^m(\/\d+'?)+$/.test(text)) throw new Error("derivation path: " + text.slice(0, 40));
  return text.split("/").slice(1).map(function (part) {
    const hardened = part.endsWith("'");
    const index = Number(hardened ? part.slice(0, -1) : part);
    if (!Number.isInteger(index) || index < 0 || index >= HARDENED) throw new Error("derivation path index");
    return hardened ? index + HARDENED : index;
  });
}

/* Pi's first account, the one the app wallet address comes from. */
const PI_PATH = "m/44'/314159'/0'";

/* A PKCS#8 wrapper for a raw ed25519 seed: Node can then sign with it, and
   the seed itself never leaves this function. */
const PKCS8_ED25519_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

function keypairFromRaw(raw) {
  if (!Buffer.isBuffer(raw) || raw.length !== 32) throw new Error("seed needs 32 bytes");
  const privateKey = crypto.createPrivateKey({
    key: Buffer.concat([PKCS8_ED25519_PREFIX, raw]),
    format: "der",
    type: "pkcs8"
  });
  const spki = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" });
  const publicRaw = Buffer.from(spki.subarray(spki.length - 32));
  return {
    publicKey: accountIdFromRaw(publicRaw),
    publicRaw: publicRaw,
    // ed25519 signatures are deterministic, so the same bytes always sign the
    // same way — which is also what makes the fixture test meaningful.
    sign: function (message) { return crypto.sign(null, message, privateKey); }
  };
}

/**
 * The app wallet's keypair from whatever PI_WALLET_SEED holds.
 * A 24-word Pi passphrase is the normal case; an S… secret seed (what
 * stellar-sdk calls a secret) is accepted as well, because a developer may
 * have exported the wallet that way.
 * @param {string} text passphrase or S… seed
 * @returns {{publicKey:string, publicRaw:Buffer, sign:Function}}
 */
function keypairFromSeed(text) {
  const value = String(text || "").trim();
  if (!value) throw new Error("seed: empty");
  if (/^S[A-Z2-7]{55}$/i.test(value)) {
    return keypairFromRaw(rawFromSecret(value.toUpperCase()));
  }
  const words = value.split(/\s+/);
  if (words.length < 12) throw new Error("seed: not a passphrase or secret");
  return keypairFromRaw(deriveEd25519(mnemonicToSeed(value), PI_PATH));
}

/* --------------------------------------------------------------- XDR bits */
/* A tiny writer for the handful of XDR shapes a payment transaction uses.
   Everything is big-endian; arrays and opaque strings carry a uint32 length. */
function Writer() {
  const parts = [];
  return {
    u32: function (value) {
      const b = Buffer.alloc(4);
      b.writeUInt32BE(value >>> 0, 0);
      parts.push(b);
    },
    i64: function (value) {
      const b = Buffer.alloc(8);
      b.writeBigInt64BE(value, 0);
      parts.push(b);
    },
    u64: function (value) {
      const b = Buffer.alloc(8);
      b.writeBigUInt64BE(BigInt(value), 0);
      parts.push(b);
    },
    fixed: function (buf) { parts.push(Buffer.from(buf)); },
    opaque: function (buf) {          // opaque name<N> — length, then bytes, padded to 4
      const body = Buffer.from(buf);
      this.u32(body.length);
      parts.push(body);
      const pad = (4 - (body.length % 4)) % 4;
      if (pad) parts.push(Buffer.alloc(pad));
    },
    string: function (text) {          // string<N> — same wire shape as opaque
      this.opaque(Buffer.from(String(text), "utf8"));
    },
    bool: function (value) { this.u32(value ? 1 : 0); },
    toBuffer: function () { return Buffer.concat(parts); }
  };
}

/* MuxedAccount for a plain ed25519 account. */
function writeAccount(w, raw) {
  w.u32(0);            // KEY_TYPE_ED25519
  w.fixed(raw);
}

const ENVELOPE_TYPE_TX = 2;
const PRECOND_NONE = 0;
const PRECOND_TIME = 1;

/**
 * Build and sign one native Payment in a TransactionV1Envelope.
 *
 * @param {{
 *   source: {publicRaw:Buffer, sign:Function},
 *   sequence: string|bigint|number,   // the account's current sequence
 *   fee: number,                      // stroops for the whole transaction
 *   destination: string,              // G… address from the Pi payment
 *   amount: number,                   // Pi, e.g. 0.01
 *   memoText?: string,                // the Pi payment identifier (≤28 bytes)
 *   passphrase: string,               // "Pi Testnet" | "Pi Network"
 *   minTime?: number,                 // seconds; 0 keeps it open from the start
 *   maxTime?: number                  // seconds; the transaction's deadline
 * }} input
 * @returns {{envelope: string, hash: Buffer}} envelope = base64 for Horizon's `tx` field
 */
function buildPaymentEnvelope(input) {
  const source = input.source;
  if (!source || !Buffer.isBuffer(source.publicRaw) || typeof source.sign !== "function") {
    throw new Error("envelope: no source keypair");
  }
  const destination = rawFromAccountId(String(input.destination || ""));
  const stroops = amountToStroops(input.amount);
  const passphrase = String(input.passphrase || "Pi Testnet");
  const fee = Math.max(0, Math.floor(Number(input.fee) || 0));
  const sequence = BigInt(input.sequence || 0) + 1n;

  const memoText = input.memoText === undefined || input.memoText === null ? "" : String(input.memoText);
  const memoBytes = Buffer.from(memoText, "utf8");
  // MEMO_TEXT holds 28 bytes; a payment id that does not fit could not be
  // verified by Pi afterwards, so it is refused here rather than sent.
  if (memoBytes.length > 28) throw new Error("memo: text longer than 28 bytes");

  const minTime = Math.max(0, Math.floor(Number(input.minTime) || 0));
  const maxTime = Math.max(0, Math.floor(Number(input.maxTime) || 0));

  const tx = Writer();
  writeAccount(tx, source.publicRaw);          // sourceAccount
  tx.u32(fee);                                 // fee
  tx.i64(sequence);                            // seqNum
  if (minTime || maxTime) {                    // cond: Preconditions
    tx.u32(PRECOND_TIME);
    tx.u64(minTime);
    tx.u64(maxTime);
  } else {
    tx.u32(PRECOND_NONE);
  }
  if (memoBytes.length) {                      // memo
    tx.u32(1);                                 // MEMO_TEXT
    tx.opaque(memoBytes);
  } else {
    tx.u32(0);                                 // MEMO_NONE
  }
  tx.u32(1);                                   // operations: one
  tx.bool(false);                              // no per-operation source account (MuxedAccount*)
  tx.u32(1);                                   // OPERATION_TYPE_PAYMENT
  writeAccount(tx, destination);               // PaymentOp.destination
  tx.u32(0);                                   // Asset native
  tx.i64(stroops);                             // PaymentOp.amount
  tx.u32(0);                                   // ext: v0
  const txBytes = tx.toBuffer();

  const networkId = crypto.createHash("sha256").update(Buffer.from(passphrase, "utf8")).digest();
  const typed = Writer();
  typed.fixed(networkId);
  typed.u32(ENVELOPE_TYPE_TX);
  typed.fixed(txBytes);
  // The signature is over the transaction's hash — sha256 of the
  // TransactionSignaturePayload above — which is also the txid Horizon answers
  // with. (Stellar's own SDKs sign this 32-byte digest, and stellar-core
  // verifies it the same way.)
  const hash = crypto.createHash("sha256").update(typed.toBuffer()).digest();
  const signature = source.sign(hash);
  if (!Buffer.isBuffer(signature) || signature.length !== 64) throw new Error("signature: not ed25519");

  const envelope = Writer();
  envelope.u32(ENVELOPE_TYPE_TX);              // TransactionEnvelope: v1
  envelope.fixed(txBytes);                     // TransactionV1
  envelope.u32(1);                             // one DecoratedSignature
  envelope.fixed(source.publicRaw.subarray(28)); // hint = last 4 bytes
  envelope.u32(signature.length);              // Signature = opaque<64>
  envelope.fixed(signature);

  return { envelope: envelope.toBuffer().toString("base64"), hash: hash };
}

/* Pi carries at most 7 decimals (1 Pi = 10,000,000 stroops). */
function amountToStroops(value) {
  const n = Number(value);
  if (!isFinite(n) || n <= 0) throw new Error("amount: not a positive number");
  const stroops = Math.round(n * 10000000);
  if (stroops <= 0) throw new Error("amount: below one stroop");
  return BigInt(stroops);
}

function stroopsToPi(stroops) {
  return Number(stroops) / 10000000;
}

module.exports = {
  PI_PATH,
  base32Encode,
  base32Decode,
  crc16,
  accountIdFromRaw,
  rawFromAccountId,
  secretFromRaw,
  rawFromSecret,
  mnemonicToSeed,
  deriveEd25519,
  parsePath,
  keypairFromRaw,
  keypairFromSeed,
  buildPaymentEnvelope,
  amountToStroops,
  stroopsToPi
};
