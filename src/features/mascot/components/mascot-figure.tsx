import type { Ref } from "react";

import { cn } from "@/lib/cn";

/**
 * The drawing: an ink disc with two eyes. It illustrates without saying more than the text, hence hidden from screen readers.
 * `roaming`: moved by its centre over its positioned parent, off screen until its entrance. `data-on-ink`, set by the
 * script that animates it, makes it readable on the ink background.
 */
export function MascotFigure({ ref, roaming }: { ref: Ref<HTMLSpanElement>; roaming?: boolean }) {
  return (
    <span
      ref={ref}
      data-mascot
      className={cn(
        "group/mascot pointer-events-none inline-block size-[30px] flex-none",
        roaming
          ? "absolute top-0 left-0 z-5 -mt-[15px] -ml-[15px] -translate-x-[100vw]"
          : "relative z-3",
      )}
      aria-hidden
    >
      {/* The disc breathes alone: the eyes, on whole pixels, stay identical */}
      <span
        data-mascot-part="body"
        className="absolute inset-0 rounded-full before:absolute before:inset-0 before:animate-breathe before:rounded-full before:border-[1.5px] before:border-foreground/55 before:bg-foreground/16 group-data-on-ink/mascot:before:border-[#2e6b4a] group-data-on-ink/mascot:before:bg-sage/88"
      >
        <span
          data-mascot-part="eyes"
          className="absolute inset-0 flex animate-blink items-center justify-center gap-1.5 rounded-full transition-[translate] duration-300 ease-[cubic-bezier(0.3,0.7,0.3,1)]"
        >
          <Eye />
          <Eye />
        </span>
      </span>
      <span
        data-mascot-part="ripple"
        className="absolute -inset-0.5 rounded-full border-2 border-copper opacity-0"
      />
    </span>
  );
}

const Eye = () => (
  <i className="size-1 rounded-full bg-foreground/75 group-data-on-ink/mascot:bg-ink" />
);
