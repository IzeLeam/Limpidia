import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const INLINE =
  "relative before:absolute before:top-4 before:right-full before:border-[7px] before:border-l-0 before:border-transparent before:border-r-sage-wash";

// On a single column there is no room on the right: the bubble opens above
const FLOATING = [
  "absolute z-3 scroll-m-4 border border-sage [animation-delay:300ms]",
  "right-0 bottom-[calc(100%+12px)] w-[min(340px,100%)]",
  "lg:-top-3.5 lg:right-auto lg:bottom-auto lg:left-[calc(100%+14px)] lg:w-80",
  "before:absolute before:size-3 before:border-b before:border-l before:border-sage before:bg-sage-wash",
  "max-lg:before:top-full max-lg:before:right-2.5 max-lg:before:-mt-1.5 max-lg:before:-rotate-45",
  "lg:before:top-4 lg:before:right-full lg:before:-mr-1.5 lg:before:rotate-45",
];

/** What the mascot says, beside it. `floating`: over the page, next to a positioned parent, without moving anything. */
export function SpeechBubble({
  floating,
  heading,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { floating?: boolean; heading?: string }) {
  return (
    <div
      data-speech-bubble
      className={cn(
        "animate-speak rounded bg-sage-wash px-4 pt-3 pb-3.5 text-pretty",
        floating ? FLOATING : INLINE,
        className,
        "leading-normal", // last: a text size in className would drop it
      )}
      {...props}
    >
      {heading && (
        <strong className="mb-1 block font-serif text-lg leading-tight font-medium">
          {heading}
        </strong>
      )}
      {children}
    </div>
  );
}
