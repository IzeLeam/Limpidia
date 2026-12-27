import Link from "next/link";
import { siteConfig } from "@/config/site";

// Logotype de la charte (public/marque.svg), dans la couleur du texte
export function Logo({ className = "h-[30px]" }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name}, accueil`} className="inline-flex shrink-0 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage">
      <span className={`wordmark ${className}`} aria-hidden />
    </Link>
  );
}
