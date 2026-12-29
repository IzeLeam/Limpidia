import { type Point } from "@/features/mascot/motion";

export const READ_ACCESS = "read-access";
export const READ_TAX_FILE = "read-tax-file";
export const TOGGLE_CARD = "toggle-card";

/** What the member may do, according to Limpidia. */
export type Access = "ready" | "without-plus" | "signed-out" | "unreachable";

/** From the card to the page that frames it. */
/** `height`: of the card, at each step while it stretches. `frameHeight`: the room it needs until it is done. */
export type CardMessage =
  { type: "resize"; height: number; frameHeight: number } | { type: "close" };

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

/** The card once in place, and where the form stops: the mascot rests around them without hiding a box. */
export type Surroundings = {
  card: { left: number; top: number; width: number; height: number };
  formRight: number;
};
/** From the page to the mascot. */
export type MascotCommand =
  /** Comes in and brings the card down with it. */
  | { type: "enter"; surroundings: Surroundings }
  | { type: "leave" }
  | { type: "surroundings"; surroundings: Surroundings }
  /** Takes a value to its box, which it must reach in that time. */
  | { type: "carry"; to: Point; durationMs: number }
  | { type: "finish" }
  | { type: "pointer"; at: Point };
/** From the mascot to the page: how far down the card is, from 0 to 1, or a little more when it rebounds. */
export type MascotMessage = { type: "ready" } | { type: "pull"; progress: number };
