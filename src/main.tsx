import "@fontsource-variable/outfit";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "./styles/index.css";
import "./game/art/all";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
