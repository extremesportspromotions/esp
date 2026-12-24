import type { Metadata } from "next";
import Image from "next/image";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import ShopBrowser from "@/components/shop/ShopBrowser";

export const metadata: Metadata = {
  title: "ESP Shop | Extreme Sports Promotions",
  description: "ESP Shop outdoor clothing, and the equipment we'd start with.",
};

export default function ShopPage() {
  return (
    <>
      <TopBar active="shop" />
      <main id="main" className="flex-1 bg-[#FFFFFF] text-[#1A1A1A]">
        {/*
          Navy banner with the white official ESP logo and a white "Shop"
          heading, sitting above the hero photo on every screen size
          (Matthew, 24 Dec 2026, via Chief of Staff).
        */}
        <header className="bg-[#0E2141] px-5 pb-8 pt-10 text-center text-white sm:pb-10 sm:pt-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/esp-logo-light.png"
            alt="ESP Extreme Sports Promotions logo"
            width={1307}
            height={361}
            className="mx-auto block h-auto w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[520px]"
          />
          <h1 className="font-serif mt-4 text-5xl font-medium leading-none text-white sm:mt-5 sm:text-6xl">
            Shop
          </h1>
        </header>

        {/* Hero photo underneath the banner, shown at its own proportions so nothing is cropped. */}
        <div className="relative aspect-[680/655] w-full lg:aspect-[1280/840] 2xl:aspect-[1280/720]">
          <Image
            src="/shop/r1/hero-mobile.webp"
            alt="A man and a woman wearing ESP Shop clothing in the British countryside"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center lg:hidden"
          />
          <Image
            src="/shop/r1/hero-phone.webp"
            alt="A man and a woman wearing ESP Shop clothing in the British countryside"
            fill
            priority
            sizes="100vw"
            className="hidden object-cover object-center lg:block 2xl:hidden"
          />
          <Image
            src="/shop/r1/hero.webp"
            alt="A man and a woman wearing ESP Shop clothing in the British countryside"
            fill
            priority
            sizes="100vw"
            className="hidden object-cover object-center 2xl:block"
          />
        </div>

        <ShopBrowser />
      </main>
      <Footer />
    </>
  );
}
