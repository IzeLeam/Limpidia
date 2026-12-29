import type { ReactNode } from "react";

/** One message and its button: what the card shows at a given moment. */
export function Step({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mt-5 text-center" aria-live="polite">
      <p key={title} className="animate-fade-in heading text-2xl">
        {title}
      </p>
      {detail && <p className="mt-2 animate-fade-in text-muted">{detail}</p>}
      {children && <div className="mt-5 animate-fade-in">{children}</div>}
    </div>
  );
}
