/** Top of every page: its title on the left, its state and its actions on the right. */
export function PageHeader({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="heading text-4xl lg:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-prose text-lg text-pretty text-muted">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>}
    </div>
  );
}
