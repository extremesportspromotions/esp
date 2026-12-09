"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-4" autoComplete="off">
      <div>
        <label htmlFor="passphrase" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Passphrase
        </label>
        <div className="flex gap-2">
          <input
            id="passphrase"
            name="passphrase"
            type={show ? "text" : "password"}
            required
            maxLength={256}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-12 w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none focus:border-[#C9A96A] focus:ring-2 focus:ring-[#C9A96A]/40"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-pressed={show}
            className="min-h-12 min-w-16 shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <label htmlFor="keep" className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
        <input id="keep" name="keep" type="checkbox" className="h-6 w-6 shrink-0 accent-[#0E2141]" />
        <span>
          Keep me signed in on this phone
          <span className="block text-xs font-normal text-slate-600">30 days. Leave this off on a shared computer.</span>
        </span>
      </label>
      {state?.error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full rounded-lg bg-[#0E2141] px-4 text-base font-bold text-[#C9A96A] hover:bg-[#13305c] disabled:opacity-60"
      >
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
