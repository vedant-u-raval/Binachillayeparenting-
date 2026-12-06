// Standalone check for your Razorpay TEST setup. Run with: npm run test:razorpay
// It never prints your secret, your full key id, or any request headers.

import { createHmac, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import Razorpay from "razorpay";

const root = process.cwd();
const envPath = path.join(root, ".env.local");
// Live mode is opt-in: `npm run test:razorpay -- --live`. It creates a real Rs 1 order in your live account.
const LIVE = process.argv.includes("--live");

let failures = 0;
const pass = (label, extra = "") => console.log(`PASS  ${label}${extra ? ` (${extra})` : ""}`);
const fail = (label, fix) => {
  failures++;
  console.log(`FAIL  ${label}`);
  console.log(`      Fix: ${fix}`);
};
const section = (title) => console.log(`\n${title}`);

// ---------- load .env.local ----------
console.log("Razorpay TEST credentials check");
console.log("--------------------------------");

if (!existsSync(envPath)) {
  console.log("FAIL  .env.local was not found in the project root.");
  console.log("      Fix: create a file named .env.local next to package.json (copy .env.example).");
  console.log("\n1 check failed");
  process.exit(1);
}

// override:true so the file is what gets tested, even if the terminal has older values set.
dotenv.config({ path: envPath, override: true, quiet: true });

const KEY_ID_NAME = "NEXT_PUBLIC_RAZORPAY_KEY_ID";
const SECRET_NAME = "RAZORPAY_KEY_SECRET";
const TOKEN_NAME = "DOWNLOAD_TOKEN_SECRET";

// Raw lines, so we can spot quotes/spaces that dotenv silently cleans up.
const rawLines = readFileSync(envPath, "utf8").split("\n");
function rawLine(name) {
  const hits = [];
  rawLines.forEach((line, index) => {
    const clean = line.replace(/\r$/, "");
    if (new RegExp(`^\\s*(export\\s+)?${name}\\s*=`).test(clean)) hits.push({ n: index + 1, text: clean });
  });
  return hits;
}
const rawValue = (hit) => hit.text.slice(hit.text.indexOf("=") + 1);
const where = (name) => {
  const hits = rawLine(name);
  return hits.length ? `line ${hits.map((h) => h.n).join(" and ")} of .env.local` : `.env.local (add a line starting with ${name}=)`;
};

const keyId = process.env[KEY_ID_NAME] ?? "";
const secret = process.env[SECRET_NAME] ?? "";

console.log(`Key id prefix : ${keyId ? JSON.stringify(keyId.trim().slice(0, 9)) : "(empty)"}`);
console.log(`Secret length : ${secret.trim().length} characters`);

// ---------- a. present and not empty ----------
section("a. Variables exist");
let present = true;
for (const name of [KEY_ID_NAME, SECRET_NAME]) {
  if ((process.env[name] ?? "").trim() === "") {
    present = false;
    fail(`${name} is missing or empty`, `open ${where(name)} and paste the value after the = sign. Get it from Razorpay Dashboard > Account & Settings > API Keys (Test Mode on).`);
  } else {
    pass(`${name} is set`);
  }
}

// ---------- b. no stray spaces, quotes or newlines ----------
section("b. No stray spaces, quotes or newlines");
for (const name of [KEY_ID_NAME, SECRET_NAME]) {
  const hits = rawLine(name);
  if (hits.length === 0) {
    fail(`${name} has no line in .env.local`, `add a line like ${name}=your_value to .env.local.`);
    continue;
  }
  const problems = [];
  if (hits.length > 1) problems.push(`it appears on ${hits.length} lines (${hits.map((h) => h.n).join(", ")}), keep only one`);
  const value = rawValue(hits[0]);
  if (/^\s|\s$/.test(value)) problems.push("it has a space at the start or end");
  if (/^["'`]|["'`]$/.test(value.trim())) problems.push("it is wrapped in quote marks");
  if (/\\n|\\r|\r/.test(value)) problems.push("it contains a newline character");
  if (/\s/.test(value.trim())) problems.push("it has a space inside it");
  if (/\s#/.test(value)) problems.push("it has a # comment on the same line");
  if (problems.length) {
    fail(`${name}: ${problems.join("; ")}`, `edit ${where(name)} so it reads exactly ${name}=VALUE with no spaces, no quotes and nothing after the value.`);
  } else {
    pass(`${name} looks clean`);
  }
}

// ---------- c. TEST key ----------
section(LIVE ? "c. Key id is a LIVE key (--live mode)" : "c. Key id is a TEST key");
const id = keyId.trim();
let isTestKey = false;
if (LIVE) {
  if (id.startsWith("rzp_live_") && id.length > "rzp_live_".length + 5) {
    isTestKey = true; // reused below as "key is allowed to call the API"
    pass("The key id starts with rzp_live_ (live mode confirmed)");
  } else {
    fail(`--live was used but the key id does not start with rzp_live_`, `check ${where(KEY_ID_NAME)} holds the Live Key ID, or drop --live to test test keys.`);
  }
} else if (id.startsWith("rzp_live_")) {
  fail("The key id starts with rzp_live_", `this script tests TEST keys by default. To test live keys on purpose, run: npm run test:razorpay -- --live (this creates a real Rs 1 order). Or replace the value on ${where(KEY_ID_NAME)} with a test key.`);
} else if (id.startsWith("rzp_test_") && id.length > "rzp_test_".length + 5) {
  isTestKey = true;
  pass("The key id starts with rzp_test_");
} else {
  fail(`The key id does not look like a Razorpay test key (it should start with "rzp_test_")`, `check ${where(KEY_ID_NAME)}. Copy the "Key Id" from Dashboard > Account & Settings > API Keys with Test Mode on.`);
}

// ---------- d. secret sanity ----------
section("d. Secret looks plausible");
const sec = secret.trim();
if (sec === "") {
  fail("The secret is empty", `paste the Key Secret on ${where(SECRET_NAME)}. It is shown only once when you generate the key, so generate a new one if you lost it.`);
} else if (sec === id) {
  fail("The secret is the same as the key id", `${where(SECRET_NAME)} must hold the Key Secret, not the Key Id. They are two different values.`);
} else if (sec.length < 20) {
  fail(`The secret is only ${sec.length} characters (expected 20 or more)`, `${where(SECRET_NAME)} looks cut off or wrong. Generate a new Test Key and copy the whole secret.`);
} else {
  pass("The secret is different from the key id and long enough", `${sec.length} characters`);
}

// ---------- Razorpay API: create a test order ----------
const AMOUNT = LIVE ? 100 : 9900;
section(LIVE ? "Razorpay API: create a LIVE order (100 paise = Rs 1, INR)" : "Razorpay API: create a test order (9900 paise = Rs 99, INR)");
let apiOk = false;
if (!present || !id || !sec) {
  fail("Skipped: key id or secret is missing", "fix check a first.");
} else if (!isTestKey) {
  fail("Skipped: key type does not match the mode", LIVE ? "fix check c first. Live mode needs a rzp_live_ key." : "fix check c first. This script only talks to Razorpay with TEST keys.");
} else {
  try {
    const client = new Razorpay({ key_id: id, key_secret: sec });
    const order = await client.orders.create({ amount: AMOUNT, currency: "INR", receipt: `${LIVE ? "live" : "test"}_${Date.now()}` });
    apiOk = true;
    pass(`Razorpay accepted your keys and created a ${LIVE ? "live" : "test"} order`, `order id ${order.id}, status ${order.status}`);
  } catch (error) {
    const status = error?.statusCode;
    const description = error?.error?.description;
    if (status === undefined && !description) {
      const code = error?.code || error?.cause?.code || "unknown";
      fail(`Could not reach Razorpay (network error: ${code})`, "check your internet connection, VPN or firewall, then run the test again. This is not a problem with your keys.");
    } else {
      console.log(`      HTTP status : ${status}`);
      console.log(`      Razorpay says: ${description ?? "(no description)"}`);
      if (status === 401 || /authentication failed/i.test(description ?? "")) {
        fail("Razorpay rejected the keys (401, Authentication failed)", `the key id and secret do not belong together. Either one was copied wrongly, or they come from different modes or different key pairs. Generate a fresh Test Key and paste BOTH values again: ${where(KEY_ID_NAME)} and ${where(SECRET_NAME)}.`);
      } else if (status === 400) {
        fail(`Razorpay rejected the request (400): ${description ?? "bad request"}`, "the keys were accepted but the order details were not. If the message mentions amount, currency or your account, check your Razorpay account settings (a new account may still need to finish setup) or contact Razorpay support with that message.");
      } else {
        fail(`Razorpay returned an error (HTTP ${status ?? "unknown"})`, "wait a minute and try again. If it keeps happening, check status.razorpay.com or contact Razorpay support with the message above.");
      }
    }
  }
}

// ---------- signature logic ----------
section("Payment signature check (same logic the app uses in /api/verify-payment)");

// Copied from src/lib/server/crypto.ts and src/lib/server/razorpay.ts. Not imported, because those
// files are marked server-only and cannot run in plain Node.
const hmacHex = (key, data) => createHmac("sha256", key).update(data).digest("hex");
function safeEqual(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}
const isValidPaymentSignature = (key, orderId, paymentId, signature) =>
  safeEqual(hmacHex(key, `${orderId}|${paymentId}`), signature);

// Warn if the app's real code has drifted from the copy above.
try {
  const appSource = readFileSync(path.join(root, "src", "lib", "server", "razorpay.ts"), "utf8");
  if (!appSource.includes("hmacHex(keySecret(), `${orderId}|${paymentId}`)")) {
    fail("The app's signature code no longer matches the copy in this script", "update the copy in scripts/test-razorpay.mjs so this test checks what the app really does.");
  }
} catch {
  console.log("note  Could not read src/lib/server/razorpay.ts to confirm the logic still matches.");
}

if (!sec) {
  fail("Skipped: no secret to sign with", "fix check a first.");
} else {
  const fakeOrder = "order_TEST000000001";
  const fakePayment = "pay_TEST000000001";
  const good = createHmac("sha256", sec).update(`${fakeOrder}|${fakePayment}`).digest("hex");
  const wrong = good.replace(/^./, good[0] === "a" ? "b" : "a");

  if (isValidPaymentSignature(sec, fakeOrder, fakePayment, good)) pass("A correct signature is accepted");
  else fail("A correct signature was rejected", "this should never happen; the verification code in the app may have been changed.");

  if (!isValidPaymentSignature(sec, fakeOrder, fakePayment, wrong)) pass("A wrong signature is rejected");
  else fail("A wrong signature was accepted", "this is a security problem; the verification code in the app may have been changed.");

  if (!isValidPaymentSignature(sec, "order_OTHER00000001", fakePayment, good)) pass("A signature for a different order is rejected");
  else fail("A signature for a different order was accepted", "this is a security problem; the verification code in the app may have been changed.");
}

// ---------- DOWNLOAD_TOKEN_SECRET ----------
section("Download link secret");
const token = (process.env[TOKEN_NAME] ?? "").trim();
if (token.length >= 32) {
  pass(`${TOKEN_NAME} is set and long enough`, `${token.length} characters`);
} else if (token.length === 0) {
  fail(`${TOKEN_NAME} is missing or empty`, `on ${where(TOKEN_NAME)} add a long random value. Make one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`);
} else {
  fail(`${TOKEN_NAME} is only ${token.length} characters (needs 32 or more)`, `replace the value on ${where(TOKEN_NAME)} with a longer random one: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`);
}

// ---------- summary ----------
console.log("\n--------------------------------");
console.log(failures === 0 ? "All checks passed" : `${failures} check${failures === 1 ? "" : "s"} failed`);
void apiOk;
process.exit(failures === 0 ? 0 : 1);
