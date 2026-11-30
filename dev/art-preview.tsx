/** Dev-only gallery of every creature at all three stages: http://localhost:5173/dev/art.html */
import "@fontsource-variable/outfit";
import "../src/styles/index.css";
import { createRoot } from "react-dom/client";
import type { ElementId } from "../src/game/elements";
import { PetArt } from "../src/game/art/PetArt";
import "../src/game/art/all";

const LIST: [string, ElementId][] = [
  ["cindrel", "ember"], ["magmaw", "ember"], ["pyrewing", "ember"], ["ashkarion", "ember"],
  ["bubbloo", "tide"], ["coralisk", "tide"], ["leviathorn", "tide"], ["thalassyr", "tide"],
  ["mossling", "grove"], ["thornquill", "grove"], ["bloomwyrm", "grove"], ["sylvarch", "grove"],
  ["voltkit", "storm"], ["skyrend", "storm"], ["thundrake", "storm"], ["tempestra", "storm"],
  ["duskling", "umbra"], ["shadefang", "umbra"], ["wraithmoth", "umbra"], ["nyxareth", "umbra"],
  ["lumibun", "lumen"], ["prismite", "lumen"], ["solowl", "lumen"], ["seraphyx", "lumen"],
];

const only = new URLSearchParams(location.search).get("only")?.split(",");
const items = only ? LIST.filter(([id]) => only.includes(id)) : LIST;

createRoot(document.getElementById("root")!).render(
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${new URLSearchParams(location.search).get("cols") ?? 4}, 1fr)`, gap: 8, padding: 8 }}>
    {items.map(([id, el]) => (
      <div key={id} style={{ background: "#141130", borderRadius: 12, padding: 4 }}>
        <div style={{ display: "flex" }}>
          {[1, 2, 3].map((st) => (
            <PetArt key={st} species={id} element={el} stage={st} className="w-1/3" />
          ))}
        </div>
        <p style={{ color: "#ccc", font: "12px sans-serif", textAlign: "center", margin: 0 }}>{id}</p>
      </div>
    ))}
  </div>,
);
