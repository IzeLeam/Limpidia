import type { ReactNode } from "react";

import { RoundButton } from "@/components/ui/round-button";
import { cn } from "@/lib/cn";

export const ValueAdjuster = ({
  className,
  onChange,
  children,
}: {
  className?: string;
  onChange: (direction: 1 | -1) => void;
  children: ReactNode;
}) => (
  <span className={cn("flex items-center gap-2 md:gap-3", className)}>
    <RoundButton sign="minus" label="Diminuer" className="size-8" onClick={() => onChange(-1)} />
    <output className="min-w-20 text-center numeral text-2xl font-medium whitespace-nowrap md:min-w-28">
      {children}
    </output>
    <RoundButton sign="plus" label="Augmenter" className="size-8" onClick={() => onChange(1)} />
  </span>
);
