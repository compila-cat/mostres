import { PER_DEFECTE } from "./dades";
import { paretSvg } from "./paret-dades";
import { vistaActivitats, vistaHorari, vistaLlegenda, vistaTarifes } from "./vista";

export function prerender(html: string): string {
  const peces: Record<string, string> = {
    horari: vistaHorari(),
    paret: paretSvg(),
    llegenda: vistaLlegenda(null, false),
    activitats: vistaActivitats(PER_DEFECTE, null, false),
    tarifes: vistaTarifes(PER_DEFECTE, false),
  };
  return html.replace(/<!--@(\w+)-->/g, (tot, nom: string) => peces[nom] ?? tot);
}
