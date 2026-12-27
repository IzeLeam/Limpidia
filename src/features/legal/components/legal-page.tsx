import { getSession } from "@/features/auth/session";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PiedDePage } from "@/components/layout/site-footer";

export async function PageLegale({ titre, children }: { titre: string; children: React.ReactNode }) {
  const session = await getSession();
  return (
    <>
      <SiteHeader user={session?.user} />
      <main className="cadre flex-1 pt-10 pb-24">
        <article className="legal">
          <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">{titre}</h1>
          {children}
        </article>
      </main>
      <PiedDePage />
    </>
  );
}
