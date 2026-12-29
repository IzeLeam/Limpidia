import { createRoot } from "react-dom/client";

import { Stage } from "./stage";

const container = document.getElementById("stage");

if (container) createRoot(container).render(<Stage />);
