/** What a plan contains, one tick per line. */
export function FeatureList({ list }: { list: string[] }) {
  return (
    <ul className="mt-6 grid gap-3 text-lg leading-snug">
      {list.map((feature) => (
        <li key={feature} className="flex gap-3">
          <svg
            viewBox="0 0 16 16"
            className="mt-1 size-4 flex-none fill-none stroke-copper stroke-2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m3 8.5 3.2 3.2L13 4.8" />
          </svg>
          {feature}
        </li>
      ))}
    </ul>
  );
}
