import Link from "next/link";
import { Suspense } from "react";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Logo } from "@/components/Logo";
import { MobileMenu, type NavLink } from "@/components/MobileMenu";
import { SearchBox } from "@/components/SearchBox";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SocialLinks } from "@/components/SocialLinks";
import { popularCategories, shopSettings } from "@/lib/catalog";
import { waLink } from "@/lib/orders-shared";
import { catalogCategories, shopIdentity } from "@/lib/shop-seo";
import { shopProducts } from "@/lib/catalog";
import { jsonLd } from "@/lib/site";

// Shop pages without visitor-specific data are served from the cache: rebuilt
// after a back-office change, and once a day (date-based badges count in days).
export const revalidate = 86400;

const NAV: NavLink[] = [
  { href: "/chaussures", label: "Catalogue" },
  { href: "/contact", label: "Contact" },
  { href: "/suivi", label: "Suivi" },
  { href: "/guide-des-tailles", label: "Tailles" },
];

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [settings, popular, products] = await Promise.all([shopSettings(), popularCategories(), shopProducts()]);
  const categories = catalogCategories(products);
  const wa = waLink(settings.whatsapp, "Bonjour 261 WEAR ! J'ai une question :");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(shopIdentity(settings)) }} />
      <SmoothScroll />
      <div className="bg-accent px-4 py-2 text-center text-xs font-semibold tracking-wide text-ink uppercase">
        Sur commande en {settings.deliveryMinDays}–{settings.deliveryMaxDays} j · Disponible de suite en {settings.stockDeliveryMinDays}–{settings.stockDeliveryMaxDays} j à Tana
      </div>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink text-white">
        {/* Téléphone : burger | logo centré | case vide de même largeur (le logo tombe pile au milieu),
            recherche en dessous. À partir de md : logo, recherche, liens sur une ligne. */}
        <div className="mx-auto grid max-w-6xl grid-cols-[2.75rem_1fr_2.75rem] items-center gap-y-2 px-4 py-2 md:flex md:gap-x-6 md:py-2.5">
          <MobileMenu links={NAV} />
          <Logo className="justify-self-center md:justify-self-auto" />
          <span aria-hidden="true" className="md:hidden" />
          <div className="col-span-3 md:flex-1">
            <Suspense fallback={<div className="h-11 rounded-full bg-white" aria-hidden="true" />}>
              <SearchBox popular={popular} />
            </Suspense>
          </div>
          <nav aria-label="Principal" className="hidden items-center gap-1 text-sm font-medium md:flex">
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className={`rounded-full px-3 py-2 hover:text-accent ${l.href === "/guide-des-tailles" ? "hidden lg:block" : ""}`}>{l.label}</Link>
            ))}
          </nav>
        </div>
      </header>
      {/* min-h-svh keeps the footer below the fold while a page streams in (no layout shift). */}
      <main className="min-h-svh flex-1">{children}</main>
      <footer className="bg-ink text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo className="text-white" />
            <p className="mt-3 text-sm">261° WEAR, boutique de chaussures en ligne à Antananarivo, Madagascar. Sur commande ou disponibles de suite, livrées à Tana.</p>
            <Link href="/a-propos" className="mt-3 inline-block py-2 text-sm underline">Découvrir la boutique</Link>
          </div>
          <nav aria-label="Boutique" className="flex flex-col text-sm [&_a]:py-1.5">
            <p className="mb-1 text-xs font-semibold tracking-wide text-white uppercase">Boutique</p>
            <Link href="/recherche?tri=nouveautes" className="hover:text-white">Nouveautés</Link>
            <Link href="/recherche?dispo=en_stock" className="hover:text-white">Disponible de suite</Link>
            <Link href="/chaussures" className="hover:text-white">Tout le catalogue</Link>
            {categories.map((category) => <Link key={category.slug} href={category.path} className="hover:text-white">{category.name}</Link>)}
          </nav>
          <nav aria-label="Aide" className="flex flex-col text-sm [&_a]:py-1.5">
            <p className="mb-1 text-xs font-semibold tracking-wide text-white uppercase">Aide</p>
            <Link href="/suivi" className="hover:text-white">Suivre ma commande</Link>
            <Link href="/guide-des-tailles" className="hover:text-white">Guide des tailles</Link>
            <Link href="/faq" className="hover:text-white">Questions fréquentes</Link>
            <Link href="/contact" className="hover:text-white">Contacter la boutique</Link>
            <Link href="/cgv" className="hover:text-white">Conditions générales de vente</Link>
          </nav>
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wide text-white uppercase">Suis-nous</p>
            <SocialLinks
              facebookUrl={settings.facebookUrl}
              instagramUrl={settings.instagramUrl}
              tiktokUrl={settings.tiktokUrl}
              whatsappHref={wa}
            />
            <p className="mt-3 text-sm">Drops, nouveautés et retours en stock en avant-première.</p>
            <p className="font-display mt-5 inline-block -rotate-3 rounded-lg bg-accent px-3 py-1.5 text-xl leading-none text-ink">#261Family</p>
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs">© {new Date().getFullYear()} 261° WEAR · Antananarivo, Madagascar</p>
      </footer>
      <FloatingWhatsApp href={wa} />
    </>
  );
}
