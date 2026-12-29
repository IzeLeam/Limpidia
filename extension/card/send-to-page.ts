import { SIMULATOR_ORIGIN } from "@/config/official-simulator";
import { type CardMessage } from "@extension/messages";

export const sendToPage = (message: CardMessage) =>
  window.parent.postMessage(message, SIMULATOR_ORIGIN);
