import { FormError } from "@/components/ui/form-field";

import type { Notice } from "./use-auth-request";

/** The outcome of the last request, or what brought the visitor here. */
export function AuthNotice({ notice }: { notice?: Notice }) {
  return (
    <FormError className={notice?.tone === "info" ? "text-muted" : undefined}>
      {notice?.text}
    </FormError>
  );
}
