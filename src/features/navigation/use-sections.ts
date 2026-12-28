"use client";
import { usePathname } from "next/navigation";

// The sections of the tool: a new feature adds its line here.
// shortcut: a row of tabs holds six sections; beyond that, move to a column on the left
const SECTIONS = [
  { href: "/dossier", label: "Mon dossier" },
  { href: "/comparaisons", label: "Comparaisons" },
  { href: "/declaration", label: "Déclaration" },
];

/** The sections, with the one being visited marked as active. */
export function useSections() {
  const pathname = usePathname();
  return SECTIONS.map((section) => ({
    ...section,
    isActive: pathname === section.href || pathname.startsWith(`${section.href}/`),
  }));
}
