import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

// An invisible slider whose thumb stands on the padlock. Only the thumb is caught: clicks elsewhere reach the values.
const RANGE = [
  "pointer-events-none absolute top-0 -left-6 h-full w-[calc(100%+48px)] max-w-none appearance-none opacity-0",
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-12 [&::-webkit-slider-thumb]:cursor-ew-resize [&::-webkit-slider-thumb]:touch-none [&::-webkit-slider-thumb]:appearance-none",
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-12 [&::-moz-range-thumb]:cursor-ew-resize [&::-moz-range-thumb]:touch-none [&::-moz-range-thumb]:border-0",
];

/** The line between the two sides, and the padlock that moves it. `share`: the readable part, in %. */
export function PadlockSlider({
  share,
  onChange,
}: {
  share: number;
  onChange: (share: number) => void;
}) {
  const roundedShare = Math.round(share);
  return (
    <div className="group/slider contents">
      <span
        className="absolute inset-y-0 left-[calc(var(--share)*100%)] -ml-px w-0.5 bg-bronze"
        aria-hidden
      >
        <Icon
          name="security"
          className="absolute top-1/2 left-1/2 size-12 -translate-1/2 rounded-full bg-bronze p-[11px] text-white outline-offset-4 outline-sage transition-[scale] duration-150 ease-[ease] group-has-[input:active]/slider:scale-110 group-has-[input:focus-visible]/slider:outline-2"
        />
      </span>
      <input
        type="range"
        className={cn(RANGE)}
        min={0}
        max={100}
        value={roundedShare}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Déchiffrer le dossier"
        aria-valuetext={`${roundedShare} % lisible`}
      />
    </div>
  );
}
