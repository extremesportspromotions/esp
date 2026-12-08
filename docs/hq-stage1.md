# ESP HQ, Stage 1 (shell and sign-in)

- Routes: `/hq/login` (the only page a signed-out visitor can see), `/hq` (Card 1), `/hq/activity`. Everything else under `/hq` and `/api/hq` is a plain 404 when signed out.
- If `HQ_PASSPHRASE_HASH` or `HQ_SESSION_SECRET` is missing, **every** HQ route is a 404 (including the login page). Production stays dark until both are set.
- Env vars (names only): `HQ_PASSPHRASE_HASH` (scrypt hash, made with `scripts/hq-hash-passphrase.mjs`), `HQ_SESSION_SECRET` (random, 32+ characters). Never commit values.
- Make a hash: `printf '%s' "the passphrase" | node scripts/hq-hash-passphrase.mjs`
- Sign everyone out at once: change `HQ_SESSION_SECRET` and redeploy.
- Interim (replaced when the database is added): signed stateless session cookie (12 hours, no idle timeout, no per-session revoke), in-memory failed-attempt counter, action log in Vercel runtime logs + instance memory.
- Auth is checked in server code on every page and server action (`requireOwner()` in `src/lib/hq/auth.ts`). There is no `proxy.ts`, so the public site is untouched.
