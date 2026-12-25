import { render } from "preact";
import "@fontsource-variable/ibm-plex-sans/wdth.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./estil.css";
import { App } from "./app";
import { persona } from "./dades";
import { entra } from "./estat";

// Enllaç directe a un rol, per al portfoli: #/com/quim entra com en Quim.
const directe = location.hash.match(/^#\/com\/([a-z]+)$/);
if (directe) {
  if (persona(directe[1])) entra(directe[1]);
  history.replaceState(null, "", location.pathname + location.search + "#/");
}

render(<App />, document.getElementById("app")!);
