import { cn } from "@/lib/cn";

export const SideTitle = ({ className, children }: { className?: string; children: string }) => (
  <p className={cn("flex h-16 items-center heading text-lg md:text-2xl", className)}>{children}</p>
);
