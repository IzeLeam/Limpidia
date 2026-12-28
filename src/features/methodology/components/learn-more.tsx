import { Fragment, type ReactNode } from "react";

import { Disclosure } from "@/components/ui/disclosure";
import { Paragraph } from "@/components/ui/prose";
import { ExternalLink } from "@/components/ui/text-link";

/** A subject and its page number in the official tax bulletin (BOFiP). */
type Commentary = [subject: string, page: number];

const SUMMARY =
  "min-h-11 w-fit items-center gap-3 font-semibold text-accent after:size-2 after:border-current hover:text-foreground";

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
    <Disclosure
      summary={<>En savoir plus sur {about}</>}
      summaryClassName={SUMMARY}
      className="mt-3 text-base/relaxed open:border-b open:border-rule open:pb-4"
    >
      {children}
      {commentaries && <Commentaries list={commentaries} />}
    </Disclosure>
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
