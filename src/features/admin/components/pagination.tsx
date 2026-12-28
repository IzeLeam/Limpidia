import { ButtonLink } from "@/components/ui/button";

/** Previous and next page of the account list. The empty spans keep the page number in the middle. */
export function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  if (pageCount <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-between text-sm">
      {page > 1 ? <PageLink page={page - 1} label="Précédente" /> : <span />}
      <span className="text-muted">
        Page {page} sur {pageCount}
      </span>
      {page < pageCount ? <PageLink page={page + 1} label="Suivante" /> : <span />}
    </nav>
  );
}

const PageLink = ({ page, label }: { page: number; label: string }) => (
  <ButtonLink href={`/admin?page=${page}`} className="h-8 px-3">
    {label}
  </ButtonLink>
);
