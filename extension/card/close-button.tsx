import { sendToPage } from "@extension/send-to-page";

export const CloseButton = () => (
  <button
    type="button"
    aria-label="Fermer"
    className="-mr-2 grid size-9 cursor-pointer place-items-center rounded text-muted transition-colors hover:bg-accent-wash hover:text-foreground"
    onClick={() => sendToPage({ type: "close" })}
  >
    <svg
      viewBox="0 0 12 12"
      className="size-4 fill-none stroke-current"
      strokeWidth={1.2}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="m2 2 8 8M10 2l-8 8" />
    </svg>
  </button>
);
