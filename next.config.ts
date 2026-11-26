import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.261wear.com" }], destination: "https://261wear.com/:path*", permanent: true }];
  },
  // Embedded Postgres used for local development only.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Fonts of the framed social photos, read from disk at request time.
  outputFileTracingIncludes: { "/api/studio": ["./src/assets/fonts/*.ttf"] },
  // Pas de `experimental.inlineCss` : la feuille Tailwind (75 Ko) était recopiée
  // dans chaque page, une fois en <style> et deux fois dans les données RSC. Une
  // fiche pesait ~500 Ko dont ~370 de CSS : chaque régénération coûtait ~60
  // écritures ISR sur Vercel (comptées par 8 Ko), et chaque navigation
  // retéléchargeait ce CSS. En fichier séparé, le navigateur le garde en cache.
};

export default nextConfig;
