/** CV Bank tags: plain data with no server code, so client screens (the CV Library) can use it too. */
export type CvTag = "preferred" | "verified" | "available" | "do_not_use";
export const TAGS: CvTag[] = ["preferred", "verified", "available", "do_not_use"];
export const TAG_LABEL: Record<CvTag, string> = {
  preferred: "Preferred",
  verified: "Verified",
  available: "Available",
  do_not_use: "Do Not Use",
};
export const TAG_STYLE: Record<CvTag, string> = {
  preferred: "border-[#C9A96A] bg-[#C9A96A] text-[#0E2141]",
  verified: "border-[#0E2141] bg-[#0E2141] text-white",
  available: "border-emerald-300 bg-emerald-100 text-emerald-900",
  do_not_use: "border-red-300 bg-red-100 text-red-900",
};
