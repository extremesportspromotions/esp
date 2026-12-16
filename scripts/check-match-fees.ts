/**
 * Local check of the match fee maths. No Stripe, no database: run with  npx tsx scripts/check-match-fees.ts
 */
import assert from "node:assert/strict";
import { matchFeeCharge } from "../src/lib/matchFees";

const ok = (k: string, p?: unknown) => {
  const c = matchFeeCharge(k, p);
  if (!c.ok) throw new Error(k + " refused: " + c.reason);
  return c;
};
assert.equal(ok("experience-day").totalPence, 1999);
assert.equal(ok("become-qualified").totalPence, 1999);
assert.equal(ok("experience-day", 4).quantity, 1, "one-person fees ignore any count");
assert.equal(ok("corporate-teams", 3).totalPence, 5997);
assert.equal(ok("corporate-company", "3").totalPence, 5997);
assert.equal(ok("corporate-teams", 1).totalPence, 1999);
assert.equal(ok("corporate-teams", 5).totalPence, 9995);
for (const bad of [undefined, null, "", "abc", "2.5", 2.5, 0, -1, 51, "3; drop", { n: 3 }, [3]])
  assert.deepEqual(matchFeeCharge("corporate-teams", bad), { ok: false, reason: "people-required" }, String(bad));
// No 5-person limit any more (Matthew, 16 Dec 2026): 6 to 50 pay people x £19.99; 51 is refused.
assert.equal(ok("corporate-teams", 6).totalPence, 11994);
assert.equal(ok("corporate-company", 7).totalPence, 13993);
assert.equal(ok("corporate-teams", 20).totalPence, 39980);
assert.equal(ok("corporate-teams", 50).totalPence, 99950);
assert.deepEqual(matchFeeCharge("free", 1), { ok: false, reason: "unknown-fee" });
assert.deepEqual(matchFeeCharge("toString"), { ok: false, reason: "unknown-fee" });
console.log("match fee checks passed");
