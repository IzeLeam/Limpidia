import { SIMULATOR_ORIGIN } from "@/config/official-simulator";

import { type CardMessage, type MascotMessage } from "./messages";

export const sendToPage = (message: CardMessage | MascotMessage) =>
  window.parent.postMessage(message, SIMULATOR_ORIGIN);
