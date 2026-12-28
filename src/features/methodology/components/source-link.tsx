import type { ReactNode } from "react";

import { ExternalLink } from "@/features/legal/components/prose";
import { SOURCES, type SourceId } from "@/features/methodology/sources";

/** A link to an official source, on the words of a sentence. */
export function SourceLink({ to, children }: { to: SourceId; children: ReactNode }) {
  return <ExternalLink href={SOURCES[to].url}>{children}</ExternalLink>;
}
