"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { callerHash, requireOwner } from "@/lib/hq/auth";
import {
  BOOKING_STATUSES,
  HQ_SPORTS,
  STATUS_LABEL,
  addNote,
  getBooking,
  insertBooking,
  refreshPayments,
  setStatus,
  type BookingKind,
  type BookingStatus,
  type PaymentStatus,
} from "@/lib/hq/bookings";
import { logAction } from "@/lib/hq/log";
import { MATCH_FEE_PRICES } from "@/lib/matchFees";

const str = (f: FormData, k: string, max: number) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

export async function setStatusAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const status = str(formData, "status", 20) as BookingStatus;
  if (!BOOKING_STATUSES.includes(status) || !(await getBooking(id))) redirect("/hq");
  const old = await setStatus(id, status);
  if (old) {
    await logAction("booking_status_changed", await callerHash(), {
      card: "c1",
      entityType: "booking",
      entityId: id,
      detail: `${STATUS_LABEL[old]} → ${STATUS_LABEL[status]}`,
    });
  }
  revalidatePath("/hq");
  redirect(`/hq/bookings/${id}?saved=status`);
}

export async function addNoteAction(formData: FormData): Promise<void> {
  await requireOwner();
  const id = str(formData, "id", 40);
  const text = str(formData, "note", 2000);
  if (!(await getBooking(id))) redirect("/hq");
  if (!text) redirect(`/hq/bookings/${id}`);
  await addNote(id, text);
  await logAction("booking_note_added", await callerHash(), { card: "c1", entityType: "booking", entityId: id });
  redirect(`/hq/bookings/${id}?saved=note#notes`);
}

export async function refreshPaymentsAction(): Promise<void> {
  await requireOwner();
  let flag = "ok";
  try {
    const r = await refreshPayments(false);
    if (r.problem) flag = r.problem;
    await logAction("payments_refreshed", await callerHash(), { card: "c1", detail: `${r.checked} checked, ${r.nowPaid} now paid` });
  } catch {
    flag = "network";
  }
  redirect(`/hq?paid=${flag}#s1-inbox`);
}

export type AddState = { error: string } | null;

const PAYMENTS: PaymentStatus[] = ["pending", "paid", "quoted", "awaiting_link"];

export async function addBookingAction(_prev: AddState, formData: FormData): Promise<AddState> {
  await requireOwner();
  const name = str(formData, "name", 100);
  const email = str(formData, "email", 254);
  const phone = str(formData, "phone", 40);
  const sportId = str(formData, "sport", 40);
  const kind = str(formData, "kind", 20) as BookingKind;
  const feeKey = str(formData, "fee", 40);
  const pay = str(formData, "payment", 20) as PaymentStatus;
  const n = Number.parseInt(str(formData, "groupSize", 3), 10);
  if (!name) return { error: "Please add the customer's name." };
  if (!email && !phone) return { error: "Please add an email or a phone number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn't look right." };
  if (sportId && !HQ_SPORTS.some((s) => s.id === sportId)) return { error: "Please pick a sport from the list." };
  if (!["individual", "group", "corporate"].includes(kind)) return { error: "Please choose who it's for." };
  if (feeKey && !MATCH_FEE_PRICES[feeKey]) return { error: "Please pick a fee from the list." };
  if (!PAYMENTS.includes(pay)) return { error: "Please choose the payment state." };
  const ageBand = formData.get("under18") === "on" ? "under-18" : "";
  const ref = randomUUID();
  const id = await insertBooking({
    ref,
    source: "manual",
    kind,
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    sportId,
    feeKey,
    groupSize: kind !== "individual" && n >= 1 && n <= 50 ? n : null,
    organisation: kind !== "individual" ? str(formData, "organisation", 120) : "",
    bookerType: "",
    days: "",
    preferredDates: str(formData, "dates", 200),
    locationText: str(formData, "location", 120),
    travel: "",
    level: str(formData, "level", 40),
    notes: str(formData, "notes", 1500),
    ageBand,
    guardianName: ageBand ? str(formData, "guardianName", 100) : "",
    guardianPhone: ageBand ? str(formData, "guardianPhone", 40) : "",
    guardianEmail: ageBand ? str(formData, "guardianEmail", 254) : "",
    paymentStatus: pay,
    raw: {},
    isTest: process.env.VERCEL_ENV !== "production",
  });
  await logAction("booking_added", await callerHash(), { card: "c1", entityType: "booking", entityId: id ?? undefined });
  revalidatePath("/hq");
  redirect(id ? `/hq/bookings/${id}` : "/hq");
}
