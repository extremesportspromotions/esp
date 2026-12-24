import Image from "next/image";

/** Official ESP logo (white wordmark) for navy shop tiles that have no product photo. */
export default function StagMark({ sizes = "160px" }: { sizes?: string }) {
  return <Image src="/brand/esp-logo-light.png" alt="" width={1307} height={361} sizes={sizes} className="h-auto w-[62%] select-none" draggable={false} />;
}
