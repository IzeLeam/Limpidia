import type { ReactNode } from "react";

/** One titled part of the account page. `id` ties the title to its section for screen readers. */
export function AccountSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-rule pt-5" aria-labelledby={id}>
      <h2 id={id} className="mb-2 heading text-[22px]">
        {title}
      </h2>
      {children}
    </section>
  );
}
