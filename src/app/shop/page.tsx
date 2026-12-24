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
        <header className="relative isolate overflow-hidden text-center lg:flex lg:min-h-[82vh] lg:items-start lg:justify-center">
          {/*
            On phones the title sits on a cream band above the photo, so the
            logo and wording never overlap the couple at short viewport heights.
            From lg up, the wordmark stays overlaid on the sky as before.
          */}
          <div className="relative z-10 bg-[#FFFFFF] px-5 pb-5 pt-5 sm:pt-6 lg:absolute lg:inset-x-0 lg:top-0 lg:bg-transparent lg:pb-8 lg:pt-6 2xl:pt-4">
            <Image
              src="/brand/esp-logo-dark.png"
              alt="ESP Extreme Sports Promotions"
              width={1307}
              height={361}
              priority
              sizes="(max-width: 640px) 240px, 300px"
              className="mx-auto h-auto w-[240px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] sm:w-[300px] 2xl:w-[280px]"
            />
            <h1 className="font-serif mt-3 text-5xl font-medium leading-none text-[#0E2141] sm:text-6xl 2xl:text-5xl">
              ESP Shop
            </h1>
            <p className="mt-1 flex items-center justify-center gap-3 text-base leading-none tracking-[0.22em] text-[#0E2141] sm:text-lg sm:tracking-[0.25em] 2xl:text-base 2xl:tracking-[0.22em]">
              <span className="h-px w-8 bg-[#0E2141] sm:w-16" aria-hidden />
              OUTDOOR CLOTHING
              <span className="h-px w-8 bg-[#0E2141] sm:w-16" aria-hidden />
            </p>
          </div>

          {/* Soft gradient only behind the overlaid wordmark on larger screens. */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[12rem] bg-gradient-to-b from-[#FFFFFF]/80 via-[#FFFFFF]/40 to-transparent lg:block 2xl:h-[10rem]"
            aria-hidden
          />

          <div className="relative h-[min(62svh,36rem)] min-h-[22rem] w-full lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:min-h-full">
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
              className="hidden object-cover object-[center_12%] lg:block 2xl:hidden"
            />
            <Image
              src="/shop/r1/hero.webp"
              alt="A man and a woman wearing ESP Shop clothing in the British countryside"
              fill
              priority
              sizes="100vw"
              className="hidden object-cover object-top 2xl:block"
            />
          </div>
        </header>

        <ShopBrowser />
      </main>
      <Footer />
    </>
  );
}
