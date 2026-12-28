export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-2">
      <h1 className="heading text-[2.25rem]">{title}</h1>
      {subtitle && <p className="text-[15px] text-muted">{subtitle}</p>}
    </div>
  );
}
