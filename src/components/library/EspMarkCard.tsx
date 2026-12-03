import Image from "next/image";

/** Simple ESP-style card face: the silver stag on navy. Used when no official shop or trailer image is available. */
export default function EspMarkCard({
  label,
  aspectClass = "aspect-[16/10]",
}: {
  label?: string;
  /** Override the default 16/10 face so a book stag can match a 3/4 cover. */
  aspectClass?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-[#0E2141] ${aspectClass}`}>
      <Image
        src="/brand/stag-navy.jpg"
        alt=""
        fill
        sizes="(max-width: 1024px) 50vw, 33vw"
        className="object-cover"
      />
      {label ? (
        <p className="absolute left-3 top-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A96A] sm:left-4 sm:top-4 sm:text-xs">
          {label}
        </p>
      ) : null}
    </div>
  );
}
