import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type CellProps<Tag extends "td" | "th"> = ComponentProps<Tag> & { numeric?: boolean };

/** A table of amounts: labels on the left, figures aligned on the right. */
export function FigureTable({ className, ...props }: ComponentProps<"table">) {
  return <table className={cn("w-full border-collapse", className)} {...props} />;
}

export function HeadCell({ numeric, className, ...props }: CellProps<"th">) {
  return (
    <th
      className={cn(
        "border-b border-line py-2 text-left align-bottom text-[13px] font-normal text-muted",
        numeric && "pl-[18px] text-right",
        className,
      )}
      {...props}
    />
  );
}

export function Cell({ numeric, className, ...props }: CellProps<"td">) {
  return (
    <td
      className={cn(
        "border-b border-line py-2 text-left align-baseline font-normal",
        numeric && "pl-[18px] text-right numeral text-[16.5px] whitespace-nowrap",
        className,
      )}
      {...props}
    />
  );
}
