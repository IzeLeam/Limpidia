import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/features/auth/auth-client";
import type { SocialProvider } from "@/features/auth/social-providers";

import type { AuthRequest } from "./use-auth-request";

// Official marks: Google's multicolor "G" (required as is by its branding guidelines), GitHub's in the text color
const PROVIDERS: Record<SocialProvider, { label: string; mark: ReactNode }> = {
  google: {
    label: "Google",
    mark: (
      <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden>
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
    ),
  },
  github: {
    label: "GitHub",
    mark: (
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
        <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    ),
  },
};

/** One button per provider set up on the server, above the email form. Nothing without a provider. */
export function SocialSignIn({
  providers,
  next,
  request,
}: {
  providers: SocialProvider[];
  /** Where to land once signed in. */
  next: string;
  request: AuthRequest;
}) {
  if (!providers.length) return null;

  async function signInWith(provider: SocialProvider) {
    request.setNotice(undefined);
    request.setPending(true);
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: next,
      errorCallbackURL: "/login",
    });
    // on success the browser is already navigating to the provider: the buttons stay disabled
    if (!error) return;
    request.setPending(false);
    request.showError(error);
  }

  return (
    <>
      <div className="grid gap-3">
        {providers.map((provider) => (
          <Button
            key={provider}
            type="button"
            disabled={request.pending}
            onClick={() => signInWith(provider)}
          >
            {PROVIDERS[provider].mark}
            Continuer avec {PROVIDERS[provider].label}
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-rule" />
        ou
        <span className="h-px flex-1 bg-rule" />
      </div>
    </>
  );
}
