import { type CardMessage } from "@extension/messages";
import { SIMULATOR_ORIGIN } from "@extension/simulator/simulator-page";

export const sendToPage = (message: CardMessage) =>
  window.parent.postMessage(message, SIMULATOR_ORIGIN);
