"use client";

import { usePathname } from "next/navigation";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { sports } from "@/data/sports";

type Status = "idle" | "sending" | "sent" | "error" | "invalid";

async function send(payload: Record<string, unknown>): Promise<{ ok: boolean; errors?: string[] }> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok === true, errors: data.errors };
  } catch {
    return { ok: false };
  }
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

const EMAIL_RE = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;

function fd(e: FormEvent<HTMLFormElement>) {
  return Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
}

function Message({ status, sent, dark }: { status: Status; sent: string; dark?: boolean }) {
  if (status === "sent") return <p role="status" data-form-status="sent" className={`text-sm font-semibold ${dark ? "text-white" : "text-[#1A1A1A]"}`}>{sent}</p>;
  if (status === "invalid") return <p role="alert" data-form-status="invalid" className={`text-sm ${dark ? "text-red-300" : "text-red-700"}`}>Please check the highlighted boxes and try again.</p>;
  if (status === "error") return <p role="alert" data-form-status="error" className={`text-sm ${dark ? "text-red-300" : "text-red-700"}`}>Sorry, that didn&apos;t send. Please try again, or email enquiries@extremesportspromotions.com.</p>;
  return null;
}

const lightInput = "w-full rounded-lg border border-[#1A1A1A]/20 bg-white px-3 py-2.5 text-base text-[#1A1A1A] placeholder:text-[#1A1A1A]/40 focus:border-accent focus:outline-none aria-[invalid=true]:border-red-600";

/** "Notify me at launch" email sign-up. */
export function LaunchSignup({ compact }: { compact?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [bad, setBad] = useState<string[]>([]);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = fd(e);
    const errs: string[] = [];
    if (!EMAIL_RE.test((v.email ?? "").trim())) errs.push("email");
    if (v.consent !== "on") errs.push("consent");
    setBad(errs);
    if (errs.length) return setStatus("invalid");
    setStatus("sending");
    const r = await send({ kind: "launch", email: v.email.trim(), consent: true, _honey: v._honey ?? "" });
    setStatus(r.ok ? "sent" : r.errors ? "invalid" : "error");
  }
  if (status === "sent") return <Message status="sent" sent="Thanks, you're on the list. We'll email you when we launch in March 2027." />;
  return (
    <form noValidate onSubmit={onSubmit} data-form="launch" className="relative flex flex-col gap-2">
      <Honeypot />
      <div className={`flex gap-2 ${compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row"}`}>
        <label className="sr-only" htmlFor={compact ? "launch-email-f" : "launch-email"}>Email address</label>
        <input id={compact ? "launch-email-f" : "launch-email"} name="email" type="email" autoComplete="email" placeholder="Your email address" aria-invalid={bad.includes("email")} className={lightInput} />
        <button type="submit" disabled={status === "sending"} className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0E2141] disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Notify me at launch"}
        </button>
      </div>
      <label className={`flex items-start gap-2 text-xs leading-relaxed text-[#1A1A1A]/70 ${bad.includes("consent") ? "text-red-700" : ""}`}>
        <input type="checkbox" name="consent" className="mt-0.5" aria-invalid={bad.includes("consent")} />
        <span>
          Email me when ESP launches in March 2027. I can unsubscribe at any time. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2">privacy notice</Link>.
        </span>
      </label>
      <Message status={status} sent="" />
    </form>
  );
}

/** Homepage block around the launch sign-up. */
export function LaunchSignupSection() {
  return (
    <section id="launch" className="border-t border-[#1A1A1A]/10 bg-white">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A] sm:text-3xl">Be first to hear when we launch in March 2027</h2>
        <p className="mt-2 text-base text-[#1A1A1A]/75">Leave your email and we&apos;ll tell you when coach matching opens. One email, no spam.</p>
        <div className="mt-5"><LaunchSignup /></div>
      </div>
    </section>
  );
}

const darkInput = "w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2.5 text-base text-white placeholder:text-white/45 focus:border-white focus:outline-none aria-[invalid=true]:border-red-400";

function Field({ label, children, dark }: { label: ReactNode; children: ReactNode; dark?: boolean }) {
  return (
    <label className={`flex flex-col gap-1 text-left text-sm font-semibold ${dark ? "text-white/85" : "text-[#1A1A1A]/80"}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

const URL_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,24}(:\d{1,5})?(\/[^\s]*)?$/i;
const PHONE_RE = /^[+\d][\d\s()-]{7,20}$/;
const FACILITIES = ["Centre", "Club venue", "Outdoor site", "Mobile / instructor only"];

function Req() {
  return <span className="font-normal text-[#1A1A1A]/55"> (required)</span>;
}
function Opt() {
  return <span className="font-normal text-[#1A1A1A]/55"> (optional)</span>;
}
function FieldError({ show, children }: { show: boolean; children: ReactNode }) {
  return show ? <span className="text-xs font-normal text-red-700">{children}</span> : null;
}

type QualRow = { name: string; body: string; level: string; expiry: string };
type ResultRow = { event: string; year: string; result: string };
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

/** Reads a file's first bytes: only real PDF, JPEG or PNG files pass (the server checks again). */
async function sniffFile(f: File): Promise<string | null> {
  const b = new Uint8Array(await f.slice(0, 8).arrayBuffer());
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return "application/pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
  return null;
}

const smallBtn = "rounded-lg border border-[#0E2141]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E2141] hover:border-[#0E2141] hover:bg-[#F7F7F7]";

const CLUB_STEPS = ["Your club and sport", "Location and website", "Qualifications and achievements", "Insurance and evidence", "Contact details and consent"] as const;
/** Which step of the club application form each checked field sits on. */
const CLUB_FIELD_STEP: Record<string, number> = { club: 1, sport: 1, facility: 1, location: 2, website: 2, insurance: 4, insurer: 4, years: 4, files: 4, name: 5, email: 5, phone: 5, authorised: 5, consent: 5 };
const clubInput = lightInput + " box-border min-w-0 max-w-full";

/** Promotions page: club and coach application form (corporate light card under Our vision). Matthew reviews each one by hand. */
export function ClubApplicationForm({ uploads = false }: { uploads?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [bad, setBad] = useState<string[]>([]);
  const [quals, setQuals] = useState<QualRow[]>([{ name: "", body: "", level: "", expiry: "" }]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [step, setStep] = useState(1);
  const formRef = useRef<HTMLFormElement>(null);
  const readValues = () => Object.fromEntries(new FormData(formRef.current!).entries()) as Record<string, string>;
  /** Same rules as the final check, limited to the fields on one step. */
  function stepErrors(n: number, v: Record<string, string>) {
    const t = (k: string) => (v[k] ?? "").trim();
    const errs: string[] = [];
    if (n === 1) {
      if (!t("club")) errs.push("club");
      if (!t("sport")) errs.push("sport");
    }
    if (n === 2) {
      if (!t("location")) errs.push("location");
      if (!URL_RE.test(t("website"))) errs.push("website");
    }
    if (n === 4) {
      if (!["Yes", "No"].includes(t("insurance"))) errs.push("insurance");
      if (t("years") && !/^\d{1,2}$/.test(t("years"))) errs.push("years");
    }
    return errs;
  }
  function goNext() {
    const errs = stepErrors(step, readValues());
    const keep = bad.filter((k) => CLUB_FIELD_STEP[k] !== step);
    setBad([...keep, ...errs]);
    if (errs.length) return setStatus("invalid");
    if (status === "invalid") setStatus("idle");
    setStep((x) => Math.min(CLUB_STEPS.length, x + 1));
  }
  function goBack() {
    if (status === "invalid") setStatus("idle");
    setStep((x) => Math.max(1, x - 1));
  }
  const setQ = (i: number, k: keyof QualRow, val: string) => setQuals((q) => q.map((r, j) => (j === i ? { ...r, [k]: val } : r)));
  const setR = (i: number, k: keyof ResultRow, val: string) => setResults((q) => q.map((r, j) => (j === i ? { ...r, [k]: val } : r)));
  async function pickFiles(list: FileList | null) {
    const next = [...files, ...Array.from(list ?? [])];
    if (next.length > MAX_FILES) return setFileError(`You can upload up to ${MAX_FILES} files.`);
    for (const f of next) {
      if (f.size > MAX_BYTES) return setFileError(`"${f.name}" is over 10 MB.`);
      if (!(await sniffFile(f))) return setFileError(`"${f.name}" isn't a PDF, JPG or PNG file.`);
    }
    setFileError("");
    setFiles(next);
  }
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = fd(e);
    const t = (k: string) => (v[k] ?? "").trim();
    const errs: string[] = [];
    for (const k of ["club", "name", "sport", "location"]) if (!t(k)) errs.push(k);
    if (!EMAIL_RE.test(t("email"))) errs.push("email");
    if (!URL_RE.test(t("website"))) errs.push("website");
    if (t("phone") && !PHONE_RE.test(t("phone"))) errs.push("phone");
    if (!["Yes", "No"].includes(t("insurance"))) errs.push("insurance");
    if (t("years") && !/^\d{1,2}$/.test(t("years"))) errs.push("years");
    if (v.authorised !== "on") errs.push("authorised");
    if (v.consent !== "on") errs.push("consent");
    setBad(errs);
    if (errs.length) {
      setStep(Math.min(...errs.map((k) => CLUB_FIELD_STEP[k] ?? CLUB_STEPS.length)));
      return setStatus("invalid");
    }
    setStatus("sending");
    let fileUrls: string[] = [];
    if (uploads && files.length) {
      try {
        const { uploadPresigned } = await import("@vercel/blob/client");
        fileUrls = await Promise.all(
          files.map(async (f) => {
            const type = (await sniffFile(f))!;
            const res = await uploadPresigned(`club-applications/${crypto.randomUUID()}.${EXT[type]}`, f, {
              access: "private",
              handleUploadUrl: "/api/club-upload",
              contentType: type,
            });
            return res.url;
          }),
        );
      } catch {
        setFileError("Sorry, the files didn't upload. Please try again, or send the form without them.");
        return setStatus("error");
      }
    }
    const r = await send({
      kind: "club-application",
      club: t("club"),
      name: t("name"),
      email: t("email"),
      sport: t("sport"),
      location: t("location"),
      website: t("website"),
      phone: t("phone"),
      facility: t("facility"),
      years: t("years"),
      qualifications: quals,
      achievements: t("achievements"),
      results,
      insurance: t("insurance"),
      insurer: t("insurer"),
      files: fileUrls,
      message: t("message"),
      authorised: true,
      consent: true,
      _honey: v._honey ?? "",
    });
    if (r.errors) {
      setBad(r.errors);
      setStep(Math.min(...r.errors.map((k) => CLUB_FIELD_STEP[k] ?? CLUB_STEPS.length)));
    }
    setStatus(r.ok ? "sent" : r.errors ? "invalid" : "error");
  }
  if (status === "sent")
    return (
      <div className="mt-6 rounded-lg border border-[#1A1A1A]/10 bg-[#F7F7F7] p-5">
        <Message status="sent" sent="Thanks, we've got your application. We'll read it and be in touch." />
      </div>
    );
  const has = (k: string) => bad.includes(k);
  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        // Enter key on an earlier step moves forward instead of sending.
        if (step !== CLUB_STEPS.length) {
          e.preventDefault();
          goNext();
          return;
        }
        onSubmit(e);
      }}
      data-form="club-application"
      onInput={(e) => {
        // Clear a field's error message once the visitor corrects it.
        const n = (e.target as HTMLInputElement).name;
        if (n && bad.includes(n)) {
          const left = bad.filter((k) => k !== n);
          setBad(left);
          if (!left.length && status === "invalid") setStatus("idle");
        }
      }}
      data-step={step}
      className="relative mt-6 grid w-full min-w-0 max-w-full grid-cols-1 gap-4 text-left sm:grid-cols-2 [&>*]:min-w-0"
    >
      <Honeypot />
      <div className="col-span-full min-w-0">
        <div className="flex items-center justify-between gap-3">
          <p id="club-apply-progress" className="text-sm font-semibold text-[#1A1A1A]/80" aria-live="polite">
            Step {step} of {CLUB_STEPS.length}
            <span className="ml-2 font-normal text-[#1A1A1A]/50">· {CLUB_STEPS[step - 1]}</span>
          </p>
          <p className="text-xs font-medium text-[#1A1A1A]/40" aria-hidden>{Math.round((step / CLUB_STEPS.length) * 100)}%</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1A1A1A]/10" role="progressbar" aria-valuemin={1} aria-valuemax={CLUB_STEPS.length} aria-valuenow={step} aria-labelledby="club-apply-progress">
          <div className="h-full rounded-full bg-[#0E2141] transition-all duration-300 ease-out" style={{ width: `${Math.round((step / CLUB_STEPS.length) * 100)}%` }} />
        </div>
      </div>
      <div data-club-step={1} hidden={step !== 1} className={step === 1 ? "contents" : "hidden"}>
      <Field label={<>Club or coach name<Req /></>}>
        <input name="club" autoComplete="organization" required aria-invalid={has("club")} className={clubInput} />
        <FieldError show={has("club")}>Please add the club or coach name.</FieldError>
      </Field>
      <Field label={<>Sport<Req /></>}>
        <select name="sport" defaultValue="" required aria-invalid={has("sport")} className={clubInput}>
          <option value="" disabled className="text-black">Choose a sport</option>
          {sports.map((s) => <option key={s.id} value={s.mapLabel ?? s.name} className="text-black">{s.mapLabel ?? s.name}</option>)}
          <option value="Other" className="text-black">Other</option>
        </select>
        <FieldError show={has("sport")}>Please choose a sport.</FieldError>
      </Field>
      <Field label={<>Facility type<Opt /></>}>
        <select name="facility" defaultValue="" className={clubInput}>
          <option value="" className="text-black">Choose one</option>
          {FACILITIES.map((f) => <option key={f} value={f} className="text-black">{f}</option>)}
        </select>
      </Field>
      </div>
      <div data-club-step={2} hidden={step !== 2} className={step === 2 ? "contents" : "hidden"}>
      <Field label={<>Town or region<Req /></>}>
        <input name="location" autoComplete="address-level2" required aria-invalid={has("location")} className={clubInput} />
        <FieldError show={has("location")}>Please add your town or region.</FieldError>
      </Field>
      <Field label={<>Website<Req /></>}>
        <input name="website" type="url" inputMode="url" autoComplete="url" placeholder="www.yourclub.com" required aria-invalid={has("website")} className={clubInput} />
        <FieldError show={has("website")}>Please add a website address, like www.yourclub.com.</FieldError>
      </Field>
      </div>
      <div data-club-step={3} hidden={step !== 3} className={step === 3 ? "contents" : "hidden"}>
        <fieldset className="col-span-full mt-2 grid min-w-0 grid-cols-1 gap-4 rounded-xl border border-[#1A1A1A]/10 bg-[#F7F7F7] p-4 sm:grid-cols-2 sm:p-5">
        <legend className="px-1 text-base font-bold text-[#0E2141]">Qualifications and experience</legend>
        <div className="sm:col-span-2 flex flex-col gap-3">
          <p className="text-sm font-semibold text-[#1A1A1A]/80">Coaching qualifications<Opt /></p>
          {quals.map((q, i) => (
            <div key={i} className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-[#1A1A1A]/10 bg-white p-3 sm:grid-cols-2" data-row="qualification">
              <Field label="Qualification name"><input value={q.name} onChange={(e) => setQ(i, "name", e.target.value)} maxLength={120} className={clubInput} /></Field>
              <Field label="Awarding body"><input value={q.body} onChange={(e) => setQ(i, "body", e.target.value)} maxLength={120} placeholder="e.g. BHPA, BSAC, BASI" className={clubInput} /></Field>
              <Field label="Level"><input value={q.level} onChange={(e) => setQ(i, "level", e.target.value)} maxLength={60} className={clubInput} /></Field>
              <Field label={<>Expiry date<Opt /></>}><input type="date" value={q.expiry} onChange={(e) => setQ(i, "expiry", e.target.value)} className={clubInput} /></Field>
              {quals.length > 1 && (
                <button type="button" onClick={() => setQuals((x) => x.filter((_, j) => j !== i))} className={`${smallBtn} justify-self-start`}>Remove this qualification</button>
              )}
            </div>
          ))}
          {quals.length < 10 && (
            <button type="button" onClick={() => setQuals((x) => [...x, { name: "", body: "", level: "", expiry: "" }])} className={`${smallBtn} self-start`}>+ Add another qualification</button>
          )}
        </div>
        <div className="sm:col-span-2">
          <Field label={<>Achievements and notes<Opt /></>}>
            <textarea name="achievements" rows={3} maxLength={1500} className={clubInput} />
          </Field>
        </div>
        <div className="sm:col-span-2 flex flex-col gap-3">
          {results.map((r, i) => (
            <div key={i} className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-[#1A1A1A]/10 bg-white p-3 sm:grid-cols-[2fr_1fr_1.5fr]" data-row="result">
              <Field label="Event"><input value={r.event} onChange={(e) => setR(i, "event", e.target.value)} maxLength={120} className={clubInput} /></Field>
              <Field label="Year"><input value={r.year} onChange={(e) => setR(i, "year", e.target.value)} inputMode="numeric" maxLength={4} className={clubInput} /></Field>
              <Field label="Result"><input value={r.result} onChange={(e) => setR(i, "result", e.target.value)} maxLength={120} className={clubInput} /></Field>
              <button type="button" onClick={() => setResults((x) => x.filter((_, j) => j !== i))} className={`${smallBtn} justify-self-start`}>Remove this result</button>
            </div>
          ))}
          {results.length < 10 && (
            <button type="button" onClick={() => setResults((x) => [...x, { event: "", year: "", result: "" }])} className={`${smallBtn} self-start`}>+ Add a competition result</button>
          )}
        </div>
      </fieldset>
      </div>
      <div data-club-step={4} hidden={step !== 4} className={step === 4 ? "contents" : "hidden"}>
        <fieldset className="col-span-full mt-2 grid min-w-0 grid-cols-1 gap-4 rounded-xl border border-[#1A1A1A]/10 bg-[#F7F7F7] p-4 sm:grid-cols-2 sm:p-5">
        <legend className="px-1 text-base font-bold text-[#0E2141]">Insurance and evidence</legend>
        <fieldset className="text-sm text-[#1A1A1A]/80">
          <legend className={`font-semibold ${has("insurance") ? "text-red-700" : ""}`}>Do you hold public liability insurance?<Req /></legend>
          <div className="mt-2 flex gap-5">
            {["Yes", "No"].map((o) => (
              <label key={o} className="flex items-center gap-1.5"><input type="radio" name="insurance" value={o} aria-invalid={has("insurance")} /> {o}</label>
            ))}
          </div>
          <FieldError show={has("insurance")}>Please choose yes or no.</FieldError>
        </fieldset>
        <Field label={<>Insurance provider<Opt /></>}><input name="insurer" maxLength={120} className={clubInput} /></Field>
        <Field label={<>Years coaching<Opt /></>}>
          <input name="years" type="number" min={0} max={80} inputMode="numeric" aria-invalid={has("years")} className={clubInput} />
          <FieldError show={has("years")}>Please enter a number of years.</FieldError>
        </Field>
        {uploads && (
          <div className="sm:col-span-2 flex flex-col gap-2 text-sm text-[#1A1A1A]/80" data-uploads>
            <p className="font-semibold">Evidence<Opt /></p>
            <p className="text-[#1A1A1A]/70">
              Uploading is optional, but evidence such as qualification certificates, insurance or competition results helps us review your application sooner. PDF,
              JPG or PNG, up to 5 files, 10 MB each. Only ESP can see them.
            </p>
            <p className="text-[#1A1A1A]/70">ESP checks all evidence by hand. Uploading it doesn&apos;t mean your club is approved or endorsed.</p>
            <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => { pickFiles(e.target.files); e.target.value = ""; }} className="block w-full min-w-0 max-w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#0E2141] file:px-4 file:py-2 file:font-semibold file:text-white" />
            {files.length > 0 && (
              <ul className="flex flex-col gap-1">
                {files.map((f, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 rounded border border-[#1A1A1A]/10 bg-white px-2 py-1">
                    <span className="truncate">{f.name} ({(f.size / 1024 / 1024).toFixed(1)} MB)</span>
                    <button type="button" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))} className="text-xs underline">Remove</button>
                  </li>
                ))}
              </ul>
            )}
            <FieldError show={!!fileError || has("files")}>{fileError || "One of the files couldn't be accepted. Please check it's a PDF, JPG or PNG under 10 MB."}</FieldError>
          </div>
        )}
      </fieldset>
      </div>
      <div data-club-step={5} hidden={step !== 5} className={step === 5 ? "contents" : "hidden"}>
      <Field label={<>Contact name<Req /></>}>
        <input name="name" autoComplete="name" required aria-invalid={has("name")} className={clubInput} />
        <FieldError show={has("name")}>Please add a contact name.</FieldError>
      </Field>
      <Field label={<>Email<Req /></>}>
        <input name="email" type="email" autoComplete="email" required aria-invalid={has("email")} className={clubInput} />
        <FieldError show={has("email")}>Please add a valid email address.</FieldError>
      </Field>
      <Field label={<>Phone<Opt /></>}>
        <input name="phone" type="tel" autoComplete="tel" aria-invalid={has("phone")} className={clubInput} />
        <FieldError show={has("phone")}>Please check the phone number.</FieldError>
      </Field>
      <div className="sm:col-span-2">
        <Field label={<>Short message<Opt /></>}>
          <textarea name="message" rows={4} maxLength={1500} placeholder="Tell us a little about your club or coaching, and whether you'd like to be listed, appear in a video, or both." className={clubInput} />
        </Field>
      </div>
      <div className="sm:col-span-2 flex flex-col gap-3 text-sm text-[#1A1A1A]/80">
        <label className={`flex items-start gap-2 ${has("authorised") ? "text-red-700" : ""}`}>
          <input type="checkbox" name="authorised" required className="mt-1" aria-invalid={has("authorised")} />
          <span>I&apos;m authorised to apply for this club. <Req /></span>
        </label>
        <label className={`flex items-start gap-2 ${has("consent") ? "text-red-700" : ""}`}>
          <input type="checkbox" name="consent" required className="mt-1" aria-invalid={has("consent")} />
          <span>
            I agree to ESP using these details as set out in the{" "}
            <Link href="/privacy" className="underline underline-offset-2">privacy notice</Link>. <Req />
          </span>
        </label>
      </div>
      </div>
      <div className="col-span-full flex flex-wrap items-center gap-3 border-t border-[#1A1A1A]/10 pt-5">
        {step > 1 && (
          <button type="button" onClick={goBack} className="inline-flex items-center justify-center rounded-lg border border-[#1A1A1A]/25 bg-[#1A1A1A]/5 px-6 py-3 text-sm font-semibold text-[#1A1A1A] transition hover:border-[#0E2141] hover:text-[#0E2141] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]">
            Back
          </button>
        )}
        <div className="ml-auto">
          {step < CLUB_STEPS.length ? (
            <button key="club-next" type="button" onClick={goNext} className="inline-flex items-center justify-center rounded-lg bg-[#0E2141] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1B3A6B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2141]">
              Next
            </button>
          ) : (
            <button key="club-send" type="submit" disabled={status === "sending"} className="inline-flex h-12 items-center justify-center rounded-lg bg-[#0E2141] px-8 text-[15px] font-semibold text-white transition hover:bg-[#1B3A6B] disabled:opacity-60">
              {status === "sending" ? "Sending…" : "Send application"}
            </button>
          )}
        </div>
      </div>
      <div className="col-span-full empty:hidden">
        <Message status={status === "invalid" || status === "error" ? status : "idle"} sent="" />
      </div>
    </form>
  );
}

/** Club finder: "Request a club be added". */
export function ClubRequest() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [bad, setBad] = useState<string[]>([]);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = fd(e);
    const errs: string[] = [];
    if (!(v.club ?? "").trim()) errs.push("club");
    if (!(v.location ?? "").trim()) errs.push("location");
    if ((v.email ?? "").trim() && !EMAIL_RE.test(v.email.trim())) errs.push("email");
    setBad(errs);
    if (errs.length) return setStatus("invalid");
    setStatus("sending");
    const r = await send({ kind: "club-request", club: v.club, sport: v.sport, location: v.location, website: v.website, email: (v.email ?? "").trim(), _honey: v._honey ?? "" });
    setStatus(r.ok ? "sent" : r.errors ? "invalid" : "error");
  }
  return (
    <div className="mt-4 text-sm">
      <button type="button" data-club-request onClick={() => setOpen((o) => !o)} aria-expanded={open} className="font-semibold text-accent underline-offset-2 hover:underline">
        Request a club be added
      </button>
      {open && (status === "sent" ? (
        <div className="mt-3"><Message status="sent" sent="Thanks. We'll look into that club and add it if it fits." /></div>
      ) : (
        <form noValidate onSubmit={onSubmit} data-form="club-request" className="relative mt-3 grid gap-3 rounded-xl border border-[#1A1A1A]/10 bg-white p-4 sm:grid-cols-2">
          <Honeypot />
          <Field label="Club name"><input name="club" aria-invalid={bad.includes("club")} className={lightInput} /></Field>
          <Field label="Sport">
            <select name="sport" defaultValue="" className={lightInput}>
              <option value="">Choose a sport</option>
              {sports.map((s) => <option key={s.id} value={s.mapLabel ?? s.name}>{s.mapLabel ?? s.name}</option>)}
            </select>
          </Field>
          <Field label="Town or city"><input name="location" aria-invalid={bad.includes("location")} className={lightInput} /></Field>
          <Field label="Club website (optional)"><input name="website" type="url" className={lightInput} /></Field>
          <Field label="Your email (optional)"><input name="email" type="email" aria-invalid={bad.includes("email")} className={lightInput} /></Field>
          <div className="flex flex-col justify-end gap-2">
            <button type="submit" disabled={status === "sending"} className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0E2141] disabled:opacity-60">
              {status === "sending" ? "Sending…" : "Send request"}
            </button>
          </div>
          <div className="sm:col-span-2"><Message status={status} sent="" /></div>
        </form>
      ))}
    </div>
  );
}

/** Footer launch sign-up. Hidden on the homepage, which has its own launch section. */
export function FooterLaunchSignup() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <div className="max-w-md">
      <p className="mb-2 font-semibold text-[#1A1A1A]/70">Notify me at launch (March 2027)</p>
      <LaunchSignup compact />
    </div>
  );
}
