import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Card } from "./card";

const container = document.getElementById("card");
const parameters = new URLSearchParams(location.search);

if (container)
  createRoot(container).render(
    <StrictMode>
      <Card
        page={{
          isSimplified: parameters.has("simplified"),
          taxYear: parameters.get("taxYear") ?? "",
        }}
      />
    </StrictMode>,
  );
