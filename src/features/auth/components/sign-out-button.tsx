"use client";
import { useRouter } from "next/navigation";

import { authClient } from "@/features/auth/auth-client";
import { forgetKeys } from "@/features/vault/browser-key-store";

export function SignOutButton({ className }: { className: string }) {
  const router = useRouter();

  async function signOut() {
    // First the data key opened in this browser: nobody must find it after the member has left
    await forgetKeys();
    const { error } = await authClient.signOut();
    if (error) return;
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className={className} onClick={signOut}>
      Se déconnecter
    </button>
  );
}
