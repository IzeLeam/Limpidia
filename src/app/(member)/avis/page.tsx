import { redirect } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { feedbackEnabled } from "@/features/billing/emails";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PageHeader } from "@/components/layout/page-header";
import { FeedbackForm } from "@/features/feedback/components/feedback-form";

export const metadata = { title: "Donner mon avis" };

export default async function FeedbackPage() {
  const { user } = await requireSession();
  if (!feedbackEnabled) redirect("/dossier");
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">
        <PageHeader title="Donner mon avis" text="Un calcul qui semble faux, une question mal posée, une idée : tout est lu." />
        <FeedbackForm />
      </main>
    </>
  );
}
