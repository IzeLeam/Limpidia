import { CheckMark } from "@/features/landing/components/check-mark";

export const SaveConfirmation = () => (
  <span className="inline-flex animate-confirm items-center gap-1.5 font-semibold whitespace-nowrap text-favorable motion-reduce:animate-none">
    <CheckMark
      className="w-5 animate-draw-check rounded-full bg-favorable stroke-surface p-1"
      strokeWidth={2.4}
    />
    Enregistré
  </span>
);
