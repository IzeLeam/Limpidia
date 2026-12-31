"use client";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { listMissions, type TourId } from "@/features/tour/missions";
import { closeTour, reduceTour, useTourProgress } from "@/features/tour/tour-progress";
import { takesExtensions } from "@/lib/takes-extensions";

import { MissionList } from "./mission-list";
import { TourMascot } from "./tour-mascot";

const PHONE_WIDTH = 640;
const TITLES: Record<TourId, string> = { free: "Premiers pas", plus: "Découvrir Plus" };
// Above the bar that keeps the tax in sight on small screens
const CORNER = "fixed right-4 bottom-20 z-40 lg:right-6 lg:bottom-6";

/** The missions, in a window over the page: it can be reduced, or closed for good. */
export function GuidedTour({ userId, hasPlus }: { userId: string; hasPlus: boolean }) {
  const progress = useTourProgress(userId);
  const pathname = usePathname();
  const [isLeaving, setIsLeaving] = useState(false);

  const tour = hasPlus ? "plus" : "free";
  if (!progress || progress.closed.includes(tour)) return null;

  const { done } = progress;
  const missions = listMissions(tour, done, takesExtensions());
  const next = missions.find(({ id }) => !done.includes(id));
  const count = `${missions.filter(({ id }) => done.includes(id)).length}/${missions.length}`;
  // The guide already leads the first mission, and a phone has no room to spare
  const isReduced =
    progress.isReduced ??
    (innerWidth < PHONE_WIDTH || (next?.id === "taxFile" && pathname === next.href));
  const speech = !progress.isReduced && next?.href === pathname ? next.speech : undefined;
  const close = () => closeTour(userId, tour);

  return (
    <>
      {speech && <TourMascot key={next?.id} {...speech} />}
      {isReduced ? (
        <Button
          type="button"
          className={`${CORNER} animate-rise-in bg-surface shadow-lg`}
          onClick={() => reduceTour(userId, false)}
        >
          {TITLES[tour]}
          <span className="text-muted tabular-nums">{count}</span>
        </Button>
      ) : (
        <section
          aria-label={TITLES[tour]}
          className={`${CORNER} w-84 max-w-[calc(100vw-2rem)] animate-rise-in rounded border border-field-border bg-surface px-5 pt-4 pb-3 shadow-lg`}
        >
          {isLeaving ? (
            <LeaveQuestion onStay={() => setIsLeaving(false)} onLeave={close} />
          ) : (
            <>
              <div className="mb-1 flex items-center gap-1">
                <h2 className="heading text-xl">{TITLES[tour]}</h2>
                <span className="ml-2 text-sm text-muted tabular-nums">{count}</span>
                <WindowButton label="Réduire" onClick={() => reduceTour(userId, true)}>
                  <path d="M3 8h10" />
                </WindowButton>
                <WindowButton label="Fermer" onClick={() => (next ? setIsLeaving(true) : close())}>
                  <path d="m4 4 8 8M12 4l-8 8" />
                </WindowButton>
              </div>
              <MissionList missions={missions} done={done} pathname={pathname} />
              {!next && <TourEnd tour={tour} onClose={close} />}
            </>
          )}
        </section>
      )}
    </>
  );
}

function WindowButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-9 cursor-pointer place-items-center rounded text-muted transition-colors first-of-type:ml-auto last-of-type:-mr-2 hover:bg-accent-wash hover:text-foreground"
      onClick={onClick}
    >
      <svg
        viewBox="0 0 16 16"
        className="size-4 fill-none stroke-current stroke-[1.6]"
        strokeLinecap="round"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}

function LeaveQuestion({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <div role="alertdialog" aria-label="Quitter la visite" className="pb-2">
      <h2 className="heading text-xl">Quitter la visite ?</h2>
      <p className="mt-1 text-pretty text-muted">
        Vous pourrez la reprendre quand vous voulez, dans le menu de votre compte.
      </p>
      <div className="mt-4 flex gap-2">
        <Button type="button" variant="primary" size="sm" autoFocus onClick={onStay}>
          Continuer
        </Button>
        <Button type="button" variant="quiet" size="sm" onClick={onLeave}>
          Quitter
        </Button>
      </div>
    </div>
  );
}

function TourEnd({ tour, onClose }: { tour: TourId; onClose: () => void }) {
  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] delay-300 duration-500 ease-out starting:grid-rows-[0fr] starting:opacity-0">
      <div className="-mx-1 overflow-hidden px-1">
        <div className="border-t border-line pt-3 pb-2">
          <p className="text-pretty">
            {tour === "free"
              ? "Vous connaissez l’essentiel. Avec Plus, l’extension remplit le simulateur officiel pour vous."
              : "Tout est prêt. Relisez toujours les cases avant de valider."}
          </p>
          <div className="mt-3 flex gap-2">
            <Button type="button" variant="primary" size="sm" onClick={onClose}>
              Terminer
            </Button>
            {tour === "free" && (
              <ButtonLink href="/tarifs" variant="quiet" size="sm">
                Voir Plus
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
