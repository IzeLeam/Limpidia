import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/ui/logo";

// Connexion et mots de passe : panneau Encre de la charte à gauche (grands écrans), formulaire à droite
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-clip bg-[#0b3026] p-[clamp(2.5rem,4vw,4rem)] text-[#fcf7ed] lg:flex">
        <Logo className="h-9" />
        {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
        <img
          src="/watermark.svg"
          alt=""
          className="watermark absolute top-1/2 left-0 h-72 w-[180%] max-w-none -translate-y-1/2 opacity-30!"
        />
        <p className="relative max-w-[11ch] heading text-[clamp(3rem,4.6vw,4.75rem)] italic">
          Chaque euro s’explique.
        </p>
      </aside>
      <div className="flex flex-col px-6">
        <div className="flex h-20 items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 items-center pb-20">
          <div className="w-full space-y-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-2">
      <h1 className="heading text-[2.25rem]">{title}</h1>
      {subtitle && <p className="text-[15px] text-muted">{subtitle}</p>}
    </div>
  );
}
