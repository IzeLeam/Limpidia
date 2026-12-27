import { getSession } from "@/features/auth/session";
import { SiteFooter } from "@/features/navigation/components/site-footer";
import { SiteHeader } from "@/features/navigation/components/site-header";

/** Public pages: home, pricing, legal notices. They adapt to a signed-in visitor. */
export default async function MarketingLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    <>
      <SiteHeader user={session?.user} />
      {children}
      <SiteFooter />
    </>
  );
}
