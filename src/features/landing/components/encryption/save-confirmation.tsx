import { CheckMark } from "@/features/landing/components/check-mark";

export const SaveConfirmation = () => (
  <span className="inline-flex animate-confirm items-center gap-[0.4rem] font-semibold whitespace-nowrap text-[#2e6b4a] motion-reduce:animate-none">
    <CheckMark
      className="w-5 animate-draw-check rounded-full bg-[#2e6b4a] p-[3px]"
      stroke="#fffcf6"
      strokeWidth={2.4}
    />
    Enregistré
  </span>
);
