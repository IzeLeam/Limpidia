import type { CSSProperties } from "react";

import { DEMO_TAX_YEAR } from "@/features/landing/demo-tax-year";
import { getTaxParameters } from "@/features/tax-engine/tax-years";
import { cn } from "@/lib/cn";

const { brackets } = getTaxParameters(DEMO_TAX_YEAR);
const TOP_RATE = 0.45;

// As wide as --bar, and as many times taller as the rate asks for
const BAR =
  "h-[calc(var(--relative-rate)*var(--bar)+2px)] w-(--bar) bg-[linear-gradient(to_right,var(--foreground)_calc(var(--filled)*100%),var(--empty)_0)] [--bar:clamp(18px,1.7vw,24px)] [--empty:var(--field-border)] dark:[--empty:rgb(166_198_170/0.4)]";

/**
 * The tax scale, band by band: the height is the rate, the filling is the part of the income per share taxed there.
 * All faded, except the band where the income per share falls.
 */
export function TaxBands({ incomePerShare }: { incomePerShare: number }) {
  return (
    <span className="mt-[0.15rem] flex items-end gap-1.5" aria-hidden>
      {brackets.map(([lower, upper, rate]) => {
        const isCurrent = incomePerShare >= lower && incomePerShare < upper;
        return (
          <span
            key={lower}
            className={cn(
              "relative flex flex-none flex-col items-center pb-[1.05rem] transition-opacity duration-300 ease-[ease-out]",
              !isCurrent && "opacity-40",
            )}
            style={
              {
                "--relative-rate": rate / TOP_RATE,
                "--filled": filledPart(incomePerShare, lower, upper),
              } as CSSProperties
            }
          >
            <span className={BAR} />
            {/* Under its bar without counting in the width: nothing wraps */}
            <span
              className={cn(
                "absolute bottom-0 left-1/2 -translate-x-1/2 text-[0.6875rem] leading-none whitespace-nowrap tabular-nums",
                isCurrent ? "font-semibold text-accent" : "text-muted",
              )}
            >
              {`${Math.round(rate * 100)}\u202f%`}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function filledPart(income: number, lower: number, upper: number) {
  if (income <= lower) return 0;
  if (upper === Infinity) return 1;
  return Math.min(1, (income - lower) / (upper - lower));
}
