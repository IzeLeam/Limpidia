import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/site-header";
import { enabledProviders } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  const { next, mode } = await searchParams;
  // only allow same-origin relative redirects
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return (
    <main className="flex min-h-screen flex-col px-6">
      <div className="flex h-14 items-center">
        <Logo />
      </div>
      <div className="mx-auto flex w-full max-w-sm flex-1 items-center pb-20">
        <LoginForm
          next={safe}
          initialMode={mode === "signup" ? "signup" : "signin"}
          providers={enabledProviders}
        />
      </div>
    </main>
  );
}
