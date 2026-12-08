// Makes the value for the HQ_PASSPHRASE_HASH env var. Reads the passphrase from STDIN (never from the
// command line, so it stays out of shell history) and prints only the hash.
//   printf '%s' "$PASSPHRASE" | node scripts/hq-hash-passphrase.mjs
import { randomBytes, scrypt } from "node:crypto";

const N = 16384, r = 8, p = 1, LEN = 32;
let input = "";
for await (const chunk of process.stdin) input += chunk;
input = input.replace(/\r?\n$/, "");
if (input.length < 14) {
  console.error("Passphrase must be at least 14 characters.");
  process.exit(1);
}
const salt = randomBytes(16);
scrypt(input.normalize("NFKC"), salt, LEN, { N, r, p, maxmem: 128 * N * r * 2 }, (err, key) => {
  if (err) throw err;
  process.stdout.write(`scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${key.toString("base64url")}`);
});
