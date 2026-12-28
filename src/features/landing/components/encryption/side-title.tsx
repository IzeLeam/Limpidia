import { cn } from "@/lib/cn";

export const SideTitle = ({ className, children }: { className?: string; children: string }) => (
  <p className={cn("flex h-16 items-center heading text-[1.125rem] md:text-[1.375rem]", className)}>
    {children}
  </p>
);
