import type { Metadata } from "next";

import { requireSession } from "@/features/auth/session";
import { SiteHeader } from "@/features/navigation/components/site-header";

export const metadata: Metadata = { robots: { index: false } };

/** Signed-in pages. Each page still calls requireSession: a layout is not rendered again on navigation. */
export default async function MemberLayout({ children }: LayoutProps<"/">) {
  const { user } = await requireSession();
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">{children}</main>
    </>
  );
}
