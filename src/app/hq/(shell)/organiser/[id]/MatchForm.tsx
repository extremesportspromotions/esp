"use client";

import { useEffect, useRef, useState } from "react";
import type { MatchForm as Form } from "@/lib/hq/organiser";
import type { EmailTemplate, Templates } from "@/lib/hq/templates";
import { generateTemplatesAction, logTemplateCopiedAction, saveMatchAction } from "../actions";

/**
 * The match form. Saves itself a moment after each change (and on the Save button), so work can be paused
 * and picked up later. "Make the emails" builds plain text to copy. Nothing is ever sent from here.
 */

const field = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base disabled:bg-slate-50";
const label = "text-sm font-semibold text-slate-700";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function EmailBox({ id, which, title, t }: { id: string; which: "customer" | "club"; title: string; t: EmailTemplate }) {
  const [subject, setSubject] = useState(t.subject);
  const [body, setBody] = useState(t.body);
  const [done, setDone] = useState("");
  async function copy(part: "to" | "subject" | "body", text: string) {
    const ok = await copyText(text);
    setDone(ok ? `${part}:ok` : `${part}:fail`);
    if (ok) void logTemplateCopiedAction(id, which, part).catch(() => {});
    setTimeout(() => setDone(""), 2500);
  }
  const say = (part: string, idle: string) => (done === `${part}:ok` ? "Copied" : done === `${part}:fail` ? "Couldn't copy" : idle);
  return (
    <div className="mt-4 rounded-xl border border-[#0E2141]/20 bg-[#EEF1F5]" data-email={which}>
      <div className="px-3 pt-3">
        <h3 className="text-base font-extrabold text-[#0E2141]">{title}</h3>
        <p className="mt-1 break-words text-sm text-slate-700">
          To: <span className="font-semibold">{t.to || "no email on file"}</span>
        </p>
        <label className={`${label} mt-2 block`} htmlFor={`${which}-subject`}>Subject</label>
        <input id={`${which}-subject`} value={subject} onChange={(e) => setSubject(e.target.value)} className={field} />
        <label className={`${label} mt-2 block`} htmlFor={`${which}-body`}>Email (you can edit it before copying)</label>
        <textarea
          id={`${which}-body`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={14}
          className="max-h-[60vh] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-[15px] leading-snug"
        />
      </div>
      <div className="sticky bottom-0 grid grid-cols-3 gap-2 rounded-b-xl border-t border-[#0E2141]/10 bg-[#EEF1F5] p-3" aria-live="polite">
        <button
          type="button"
          onClick={() => copy("to", t.to)}
          disabled={!t.to}
          className="min-h-11 rounded-lg border border-[#0E2141]/30 bg-white px-2 text-sm font-bold text-[#0E2141] disabled:opacity-50"
        >
          {say("to", "Copy To")}
        </button>
        <button
          type="button"
          onClick={() => copy("subject", subject)}
          className="min-h-11 rounded-lg border border-[#0E2141]/30 bg-white px-2 text-sm font-bold text-[#0E2141]"
        >
          {say("subject", "Copy subject")}
        </button>
        <button type="button" onClick={() => copy("body", body)} className="min-h-11 rounded-lg bg-[#0E2141] px-2 text-sm font-bold text-[#C9A96A]">
          {say("body", "Copy email")}
        </button>
      </div>
    </div>
  );
}

export default function MatchForm({
  id,
  initial,
  editable,
  chosen,
  generatedAt,
}: {
  id: string;
  initial: Form;
  editable: boolean;
  chosen: string | null;
  generatedAt: string | null;
}) {
  const [form, setForm] = useState<Form>(initial);
  const [state, setState] = useState<"saved" | "dirty" | "saving" | "error">("saved");
  const [error, setError] = useState("");
  const [templates, setTemplates] = useState<Templates | null>(null);
  const [making, setMaking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(initial);
  const [made, setMade] = useState(0);

  async function save(pressed: boolean) {
    if (timer.current) clearTimeout(timer.current);
    setState("saving");
    try {
      const r = await saveMatchAction(id, latest.current, pressed);
      if (r.ok) {
        setState("saved");
        setError("");
      } else {
        setState("error");
        setError(r.error);
      }
    } catch {
      setState("error");
      setError("Couldn't save just now. Check your signal and press Save.");
    }
  }

  function set<K extends keyof Form>(k: K, v: Form[K]) {
    const next = { ...latest.current, [k]: v };
    latest.current = next;
    setForm(next);
    setState("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(false), 1200);
  }

  // Save straight away if the page is being hidden or closed with changes waiting.
  useEffect(() => {
    const flush = () => {
      if (document.visibilityState === "hidden" && timer.current) void save(false);
    };
    document.addEventListener("visibilitychange", flush);
    return () => document.removeEventListener("visibilitychange", flush);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function make() {
    if (timer.current) clearTimeout(timer.current);
    setMaking(true);
    setError("");
    try {
      const r = await generateTemplatesAction(id, latest.current);
      if (r.ok) {
        setTemplates(r.templates);
        setMade((n) => n + 1);
        setState("saved");
      } else setError(r.error);
    } catch {
      setError("Couldn't make the emails just now. Try again.");
    } finally {
      setMaking(false);
    }
  }

  const text = (k: keyof Form, l: string, opts: { type?: string; auto?: string; inputMode?: "numeric" | "email" | "tel" } = {}) => (
    <div>
      <label className={label} htmlFor={`mf-${k}`}>{l}</label>
      <input
        id={`mf-${k}`}
        type={opts.type ?? "text"}
        inputMode={opts.inputMode}
        autoComplete="off"
        value={form[k] as string}
        disabled={!editable}
        onChange={(e) => set(k, e.target.value as Form[typeof k])}
        className={field}
      />
    </div>
  );
  const area = (k: keyof Form, l: string, hint?: string) => (
    <div>
      <label className={label} htmlFor={`mf-${k}`}>{l}</label>
      {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      <textarea
        id={`mf-${k}`}
        rows={3}
        value={form[k] as string}
        disabled={!editable}
        onChange={(e) => set(k, e.target.value as Form[typeof k])}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base disabled:bg-slate-50"
      />
    </div>
  );

  return (
    <div className="mt-2">
      <p className="text-sm text-slate-600">
        Filled from the booking. Changes here don&apos;t change the booking itself.
        {editable ? " It saves as you type, so you can stop and come back." : ""}
      </p>
      <div className="mt-3 grid gap-3">
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-extrabold uppercase tracking-wide text-[#C9A96A]">Customer</legend>
          {text("customerName", "Name")}
          {text("customerEmail", "Email", { type: "email", inputMode: "email" })}
          {text("customerPhone", "Phone", { type: "tel", inputMode: "tel" })}
          <label className="flex min-h-11 items-center gap-2 text-base text-slate-800">
            <input
              type="checkbox"
              checked={form.under18}
              disabled={!editable}
              onChange={(e) => set("under18", e.target.checked)}
              className="h-5 w-5"
            />
            Under 18 (emails go to the parent or guardian)
          </label>
          {form.under18 ? (
            <>
              {text("guardianName", "Parent or guardian name")}
              {text("guardianEmail", "Parent or guardian email", { type: "email", inputMode: "email" })}
              {text("guardianPhone", "Parent or guardian phone", { type: "tel", inputMode: "tel" })}
            </>
          ) : null}
        </fieldset>
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-extrabold uppercase tracking-wide text-[#C9A96A]">Booking</legend>
          <p className="text-base text-slate-800">
            Chosen: <span className="font-bold">{chosen ?? "not chosen yet"}</span>
          </p>
          <div className="grid grid-cols-[6rem_1fr] gap-3">
            {text("groupSize", "Group size", { inputMode: "numeric" })}
            {text("organisation", "Organisation")}
          </div>
          {text("dates", "Dates")}
          {text("location", "Area")}
          {text("level", "Level")}
          {area("specialRequirements", "Special requirements", "Goes into the club or coach email.")}
          {area("notes", "Private notes", "Only you see these. Never put in an email.")}
        </fieldset>
      </div>

      {editable ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600" aria-live="polite" data-save-state={state}>
            {state === "saving" ? "Saving…" : state === "dirty" ? "Not saved yet" : state === "error" ? "Not saved" : "All changes saved"}
          </p>
          <button
            type="button"
            onClick={() => void save(true)}
            className="min-h-11 rounded-lg border border-[#0E2141]/30 bg-white px-4 text-sm font-bold text-[#0E2141]"
          >
            Save
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">{error}</p> : null}

      <div className="mt-4 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => void make()}
          disabled={!chosen || making}
          className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#C9A96A] px-4 text-base font-bold text-[#0E2141] disabled:opacity-50"
        >
          {making ? "Making the emails…" : "Make the introduction emails"}
        </button>
        <p className="mt-1 text-sm text-slate-600">
          {chosen
            ? "Plain text for you to copy into your own email. Nothing is sent from HQ."
            : "Choose a club or coach from the shortlist first."}
          {generatedAt && !templates ? ` Last made ${generatedAt} (UK time).` : ""}
        </p>
        {templates ? (
          <>
            {templates.missing.length ? (
              <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
                <p className="font-bold">Fill these gaps before you send:</p>
                <ul className="mt-1 list-disc pl-5">
                  {templates.missing.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <EmailBox key={`c${made}`} id={id} which="customer" title={form.under18 ? "To the parent or guardian" : "To the customer"} t={templates.customer} />
            <EmailBox key={`k${made}`} id={id} which="club" title="To the club or coach" t={templates.club} />
          </>
        ) : null}
      </div>
    </div>
  );
}
