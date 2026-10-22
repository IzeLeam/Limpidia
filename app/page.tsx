import Link from "next/link";
import { getSession } from "@/lib/session";
import { SiteHeader, Logo } from "@/components/site-header";

const features = [
  { title: "Feature one", body: "Describe your first feature here." },
  { title: "Feature two", body: "Describe your second feature here." },
  { title: "Feature three", body: "Describe your third feature here." },
];

const plans = [
  { name: "Free", price: "$0", items: ["Free feature one", "Free feature two"] },
  { name: "Pro", price: "$19", items: ["Everything in Free", "Pro feature one", "Pro feature two"], featured: true },
];

export default async function Home() {
  const session = await getSession();
  const cta = session ? "/dashboard" : "/login?mode=signup";
  return (
    <>
      <SiteHeader user={session?.user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <section className="py-24 sm:py-32">
          <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            Your headline goes here.
          </h1>
          <p className="mt-6 max-w-md text-pretty text-lg text-muted">
            A short description of your product goes here.
          </p>
          <div className="mt-10 flex gap-3">
            <Link href={cta} className="btn btn-primary h-11 px-6">
              {session ? "Open dashboard" : "Get started"}
            </Link>
            <a href="#pricing" className="btn h-11 px-6">Pricing</a>
          </div>
        </section>

        <section className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="space-y-2 bg-background p-6">
              <h2 className="text-sm font-semibold">{f.title}</h2>
              <p className="text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </section>

        <section id="pricing" className="scroll-mt-14 py-24">
          <h2 className="text-3xl font-semibold tracking-tight">Pricing</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`card flex flex-col p-6 ${p.featured ? "border-foreground" : ""}`}
              >
                <h3 className="text-sm font-semibold">{p.name}</h3>
                <p className="mt-4 text-4xl font-semibold tracking-tight">
                  {p.price}
                  <span className="text-sm font-normal text-muted"> /month</span>
                </p>
                <ul className="mt-6 flex-1 space-y-2 text-sm text-muted">
                  {p.items.map((i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="size-1 rounded-full bg-foreground" aria-hidden />
                      {i}
                    </li>
                  ))}
                </ul>
                <Link
                  href={cta}
                  className={`btn mt-8 ${p.featured ? "btn-primary" : ""}`}
                >
                  {p.featured ? "Upgrade" : "Start free"}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6 text-sm text-muted">
          <Logo />
          <span>© {new Date().getFullYear()} Your SaaS</span>
        </div>
      </footer>
    </>
  );
}
