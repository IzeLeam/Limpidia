import type { ComponentProps, ReactNode } from "react";

/** Layout shared by the screens that open the vault: a title, what is asked and why, then the fields. */
export function VaultForm({
  title,
  description,
  onSubmit,
  children,
}: {
  title: string;
  description: ReactNode;
  onSubmit: ComponentProps<"form">["onSubmit"];
  children: ReactNode;
}) {
  return (
    <section className="max-w-md" aria-labelledby="vault-title">
      <form onSubmit={onSubmit} className="space-y-3">
        <h2 id="vault-title" className="heading text-[22px]">
          {title}
        </h2>
        <p className="text-[15px] text-muted">{description}</p>
        {children}
      </form>
    </section>
  );
}
