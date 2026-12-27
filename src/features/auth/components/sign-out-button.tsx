"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/features/auth/auth-client";
import { oublier } from "@/features/vault/browser-key-store";

export function SignOutButton({ className }: { className: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await oublier(); // la clé des données ouverte dans ce navigateur
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Se déconnecter
    </button>
  );
}
