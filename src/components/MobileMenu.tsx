"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

export type NavLink = { href: string; label: string };

// Menu du téléphone : les liens de l'en-tête passent derrière un bouton burger,
// pour laisser le logo seul au centre. Le panneau se referme au changement de
// page, à Échap et au toucher en dehors.
export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [seenPath, setSeenPath] = useState(pathname);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  // Fermé dès qu'une autre page s'affiche (l'en-tête, lui, reste monté).
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={root} className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen((v) => !v)}
        className="relative -ml-2 grid size-11 place-items-center rounded-full hover:text-accent"
      >
        <span aria-hidden="true" className="relative block h-3.5 w-5">
          <span className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
          <span className={`absolute top-1.5 left-0 h-0.5 w-5 rounded-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
          <span className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
        </span>
      </button>
      <nav
        id={panelId}
        aria-label="Principal"
        hidden={!open}
        className="absolute inset-x-0 top-full border-t border-white/10 bg-ink shadow-[0_18px_30px_-18px_rgba(0,0,0,0.6)]"
      >
        <ul className="mx-auto max-w-6xl px-4 py-2">
          {links.map((l) => (
            <li key={l.href} className="border-b border-white/10 last:border-0">
              <Link
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="font-display flex items-center justify-between py-3.5 text-xl tracking-wide uppercase hover:text-accent aria-[current=page]:text-accent"
              >
                {l.label}
                <span aria-hidden="true" className="text-base text-white/40">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
