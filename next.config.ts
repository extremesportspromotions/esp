import type { NextConfig } from "next";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const hide = spawnSync(join(root, "node_modules/.bin/tsx"), ["scripts/hide-unorderable.ts"], {
  cwd: root,
  stdio: "inherit",
  encoding: "utf8",
});
if (hide.status !== 0) {
  // Hiding colours must not fail the build; a script crash still leaves the last generated list in place.
  console.warn("Shop visibility check did not run; using the existing hide list.");
}


const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The homepage now shows the booking enquiry form again, which reads ?sport= and ?type=,
      // so /?sport=… and /?type=… stay on the homepage (enquiry removal prep, 16 Dec 2026).
      // /group-bookings has been removed; the old corporate page follows it to the Bookings homepage.
      // The enquiry page /find-a-coach has been removed; old addresses go to the homepage, which shows
      // How it works and the booking form. Query strings such as ?sport=<id> and ?fee=... are kept, so old
      // Book now links still preselect the sport; the browser keeps #enquire / #how-it-works.
      { source: "/find-a-coach", destination: "/", permanent: true },
      { source: "/find-a-coach/", destination: "/", permanent: true },
      { source: "/corporate-teams", destination: "/", permanent: true },
      { source: "/corporate-teams/", destination: "/", permanent: true },
      // Removed pages: /books, /films, /health (Xspeaks) and /group-bookings, with any sub-paths.
      { source: "/books", destination: "/", permanent: true },
      { source: "/books/:path*", destination: "/", permanent: true },
      { source: "/films", destination: "/", permanent: true },
      { source: "/films/:path*", destination: "/", permanent: true },
      { source: "/health", destination: "/", permanent: true },
      { source: "/health/:path*", destination: "/", permanent: true },
      { source: "/group-bookings", destination: "/", permanent: true },
      { source: "/group-bookings/:path*", destination: "/", permanent: true },
      // Extra shop addresses (older names, aliases and filtered views) are no longer separate pages;
      // each permanently redirects (308) to the matching linked shop section (Matthew, 16 Dec 2026 20:17).
      // /shop/bags and /shop/headwear were filtered views of Accessories; /shop/smartcasual of Men's.
      ...Object.entries({
        "/shop/men": "/shop/mens",
        "/shop/apparel": "/shop/mens",
        "/shop/denim": "/shop/mens",
        "/shop/all": "/shop/mens",
        "/shop/smartcasual": "/shop/mens",
        "/shop/smart-casual": "/shop/mens",
        "/shop/women": "/shop/womens",
        "/shop/equipment": "/shop/accessories",
        "/shop/gear": "/shop/accessories",
        "/shop/outerwear": "/shop/accessories",
        "/shop/bags": "/shop/accessories",
        "/shop/headwear": "/shop/accessories",
      }).flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `${source}/`, destination, permanent: true },
      ]),
    ];
  },
  async headers() {
    // Long-lived cache for static media. Any changed file must get a new filename.
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    // Private HQ: never indexed, never cached.
    const hqPrivate = ["/hq/:path*", "/api/hq/:path*"].map((source) => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Cache-Control", value: "no-store" },
      ],
    }));
    return [...hqPrivate, ...["sports", "carousel-clips", "shop", "brand", "health"].map((dir) => ({
      source: `/${dir}/:file(.*\\.(?:webp|png|jpe?g|svg|gif|avif|mp4|webm))`,
      headers: immutable,
    }))];
  },
  images: {
    loader: "custom",
    loaderFile: "./src/imageLoader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
