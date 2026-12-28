import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";

// The entrances of the home page. revealOnScroll drives them through the data-reveal attribute of each element;
// --order delays an element after its neighbours.

const BLOCK =
  "data-[reveal=hidden]:translate-y-7 data-[reveal=hidden]:opacity-0 data-[reveal=shown]:transition-[opacity,translate] data-[reveal=shown]:delay-[calc(var(--order)*90ms)] data-[reveal=shown]:duration-[900ms,1100ms] data-[reveal=shown]:ease-out-expo";

/** The window behind which a text rises. */
const MASK = "[clip-path:inset(-0.1em_-0.3em_-0.16em)]";
const RISING =
  "group-data-[reveal=hidden]/reveal:translate-y-[125%] group-data-[reveal=shown]/reveal:transition-[translate] group-data-[reveal=shown]/reveal:delay-[calc(var(--order,0)*70ms)] group-data-[reveal=shown]/reveal:duration-900 group-data-[reveal=shown]/reveal:ease-out-expo";

/** A block that fades in while it rises. `order`: its turn among its neighbours. */
export function RevealBlock({
  order = 0,
  className,
  style,
  ...props
}: ComponentProps<"div"> & { order?: number }) {
  return (
    <div
      data-reveal=""
      className={cn(BLOCK, className)}
      style={{ "--order": order, ...style } as CSSProperties}
      {...props}
    />
  );
}

/** A text that rises from behind a mask, in one piece. */
export function RevealText({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div data-reveal="" className={cn("group/reveal", MASK, className)}>
      <p className={RISING}>{children}</p>
    </div>
  );
}

function RisingWords({ text, firstOrder }: { text: string; firstOrder: number }) {
  return text.split(" ").flatMap((word, index) => [
    <span
      key={index}
      className={cn("inline-block", MASK)}
      style={{ "--order": firstOrder + index } as CSSProperties}
    >
      <span className={cn("inline-block", RISING)}>{word}</span>
    </span>,
    " ",
  ]);
}

/** A section title whose words rise one after the other. The emphasis is in italics. */
export function RevealHeading({
  id,
  title,
  emphasis,
  onInk,
  className,
}: {
  id: string;
  title: string;
  emphasis: string;
  onInk?: boolean;
  className?: string;
}) {
  return (
    <h2
      id={id}
      data-reveal=""
      className={cn(
        "group/reveal heading text-[clamp(2.25rem,4.2vw,4rem)] leading-[1.04] font-[420] tracking-[-0.02em]",
        className,
      )}
    >
      <RisingWords text={title} firstOrder={0} />
      <em className={cn("italic", onInk ? "text-sage" : "text-accent")}>
        <RisingWords text={emphasis} firstOrder={title.split(" ").length} />
      </em>
    </h2>
  );
}
