/** Registers every creature illustration with PetArt. Import once at app start. */
import { registerArt } from "./PetArt";
import { Bloomwyrm, Mossling, Sylvarch, Thornquill } from "./grove";
import { Lumibun, Prismite, Seraphyx, Solowl } from "./lumen";
import { Skyrend, Tempestra, Thundrake, Voltkit } from "./storm";
import { Bubbloo, Coralisk, Leviathorn, Thalassyr } from "./tide";
import { Duskling, Nyxareth, Shadefang, Wraithmoth } from "./umbra";

registerArt({
  bubbloo: Bubbloo,
  coralisk: Coralisk,
  leviathorn: Leviathorn,
  thalassyr: Thalassyr,
  mossling: Mossling,
  thornquill: Thornquill,
  bloomwyrm: Bloomwyrm,
  sylvarch: Sylvarch,
  voltkit: Voltkit,
  skyrend: Skyrend,
  thundrake: Thundrake,
  tempestra: Tempestra,
  duskling: Duskling,
  shadefang: Shadefang,
  wraithmoth: Wraithmoth,
  nyxareth: Nyxareth,
  lumibun: Lumibun,
  prismite: Prismite,
  solowl: Solowl,
  seraphyx: Seraphyx,
});
