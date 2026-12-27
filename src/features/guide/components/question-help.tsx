import { Mascot } from "@/features/mascot/components/mascot";
import { SpeechBubble } from "@/features/mascot/components/speech-bubble";

/** The mascot says the essential. Where to find the figure comes on demand, or straight away without other help. */
export function QuestionHelp({ help, where }: { help?: string; where?: string }) {
  if (!help && !where) return null;
  return (
    <div className="mt-6 flex max-w-[62ch] items-start gap-[18px]">
      <div className="mt-[9px] flex flex-none">
        <Mascot />
      </div>
      <SpeechBubble className="flex-initial text-[1.0625rem]">
        <p>{help ?? where}</p>
        {help && where && (
          <details>
            <summary className="mt-1.5 w-fit cursor-pointer list-none rounded-[2px] text-[15px] font-semibold underline decoration-rule underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage [&::-webkit-details-marker]:hidden">
              Où trouver ce chiffre ?
            </summary>
            <p className="mt-1">{where}</p>
          </details>
        )}
      </SpeechBubble>
    </div>
  );
}
