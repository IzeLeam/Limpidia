import { Watermark } from "@/components/ui/watermark";

/**
 * Between two sections, the brand's ribbon mirrored over the full width: it is drawn from right to left when it comes
 * on screen (see revealOnScroll).
 */
export function RibbonDivider() {
  return (
    <div data-reveal="" className="group/reveal -mt-10 h-28 overflow-clip lg:h-48">
      <Watermark className="-ml-[90vw] h-full w-[280vw] max-w-none [scale:-1_1] opacity-[calc(var(--watermark-opacity)*0.6)] group-data-[reveal=hidden]/reveal:animate-none group-data-[reveal=hidden]/reveal:[clip-path:inset(0_100%_0_0)] lg:ml-0 lg:w-full" />
    </div>
  );
}
