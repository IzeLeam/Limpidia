"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { oublier } from "@/lib/coffre-navigateur";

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
