import { cn } from "@/lib/cn";

/** The small icons of the drawn browser. */
export const LineIcon = ({
  path,
  strokeWidth = 1.4,
  className,
}: {
  path: string;
  strokeWidth?: number;
  className?: string;
}) => (
  <svg
    viewBox="0 0 16 16"
    className={cn("size-4 flex-none", className)}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={path} />
  </svg>
);
