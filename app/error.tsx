"use client";
import Link from "next/link";

// Shown when a page throws at runtime; the error itself is logged by Next on the server
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-start justify-center px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-muted">This page couldn&apos;t be displayed. Your saved data is not affected.</p>
      <div className="mt-6 flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => retry()}>Try again</button>
        <Link href="/" className="btn">Home</Link>
      </div>
    </main>
  );
}
