"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { oublier } from "@/lib/coffre-navigateur";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="btn btn-quiet h-10 px-3 font-medium text-muted hover:text-foreground"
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
