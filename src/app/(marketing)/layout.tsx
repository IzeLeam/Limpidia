import { getSession } from "@/features/auth/session";
import { SiteFooter } from "@/features/navigation/components/site-footer";
import { SiteHeader } from "@/features/navigation/components/site-header";

/** Public pages: home, pricing, legal notices. They adapt to a signed-in visitor. */
export default async function MarketingLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    // The home page takes the banner's height off its first screen
    <div className="contents has-[[data-launch-banner]]:[--launch-banner-height:45px]">
      <SiteHeader user={session?.user} />
      {children}
      <SiteFooter />
    </div>
  );
}
