"use client";

import { useEffect, useRef } from "react";

// Rangée de rayons qui défile au doigt : sur une page de rayon (/chaussures/nike),
// le rayon courant tombait hors de l'écran, à droite. On fait défiler la rangée
// jusqu'à lui à l'ouverture, sans toucher au défilement de la page.
export function ActiveChipInView() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const row = ref.current?.parentElement;
    const chip = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !chip) return;
    const padding = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    if (chip.offsetLeft + chip.offsetWidth > row.clientWidth) row.scrollLeft = chip.offsetLeft - padding;
  }, []);
  return <span ref={ref} hidden />;
}
