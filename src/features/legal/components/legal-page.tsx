export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <main className="page-container flex-1 pt-10 pb-24">
        <article className="legal">
          <h1 className="heading text-[clamp(2.25rem,3.4vw,3rem)]">{title}</h1>
          {children}
        </article>
      </main>
    </>
  );
}
