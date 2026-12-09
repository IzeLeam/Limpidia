import Link from "next/link";
import { Logo } from "@/components/site-header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col px-6">
      <div className="flex h-14 items-center">
        <Logo />
      </div>
      <div className="mx-auto flex max-w-md flex-1 flex-col items-start justify-center pb-24">
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page doesn&apos;t exist</h1>
        <p className="mt-2 text-muted">The link may be incomplete, or the page was removed.</p>
        <Link href="/" className="btn mt-6">Back to home</Link>
      </div>
    </main>
  );
}
