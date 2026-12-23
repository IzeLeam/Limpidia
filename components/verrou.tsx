import Link from "next/link";

// À la place d'une fonction réservée à ceux qui ont débloqué la saison
export function Verrou({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <p className="max-w-[52ch] text-[17px]">{children}</p>
      <Link href="/saison" className="btn btn-primary">Débloquer la saison</Link>
    </div>
  );
}
