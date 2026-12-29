export const READ_ACCESS = "read-access";
export const TOGGLE_CARD = "toggle-card";

/** What the member may do, according to Limpidia. */
export type Access = "ready" | "without-plus" | "signed-out" | "unreachable";

/** From the card to the page that frames it. */
export type CardMessage = { type: "resize"; height: number } | { type: "close" };
