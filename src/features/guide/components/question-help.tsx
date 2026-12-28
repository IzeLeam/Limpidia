import { Mascot } from "@/features/mascot/components/mascot";
import { SpeechBubble } from "@/features/mascot/components/speech-bubble";

/** The mascot says the essential. Where to find the figure comes on demand, or straight away without other help. */
export function QuestionHelp({ help, where }: { help?: string; where?: string }) {
  if (!help && !where) return null;
  return (
    <div className="mt-6 flex max-w-prose items-start gap-5">
      <div className="mt-2.5 flex flex-none">
        <Mascot />
      </div>
      <SpeechBubble className="flex-initial text-lg">
        <p>{help ?? where}</p>
        {help && where && (
          <details>
            <summary className="mt-1.5 w-fit cursor-pointer list-none rounded text-base font-semibold underline decoration-rule underline-offset-4 hover:decoration-current [&::-webkit-details-marker]:hidden">
              Où trouver ce chiffre ?
            </summary>
            <p className="mt-1">{where}</p>
          </details>
        )}
      </SpeechBubble>
    </div>
  );
}
