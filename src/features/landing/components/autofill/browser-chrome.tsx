import { Monogram } from "@/components/ui/logo";

import { LineIcon } from "./line-icon";

/** The top of an ordinary browser, its colour in --browser-chrome. Decorative, except the button of the extension. */
export function BrowserChrome({
  isPanelOpen,
  onTogglePanel,
}: {
  isPanelOpen: boolean;
  onTogglePanel: () => void;
}) {
  return (
    <>
      <TabStrip />
      <div className="flex items-center gap-3 border-b border-line px-3.5 py-[0.4rem] text-muted">
        <span className="flex gap-3.5" aria-hidden>
          <LineIcon path="M13 8H3.5M7.5 4l-4 4 4 4" />
          <LineIcon path="M3 8h9.5M8.5 4l4 4-4 4" />
          <LineIcon path="M12.5 8a4.5 4.5 0 1 1-1.4-3.2M11.5 2.5v2.7H8.8" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2 overflow-clip rounded-[99px] bg-(--browser-chrome) px-3.5 py-[0.4rem] text-[0.875rem] whitespace-nowrap text-foreground">
          <LineIcon
            className="w-3.5 text-muted"
            path="M4.5 7.5h7v5h-7zM6 7.5V5.7a2 2 0 0 1 4 0v1.8"
          />
          cfspart.impots.gouv.fr
        </span>
        <button
          type="button"
          data-demo="extension"
          className="grid size-9 cursor-pointer place-items-center rounded-lg text-foreground transition-[background-color] duration-150 ease-[ease] hover:bg-(--browser-chrome) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage aria-expanded:bg-(--browser-chrome)"
          aria-expanded={isPanelOpen}
          aria-label="Extension Limpidia"
          onClick={onTogglePanel}
        >
          <Monogram className="h-[19px]" />
        </button>
        <span aria-hidden>
          <LineIcon strokeWidth={2.4} path="M8 3.5v.01M8 8v.01M8 12.5v.01" />
        </span>
      </div>
    </>
  );
}

const TabStrip = () => (
  <div className="flex items-center gap-3 bg-(--browser-chrome) px-3.5 pt-2 text-muted" aria-hidden>
    <span className="flex min-w-0 items-center gap-2.5 rounded-t-[9px] bg-surface py-2 pr-3 pl-3.5 text-[0.8125rem] whitespace-nowrap text-foreground">
      <i className="grid size-3.5 flex-none place-items-center rounded-[3px] bg-[#46607f]">
        <i className="h-0.5 w-2 bg-surface" />
      </i>
      Déclarer mes revenus
      <LineIcon className="ml-6 w-3.5 text-muted" path="m5 5 6 6M11 5l-6 6" />
    </span>
    <LineIcon path="M8 3.5v9M3.5 8h9" />
    <span className="ml-auto flex gap-[1.125rem]">
      <LineIcon className="w-3.5" path="M3 8.5h10" />
      <LineIcon className="w-3.5" path="M4 4h8v8H4z" />
      <LineIcon className="w-3.5" path="m4 4 8 8M12 4l-8 8" />
    </span>
  </div>
);
