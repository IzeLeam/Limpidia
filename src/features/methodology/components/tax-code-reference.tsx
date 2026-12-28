import { Fragment } from "react";

import { ExternalLink } from "@/features/legal/components/prose";
import { articleUrl, splitArticles } from "@/features/methodology/tax-code";

/** `articles`: "81, 81 quater et 83". Each one links to its text. */
export function TaxCodeReference({ articles }: { articles: string }) {
  return (
    <>
      {"CGI, art.\u00a0"}
      {splitArticles(articles).map(({ article, separator }) => (
        <Fragment key={article}>
          {separator}
          <ExternalLink href={articleUrl(article)}>
            {article.replaceAll(" ", "\u00a0")}
          </ExternalLink>
        </Fragment>
      ))}
    </>
  );
}
