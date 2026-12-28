import { TextLink } from "@/components/ui/text-link";

import { AuthHeading } from "./auth-heading";

export function ExpiredResetLink() {
  return (
    <>
      <AuthHeading title="Lien expiré" />
      <p className="text-sm text-muted">
        <TextLink href="/forgot-password" variant="quiet">
          Demander un nouveau lien
        </TextLink>
      </p>
    </>
  );
}
