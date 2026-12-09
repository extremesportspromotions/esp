/**
 * Stage 4.1: keeps the public form's "Injuries or conditions" text out of the Organiser's match form
 * and the club or coach email draft. There is no consent record behind that text yet.
 * The public form joins its answers into the booking's notes as:
 *   <goal>
 *   Injuries or conditions: <what they typed>
 * The booking itself is not changed, so Matthew still sees "Notes from form" on the booking page.
 * Everything else (including the student's goal) is kept.
 */
export const HEALTH_PREFIX = "Injuries or conditions:";

export function withoutHealthLines(text: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trim().toLowerCase().startsWith(HEALTH_PREFIX.toLowerCase()));
  // The health answer is the last part of the notes and can run over several lines, so everything from it on is left out.
  return (start === -1 ? lines : lines.slice(0, start)).join("\n").trim();
}

/**
 * The health answer the public form joined into the booking's notes (everything from the
 * "Injuries or conditions:" line on, without the label). Empty if there isn't one.
 * Shown only inside HQ, in a folded private block. It is never used in an email.
 */
export function healthFromNotes(text: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trim().toLowerCase().startsWith(HEALTH_PREFIX.toLowerCase()));
  if (start === -1) return "";
  const first = lines[start].trim().slice(HEALTH_PREFIX.length).trim();
  return [first, ...lines.slice(start + 1)].join("\n").trim();
}
