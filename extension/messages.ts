export const READ_ACCESS = "read-access";
export const TOGGLE_CARD = "toggle-card";

/** What the member may do, according to Limpidia. */
export type Access = "ready" | "without-plus" | "signed-out" | "unreachable";

/** From the card to the page that frames it. */
export type CardMessage = { type: "resize"; height: number } | { type: "close" };

// Filling in the page, between the card and the content script. Not through `window`, where the page could listen
export type AutofillRequest = {
  fields: [name: string, value: string][];
  /** Agreed by the member: the amounts already typed give way to those of the tax file. */
  canReplace: boolean;
};
export type AutofillReport = { filledCount: number; missingBoxes: string[] };
export type AutofillUpdate =
  | { type: "already-typed"; boxCount: number }
  | { type: "progress"; filledCount: number; boxCount: number }
  | ({ type: "done" } & AutofillReport);
