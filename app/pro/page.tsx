import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { hasActiveSubscription } from "@/lib/subscription";
import { SiteHeader } from "@/components/site-header";

export default async function Pro() {
  const { user } = await requireSession();
  if (!(await hasActiveSubscription())) redirect("/dashboard");
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Pro</h1>
        <p className="mt-3 text-muted">Welcome to your Pro workspace.</p>
      </main>
    </>
  );
}
