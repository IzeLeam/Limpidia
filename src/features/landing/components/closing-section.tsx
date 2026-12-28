import { Watermark } from "@/components/ui/watermark";

import { FinalCall } from "./final-call";
import { RevealHeading } from "./reveal";
import { InkSection } from "./section";

export function ClosingSection({ isSignUpOpen }: { isSignUpOpen: boolean }) {
  return (
    <InkSection labelledBy="closing" className="pb-[clamp(5rem,14vh,8rem)]">
      <Watermark className="absolute bottom-0 left-[calc(50%-140vw)] h-[170px] w-[280vw] opacity-20 lg:left-0 lg:h-[200px] lg:w-full" />
      <div className="relative page-container">
        <RevealHeading
          id="closing"
          title="Votre impôt,"
          emphasis="enfin limpide."
          onInk
          className="text-[clamp(2.75rem,6vw,5.25rem)] leading-[1.04]"
        />
        <FinalCall isSignUpOpen={isSignUpOpen} />
      </div>
    </InkSection>
  );
}
