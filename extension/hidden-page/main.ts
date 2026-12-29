import { LIMPIDIA_PAGES, LIMPIDIA_URL } from "@extension/config";

// The page of Limpidia keeps its session and its key, and may do nothing else: no window, no form, no other address
const frame = document.createElement("iframe");
frame.sandbox.add("allow-scripts", "allow-same-origin");
frame.src = `${LIMPIDIA_URL}${LIMPIDIA_PAGES.reading}`;
document.body.append(frame);
