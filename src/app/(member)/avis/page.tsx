import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { requireSession } from "@/features/auth/session";
import { FeedbackForm } from "@/features/feedback/components/feedback-form";
import { feedbackEnabled } from "@/features/feedback/emails";

export const metadata = { title: "Donner mon avis" };

export default async function FeedbackPage() {
  await requireSession();
  if (!feedbackEnabled) redirect("/dossier");
  return (
    <>
      <PageHeader
        title="Donner mon avis"
        text="Un calcul qui semble faux, une question mal posée, une idée : tout est lu."
      />
      <FeedbackForm />
    </>
  );
}
