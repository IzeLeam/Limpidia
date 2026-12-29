export const READ_SESSION = "read-session";
export const TOGGLE_CARD = "toggle-card";

export type SessionStatus = "signed-in" | "signed-out" | "unreachable";

/** From the card to the page that frames it. */
export type CardMessage = { type: "resize"; height: number } | { type: "close" };
