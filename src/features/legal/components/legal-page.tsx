import { getSession } from "@/features/auth/session";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export async function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const session = await getSession();
  return (
    <>
      <SiteHeader user={session?.user} />
      <main className="page-container flex-1 pt-10 pb-24">
        <article className="legal">
          <h1 className="heading text-[clamp(2.25rem,3.4vw,3rem)]">{title}</h1>
          {children}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
