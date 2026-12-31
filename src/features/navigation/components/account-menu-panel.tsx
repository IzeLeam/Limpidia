import Link from "next/link";

import { ThemePicker } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { useSections } from "@/features/navigation/use-sections";
import { restartTour } from "@/features/tour/tour-progress";

export type Account = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  /** Null: nothing is for sale. */
  plan: "free" | "plus" | null;
  canSendFeedback: boolean;
};

const ROW =
  "flex h-11 w-full cursor-pointer items-center rounded px-3 text-left text-base transition-colors hover:bg-accent-wash aria-[current=page]:font-semibold";

/** Always rendered, inert when closed: it is animated both ways. */
export function AccountMenuPanel({
  id,
  isOpen,
  account: { id: userId, name, email, isAdmin, plan, canSendFeedback },
  onClose,
}: {
  id: string;
  isOpen: boolean;
  account: Account;
  onClose: () => void;
}) {
  const links = [
    { href: "/compte", label: "Mon compte", isShown: true },
    { href: "/avis", label: "Donner mon avis", isShown: canSendFeedback },
    { href: "/admin", label: "Utilisateurs", isShown: isAdmin },
  ].filter((link) => link.isShown);
  return (
    <div
      id={id}
      inert={!isOpen}
      className="absolute top-[calc(100%+8px)] right-0 z-20 w-72 origin-top-right rounded border border-field-border bg-surface p-2 transition-[opacity,scale,translate,visibility] duration-200 ease-out inert:invisible inert:-translate-y-1.5 inert:scale-[0.97] inert:opacity-0"
    >
      <SectionLinks onClose={onClose} />
      <div className="px-3 pt-2 pb-3">
        <p className="truncate font-semibold">{name}</p>
        <p className="truncate text-sm text-muted">{email}</p>
      </div>
      {plan && <PlanRow plan={plan} onClose={onClose} />}
      <div className="border-t border-line py-2">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} className={ROW} onClick={onClose}>
            {label}
          </Link>
        ))}
        <Link
          href="/dossier"
          className={ROW}
          onClick={() => {
            restartTour(userId);
            onClose();
          }}
        >
          Refaire la visite
        </Link>
      </div>
      <div className="flex items-center justify-between border-t border-line px-3 py-2 text-base">
        Thème
        <ThemePicker />
      </div>
      <div className="border-t border-line pt-2">
        <SignOutButton className={ROW} />
      </div>
    </div>
  );
}

/** Phone only: wider screens show the sections in the header. */
function SectionLinks({ onClose }: { onClose: () => void }) {
  return (
    <nav aria-label="Sections" className="mb-2 border-b border-line pb-2 sm:hidden">
      {useSections().map(({ href, label, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? "page" : undefined}
          className={ROW}
          onClick={onClose}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function PlanRow({ plan, onClose }: { plan: "free" | "plus"; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-3 text-base">
      <span>Formule {plan === "plus" ? "Plus" : "gratuite"}</span>
      {plan === "free" && (
        <ButtonLink href="/tarifs" variant="primary" size="xs" onClick={onClose}>
          Passer à Plus
        </ButtonLink>
      )}
    </div>
  );
}
