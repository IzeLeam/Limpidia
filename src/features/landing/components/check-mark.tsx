import type { ComponentProps } from "react";

/** The length of the stroke: as an offset, it hides the whole mark, so that it can be drawn. */
const LENGTH = 14;

export function CheckMark({
  isDrawn = true,
  strokeWidth = 2,
  ...props
}: ComponentProps<"svg"> & { isDrawn?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={LENGTH}
      strokeDashoffset={isDrawn ? 0 : LENGTH}
      aria-hidden
      {...props}
    >
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}
