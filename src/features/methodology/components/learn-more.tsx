import { Fragment, type ReactNode } from "react";

import { ExternalLink, Paragraph } from "@/features/legal/components/prose";

/** A subject and its page number in the official tax bulletin (BOFiP). */
type Commentary = [subject: string, page: number];

const SUMMARY =
  "flex min-h-11 w-fit cursor-pointer list-none items-center gap-3 rounded-[2px] font-semibold text-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage [&::-webkit-details-marker]:hidden";

/** Folded details, for professionals and the curious. */
export function LearnMore({
  about,
  commentaries,
  children,
}: {
  about: string;
  /** What the administration says about these rules. */
  commentaries?: Commentary[];
  children: ReactNode;
}) {
  return (
    <details className="group mt-3 text-base/[1.6] open:border-b open:border-rule open:pb-4">
      <summary className={SUMMARY}>
        En savoir plus sur {about}
        <Arrow />
      </summary>
      {children}
      {commentaries && <Commentaries list={commentaries} />}
    </details>
  );
}

function Commentaries({ list }: { list: Commentary[] }) {
  return (
    <Paragraph>
      Commentaires de l’administration :{" "}
      {list.map(([subject, page], index) => (
        <Fragment key={page}>
          {index > 0 && ", "}
          <ExternalLink href={`https://bofip.impots.gouv.fr/bofip/${page}-PGP.html`}>
            {subject}
          </ExternalLink>
        </Fragment>
      ))}
      .
    </Paragraph>
  );
}

/** Down when folded, up when open: the corner of a rotated square. */
function Arrow() {
  return (
    <span
      className="size-2 flex-none translate-y-[-3px] rotate-45 border-r-[1.6px] border-b-[1.6px] border-current group-open:translate-y-[2px] group-open:rotate-[225deg]"
      aria-hidden
    />
  );
}
