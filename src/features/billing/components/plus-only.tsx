import { Icon } from "@/components/ui/icon";

import { PreviewRow } from "./preview-list";

/** Stands in for a value that only the Plus plan shows, at the end of a PreviewRow. */
export function PlusOnly() {
  return (
    <span className="ml-auto inline-flex items-center gap-1.5 text-[14px] whitespace-nowrap text-muted">
      <Icon name="security" className="size-4 text-copper" />
      Avec Plus
    </span>
  );
}

/** The last rows of a PreviewList: labels blurred, lock in clear. Decorative, so hidden from screen readers. */
export function BlurredRows({ labels }: { labels: string[] }) {
  return labels.map((label) => (
    <PreviewRow key={label} label={label} isBlurred>
      <PlusOnly />
    </PreviewRow>
  ));
}
