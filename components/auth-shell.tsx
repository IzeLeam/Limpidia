import { Logo } from "@/components/site-header";
import { ThemeToggle } from "@/components/theme-toggle";

// Centered single-column layout shared by login / password pages
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col px-6">
      <div className="flex h-14 items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="mx-auto flex w-full max-w-sm flex-1 items-center pb-20">
        <div className="w-full space-y-6">{children}</div>
      </div>
    </main>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-1.5">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
    </div>
  );
}
