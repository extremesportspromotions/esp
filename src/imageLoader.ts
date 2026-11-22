// Serve our own photos as they are (already sized webp) and ask Unsplash
// for the width needed, so Vercel's image allowance isn't used.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const u = new URL(src);
    u.searchParams.set("w", String(width));
    u.searchParams.set("q", String(quality ?? 75));
    u.searchParams.set("auto", "format");
    return u.toString();
  }
  return src;
}
