import { Watermark } from "@/components/ui/watermark";

import { FinalCall } from "./final-call";
import { RevealHeading } from "./reveal";
import { InkSection } from "./section";

export function ClosingSection({ isSignUpOpen }: { isSignUpOpen: boolean }) {
  return (
    <InkSection labelledBy="closing" className="pb-24">
      <Watermark className="absolute bottom-0 left-[calc(50%-140vw)] h-44 w-[280vw] opacity-20 lg:left-0 lg:h-48 lg:w-full" />
      <div className="relative page-container">
        <RevealHeading id="closing" title="Votre impôt," emphasis="enfin limpide." onInk />
        <FinalCall isSignUpOpen={isSignUpOpen} />
      </div>
    </InkSection>
  );
}
