import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { shopProducts, shopSettings } from "@/lib/catalog";
import { toCard } from "@/lib/card";
import { CATALOG_PAGE_SIZE, catalogCategories, catalogPagePath, categorySlug, pageNumber } from "@/lib/shop-seo";
import { jsonLd, pageUrls, siteUrl } from "@/lib/site";
import { ActiveChipInView } from "./ActiveChipInView";
import { BoltIcon, FilterIcon } from "./icons";
import { ProductCard } from "./ProductCard";

async function readCatalog(category?: string, rawPage = "1") {
  const page = pageNumber(rawPage);
  if (!page) notFound();
  const [all, settings] = await Promise.all([shopProducts(), shopSettings()]);
  const categories = catalogCategories(all);
  const current = category ? categories.find((item) => item.slug === category) : undefined;
  if (category && !current) notFound();
  const products = current ? all.filter((product) => categorySlug(product.category) === current.slug) : all;
  const pages = Math.max(1, Math.ceil(products.length / CATALOG_PAGE_SIZE));
  if (page > pages) notFound();
  const base = current?.path ?? "/chaussures";
  return { categories, current, products, page, pages, base, settings };
}

export async function catalogMetadata(category?: string, rawPage = "1"): Promise<Metadata> {
  const { current, page, base } = await readCatalog(category, rawPage);
  const subject = current?.name ?? "Chaussures";
  return {
    ...pageUrls(catalogPagePath(base, page)),
    title: `${subject} à Antananarivo${page > 1 ? ` — page ${page}` : ""}`,
    description: `${subject} chez 261° WEAR, boutique en ligne à Tana, Madagascar. Prix en ariary, pointures et disponibilité par modèle. Commande sur WhatsApp.${page > 1 ? ` Page ${page}.` : ""}`,
  };
}

export async function ShopCatalog({ category, rawPage = "1", paginated = false }: { category?: string; rawPage?: string; paginated?: boolean }) {
  const { categories, current, products, page, pages, base, settings } = await readCatalog(category, rawPage);
  if (paginated && page === 1) permanentRedirect(base);
  const start = (page - 1) * CATALOG_PAGE_SIZE;
  const shown = products.slice(start, start + CATALOG_PAGE_SIZE);
  const title = current ? `${current.name} à Antananarivo` : "Chaussures en ligne à Antananarivo";
  const url = siteUrl();
  const breadcrumbs = [{ name: "Accueil", path: "/" }, { name: "Chaussures", path: "/chaussures" },
    ...(current ? [{ name: current.name, path: current.path }] : []),
    ...(page > 1 ? [{ name: `Page ${page}`, path: catalogPagePath(base, page) }] : [])];
  const structured = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: breadcrumbs.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: `${url}${item.path}` })) },
    // Schema.org counts the entire list when its items span multiple pages.
    { "@context": "https://schema.org", "@type": "ItemList", name: title, numberOfItems: products.length,
      itemListElement: shown.map((product, i) => ({ "@type": "ListItem", position: start + i + 1, name: product.name, url: `${url}/produit/${product.id}` })) },
  ];
  // A compact window keeps navigation small even with thousands of products.
  const numbered = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const count = products.length.toLocaleString("fr-FR");
  const plural = products.length > 1 ? "s" : "";
  const chip = "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      {/* Bandeau encre, dans la continuité de l'en-tête : titre Anton, compteur en étiquette citron
          penchée (comme #261Family), délais en une ligne. Le texte pour Google descend sous la grille. */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 pt-3 pb-8 sm:pt-5 sm:pb-12">
          <nav aria-label="Fil d’Ariane" className="flex flex-wrap gap-2 text-sm text-white/60">
            {breadcrumbs.map((item, i) => <span key={item.path}>{i > 0 && <span aria-hidden="true" className="mr-2">/</span>}<Link href={item.path} aria-current={i === breadcrumbs.length - 1 ? "page" : undefined} className="inline-block py-2 hover:text-white aria-[current=page]:text-white">{item.name}</Link></span>)}
          </nav>
          <h1 className="mt-3 sm:mt-5">
            <span className="font-display block text-[clamp(2.75rem,13vw,5.5rem)] leading-[0.95]">{current?.name ?? "Le catalogue"}</span>
            <span className="mt-2 block text-sm font-semibold text-white/70 sm:text-base">{current ? "à Antananarivo" : "Chaussures en ligne à Antananarivo"}{page > 1 ? ` — page ${page}` : ""}</span>
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="font-display inline-block -rotate-3 rounded-lg bg-accent px-3 py-1.5 text-xl leading-none text-ink sm:text-2xl">{count} paire{plural}</p>
            <p className="text-sm text-white/70">
              Sur commande {settings.deliveryMinDays}–{settings.deliveryMaxDays} j ·{" "}
              <Link href="/recherche?dispo=en_stock" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
                <BoltIcon size={14} />dispo de suite {settings.stockDeliveryMinDays}–{settings.stockDeliveryMaxDays} j
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Rayons sur une ligne qui défile au doigt (sur ordinateur, ils passent à la ligne) ; le rayon courant en citron. */}
      <nav aria-label="Catégories de chaussures" className="mx-auto max-w-6xl">
        <div className="no-scrollbar relative flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-4 md:flex-wrap md:overflow-visible">
          {[{ slug: "", path: "/chaussures", name: "Tout", count: 0 }, ...categories].map((item) => {
            const active = item.slug ? item.slug === current?.slug : !current;
            return (
              <Link key={item.path} href={item.path} aria-current={active ? "page" : undefined} className={`${chip} ${active ? "border-accent bg-accent text-ink" : "border-black/15 hover:border-ink/40"}`}>
                {item.name}
                {item.count > 0 && <span className={`text-xs font-medium tabular-nums ${active ? "text-ink/60" : "text-muted"}`}>{item.count.toLocaleString("fr-FR")}</span>}
              </Link>
            );
          })}
          <ActiveChipInView />
        </div>
      </nav>

      {/* Barre collée sous l'en-tête pendant le défilement (113 px sur téléphone, recherche comprise ; 65 px dès md). */}
      <div className="sticky top-[113px] z-20 border-y border-black/10 bg-paper md:top-[65px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <h2 className="font-display text-xl sm:text-2xl">{count} modèle{plural}</h2>
          <Link href={current ? `/recherche?cat=${encodeURIComponent(current.name)}` : "/recherche"} aria-label="Filtrer par pointure, prix ou disponibilité" className="btn-dark px-4 py-2">
            <FilterIcon size={16} />Filtrer
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:pb-14">
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((product, i) => <ProductCard key={product.id} product={toCard(product)} priority={i === 0} />)}
      </div>
      {!products.length && <p className="card mt-6 p-6">Le prochain catalogue arrive bientôt. <Link href="/contact" className="underline">Contacte-nous pour chercher une paire.</Link></p>}
      {pages > 1 && <nav aria-label="Pagination du catalogue" className="mt-10 flex flex-wrap items-center justify-center gap-2">
        {page > 1 && <Link rel="prev" href={catalogPagePath(base, page - 1)} className="rounded-full border border-black/15 px-4 py-3 text-sm">Précédente</Link>}
        {numbered.map((n) => <Link key={n} href={catalogPagePath(base, n)} aria-label={`Page ${n}`} aria-current={page === n ? "page" : undefined} className={`rounded-full border border-black/15 px-4 py-3 text-sm ${n === page ? "bg-ink text-white" : ""}`}>{n}</Link>)}
        {page < pages && <Link rel="next" href={catalogPagePath(base, page + 1)} className="rounded-full border border-black/15 px-4 py-3 text-sm">Suivante</Link>}
      </nav>}
      <div className="mt-12 max-w-3xl border-t border-black/10 pt-6 text-sm text-muted">
        <p>{current ? `${current.name} chez 261° WEAR, ` : "261° WEAR, "}boutique de chaussures en ligne à Antananarivo, Madagascar. Choisis ton modèle et ta pointure, commande sur WhatsApp et paie en ariary : livraison à Tana en {settings.deliveryMinDays} à {settings.deliveryMaxDays} jours sur commande, ou en {settings.stockDeliveryMinDays} à {settings.stockDeliveryMaxDays} jours pour les paires déjà en stock.</p>
        <p className="mt-3">Une question sur une paire ? <Link href="/contact" className="underline">Contacte la boutique</Link> ou consulte <Link href="/faq" className="underline">les questions fréquentes</Link>.</p>
      </div>
    </div>
    </>
  );
}
