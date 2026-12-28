export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-2">
      <h1 className="heading text-4xl">{title}</h1>
      {subtitle && <p className="text-base text-muted">{subtitle}</p>}
    </div>
  );
}
