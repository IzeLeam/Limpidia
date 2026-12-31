import { ButtonLink } from "@/components/ui/button";
import type { Mission, MissionId } from "@/features/tour/missions";
import { cn } from "@/lib/cn";

/** The missions, ticked as they are done. Only the next one is explained. */
export function MissionList({
  missions,
  done,
  pathname,
}: {
  missions: Mission[];
  done: MissionId[];
  pathname: string;
}) {
  const next = missions.find(({ id }) => !done.includes(id));
  return (
    <ol className="divide-y divide-line">
      {missions.map((mission, index) => {
        const { id, title, hint, href, action } = mission;
        const isDone = done.includes(id);
        return (
          <li key={id} className="flex gap-3 py-3">
            <MissionMark number={index + 1} isDone={isDone} />
            <div className="min-w-0">
              <p
                className={cn(
                  "transition-colors duration-500",
                  isDone && "text-muted",
                  mission === next && "font-semibold",
                )}
              >
                {title}
                {isDone && <span className="sr-only"> : fait</span>}
              </p>
              <div
                inert={mission !== next}
                className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] delay-300 duration-500 ease-out inert:grid-rows-[0fr] inert:opacity-0"
              >
                {/* The margins leave room for the focus ring of the button */}
                <div className="-mx-1 overflow-hidden px-1">
                  <p className="mt-0.5 text-sm text-pretty text-muted">{hint}</p>
                  {!pathname.startsWith(href) && (
                    <ButtonLink href={href} variant="primary" size="sm" className="mt-3 mb-1">
                      {action}
                    </ButtonLink>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function MissionMark({ number, isDone }: { number: number; isDone: boolean }) {
  return (
    <span
      className={cn(
        "grid size-6 flex-none place-items-center rounded-full border text-sm transition-colors duration-300",
        isDone
          ? "animate-stamp border-favorable bg-favorable text-background"
          : "border-field-border",
      )}
      aria-hidden
    >
      {isDone ? (
        <svg
          viewBox="0 0 16 16"
          className="size-3.5 fill-none stroke-current stroke-2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m3 8.5 3.2 3.2L13 4.8" strokeDasharray={14} className="animate-draw-check" />
        </svg>
      ) : (
        number
      )}
    </span>
  );
}
