import { camp, entrada, marcaErrors, valor } from "./camps";
import {
  NIVELLS,
  PER_DEFECTE,
  UNITATS,
  esc,
  preu,
  textQuan,
  type Activitat,
  type Contingut,
  type NivellAct,
  type NivellId,
  type Tarifa,
} from "./dades";
import { estatAra } from "./horari";
import { vistaActivitats, vistaHorari, vistaLlegenda, vistaOpcions, vistaTarifes } from "./vista";

const CLAU = "xorrera:contingut:v1";
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const redueix = matchMedia("(prefers-reduced-motion: reduce)");

// ---- Estat ----

function copia(c: Contingut): Contingut {
  return JSON.parse(JSON.stringify(c));
}

function esActivitat(a: any): a is Activitat {
  return (
    a && typeof a.id === "string" && /^[a-z0-9-]+$/.test(a.id) && typeof a.nom === "string" &&
    typeof a.nota === "string" && Array.isArray(a.dies) && a.dies.every((d: unknown) => Number.isInteger(d) && (d as number) >= 0 && (d as number) < 7) &&
    Number.isFinite(a.inici) && Number.isFinite(a.fi) && Number.isInteger(a.places) && a.places > 0 &&
    Number.isInteger(a.lliures) && a.lliures >= 0 && Number.isFinite(a.preu) &&
    (a.nivell === "tots" || NIVELLS.some((n) => n.id === a.nivell)) && a.unitat in UNITATS
  );
}

function carrega(): { contingut: Contingut; canviat: boolean } {
  try {
    const cru = localStorage.getItem(CLAU);
    if (cru) {
      const c = JSON.parse(cru);
      const tarifes: Tarifa[] = PER_DEFECTE.tarifes.map((t) => {
        const p = c.tarifes?.find((x: any) => x?.id === t.id)?.preu;
        return { ...t, preu: Number.isFinite(p) && p >= 0 ? p : t.preu };
      });
      if (Array.isArray(c.activitats) && c.activitats.every(esActivitat) && Number.isInteger(c.anyTarifes)) {
        return { contingut: { activitats: c.activitats, anyTarifes: c.anyTarifes, tarifes }, canviat: true };
      }
    }
  } catch {
    /* Si el que hi ha desat no es pot llegir, es torna a l'original. */
  }
  return { contingut: copia(PER_DEFECTE), canviat: false };
}

export interface App {
  contingut: Contingut;
  edicio: boolean;
  filtre: NivellId | null;
  desa(): void;
  pinta(): void;
  canvi(fn: () => void): Promise<void>;
  avisa(text: string): void;
  despresDePintar: (() => void) | null;
}

const inicial = carrega();
let canviat = inicial.canviat;
let paret: { nivell(n: NivellId | null): void } | null = null;

const app: App = {
  contingut: inicial.contingut,
  edicio: false,
  filtre: null,
  despresDePintar: null,
  desa() {
    canviat = true;
    try {
      localStorage.setItem(CLAU, JSON.stringify(app.contingut));
    } catch {
      app.avisa("El navegador no deixa desar. Els canvis duraran fins que tanquis la pestanya.");
    }
  },
  pinta,
  // Els canvis de llista es fan amb una transició: es veu què entra, què surt i què es mou.
  async canvi(fn) {
    const doc = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } };
    if (redueix.matches || !doc.startViewTransition) {
      fn();
      return;
    }
    try {
      await doc.startViewTransition(fn).finished;
    } catch {
      /* transició saltada: el canvi ja s'ha fet */
    }
  },
  avisa(text) {
    const a = $("avis");
    a.textContent = "";
    requestAnimationFrame(() => (a.textContent = text));
    clearTimeout(avisTemps);
    avisTemps = window.setTimeout(() => (a.textContent = ""), 4500);
  },
};
let avisTemps = 0;

// ---- Pintar ----

function pinta() {
  $("llista-activitats").innerHTML = vistaActivitats(app.contingut, app.filtre, app.edicio);
  $("llista-tarifes").innerHTML = vistaTarifes(app.contingut, app.edicio);
  $("llegenda").innerHTML = vistaLlegenda(app.filtre, true);
  pintaMode();
  pintaOpcions();
  app.despresDePintar?.();
}

function pintaMode() {
  document.documentElement.classList.toggle("edicio", app.edicio);
  $("commuta").setAttribute("aria-checked", String(app.edicio));
  $("mode-text").textContent = app.edicio
    ? "Pots canviar les activitats i les tarifes. La resta està protegida."
    : canviat
      ? "Estàs veient el web amb els teus canvis."
      : "";
  const fi = $("mode-fi");
  if (!canviat) fi.innerHTML = "";
  else if (!fi.querySelector("[data-restableix], [data-restableix-si]")) {
    fi.innerHTML = `<button type="button" class="eina" data-restableix>Restableix</button>`;
  }
}

function posaNivellParet(n: NivellId | null) {
  const marc = $("paret-marc");
  if (n) marc.dataset.nivell = n;
  else delete marc.dataset.nivell;
  paret?.nivell(n);
}

function posaFiltre(n: NivellId | null) {
  if (app.filtre === n) n = null;
  app.filtre = n;
  posaNivellParet(n);
  void app.canvi(pinta).then(() => {
    document.querySelector<HTMLElement>(`#llegenda [data-nivell="${n ?? ""}"]`)?.focus({ preventScroll: true });
  });
  const nom = n ? NIVELLS.find((x) => x.id === n)!.nom.toLowerCase() : "";
  const quantes = app.contingut.activitats.filter((a) => !n || a.nivell === n || a.nivell === "tots").length;
  app.avisa(n ? `Nivell ${nom}: ${quantes} ${quantes === 1 ? "activitat" : "activitats"}.` : "Es mostren totes les activitats.");
}

// ---- Obert o tancat, ara ----

function ara(): Date {
  const forcat = new URLSearchParams(location.search).get("ara");
  const d = forcat ? new Date(forcat) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

let darrerEstat = "";
function pintaEstat() {
  const e = estatAra(ara());
  const clau = `${e.paraula}|${e.detall}|${e.avui}`;
  if (clau === darrerEstat) return;
  darrerEstat = clau;
  $("estat").classList.toggle("obert", e.obert);
  $("estat").classList.toggle("tancat", !e.obert);
  $("estat-abans").textContent = "Ara és";
  $("estat-paraula").textContent = e.paraula;
  $("estat-detall").textContent = e.detall;
  $("horari").innerHTML = vistaHorari(e.avui);
}

// ---- Demanar plaça ----

function pintaOpcions() {
  const sel = document.querySelector<HTMLSelectElement>("#f-act");
  if (!sel || app.contingut.activitats.length === 0) {
    if (!document.querySelector(".confirmacio")) pintaFormulari();
    return;
  }
  sel.innerHTML = vistaOpcions(app.contingut, sel.value);
}

function pintaFormulari(triada = "") {
  const lloc = $("formulari");
  if (app.contingut.activitats.length === 0) {
    lloc.innerHTML = `<p class="buit">Ara no hi ha cap activitat per demanar. Escriu-nos i t’avisem quan en programem.</p>`;
    return;
  }
  lloc.innerHTML =
    `<form id="form-placa" class="form" novalidate>` +
    camp("f-act", "Activitat", `<select id="f-act" name="f-act">${vistaOpcions(app.contingut, triada)}</select>`) +
    camp("f-nom", "Com et dius", entrada("f-nom", "", 'type="text" autocomplete="given-name" maxlength="60"')) +
    camp("f-quants", "Quants sou", entrada("f-quants", 1, 'type="number" inputmode="numeric" min="1" max="8"'), "curt") +
    camp("f-contacte", "Correu o telèfon", entrada("f-contacte", "", 'type="text" autocomplete="email" maxlength="80"')) +
    camp("f-nota", "Vols dir-nos res més? <span class=\"suau\">Si no, deixa-ho en blanc.</span>", `<textarea id="f-nota" name="f-nota" rows="2" maxlength="300"></textarea>`) +
    `<p><button type="submit" class="boto ple">Demana la plaça</button></p>` +
    `</form>`;
}

function enviaPlaca(form: HTMLFormElement) {
  const a = app.contingut.activitats.find((x) => x.id === valor(form, "f-act"));
  const nom = valor(form, "f-nom");
  const quants = Number(valor(form, "f-quants"));
  const contacte = valor(form, "f-contacte");
  const nota = valor(form, "f-nota");
  const errors: Record<string, string> = {};
  if (!a) errors["f-act"] = "Tria una activitat.";
  if (nom.length < 2) errors["f-nom"] = "Digue’ns el teu nom.";
  if (!Number.isInteger(quants) || quants < 1 || quants > 8) errors["f-quants"] = "Posa-hi un nombre de l’1 al 8.";
  else if (a && a.lliures > 0 && quants > a.lliures)
    errors["f-quants"] = a.lliures === 1 ? "Només queda 1 plaça." : `Només queden ${a.lliures} places.`;
  const esCorreu = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contacte);
  const esTelefon = contacte.replace(/\D/g, "").length >= 9 && /^[\d\s+().-]+$/.test(contacte);
  if (!esCorreu && !esTelefon) errors["f-contacte"] = "Escriu un correu o un telèfon on et puguem contestar.";
  if (marcaErrors(form, errors) || !a) return;

  const espera = a.lliures === 0;
  const total = quants > 1 ? `${quants} × ${preu(a.preu)} = ${preu(a.preu * quants)}` : preu(a.preu);
  $("formulari").innerHTML =
    `<div class="confirmacio" tabindex="-1">` +
    `<h3>${espera ? "Petició per a la llista d’espera" : "Petició preparada"}</h3>` +
    `<dl>` +
    `<div><dt>Activitat</dt><dd>${esc(a.nom)}</dd></div>` +
    `<div><dt>Quan</dt><dd>${textQuan(a)}</dd></div>` +
    `<div><dt>Per a</dt><dd>${esc(nom)}${quants > 1 ? `, ${quants} persones` : ""}</dd></div>` +
    `<div><dt>Preu</dt><dd>${total} ${UNITATS[a.unitat]}</dd></div>` +
    `<div><dt>Et contestaríem a</dt><dd>${esc(contacte)}</dd></div>` +
    (nota ? `<div><dt>Ens dius</dt><dd>${esc(nota)}</dd></div>` : "") +
    `</dl>` +
    `<p class="no-enviat"><strong>Això és una mostra: no s’ha enviat res.</strong> Al web de debò, aquesta petició arribaria al correu del centre${espera ? " i t’avisarien quan quedés una plaça lliure" : ""}. Aquí no surt del teu navegador ni s’hi desa.</p>` +
    `<p><button type="button" class="boto" data-una-altra>Fes-ne una altra</button></p>` +
    `</div>`;
  document.querySelector<HTMLElement>(".confirmacio")?.focus();
}

// ---- Paret 3D: després del text, només si es veu i si el navegador pot ----

function preparaParet() {
  if (redueix.matches) return;
  const marc = $("paret-marc");
  const mira = new IntersectionObserver(
    (ents) => {
      if (!ents.some((e) => e.isIntersecting)) return;
      mira.disconnect();
      const carregaho = () =>
        import("./paret3d")
          .then((m) => m.munta(marc, $<HTMLInputElement>("gir")))
          .then((api) => {
            if (!api) return;
            paret = api;
            $("paret-gir").hidden = false;
            api.nivell((marc.dataset.nivell as NivellId) ?? null);
          })
          .catch(() => {
            /* sense 3D es queda el dibuix */
          });
      "requestIdleCallback" in window ? requestIdleCallback(carregaho, { timeout: 1500 }) : setTimeout(carregaho, 300);
    },
    { rootMargin: "200px" },
  );
  mira.observe(marc);
}

// ---- Esdeveniments ----

function nivellDeFila(el: Element | null): NivellId | null | undefined {
  const fila = el?.closest<HTMLElement>(".act[data-id]");
  if (!fila) return undefined;
  const n = app.contingut.activitats.find((a) => a.id === fila.dataset.id)?.nivell as NivellAct | undefined;
  return !n || n === "tots" ? null : n;
}

document.addEventListener("click", (ev) => {
  const t = ev.target as HTMLElement;

  const niv = t.closest<HTMLElement>("button[data-nivell]");
  if (niv) return posaFiltre((niv.dataset.nivell || null) as NivellId | null);

  const demana = t.closest<HTMLAnchorElement>("a[data-demana]");
  if (demana) {
    ev.preventDefault();
    pintaFormulari(demana.dataset.demana);
    $("placa").scrollIntoView({ behavior: redueix.matches ? "auto" : "smooth", block: "start" });
    document.querySelector<HTMLElement>("#f-nom")?.focus({ preventScroll: true });
    return;
  }

  if (t.closest("[data-una-altra]")) {
    pintaFormulari();
    document.querySelector<HTMLElement>("#f-act")?.focus();
    return;
  }

  if (t.closest("#commuta")) return void commuta();

  if (t.closest("[data-restableix]")) {
    $("mode-fi").innerHTML =
      `<span class="segur">Tornem al contingut original?</span>` +
      `<button type="button" class="eina" data-restableix-si>Sí, restableix</button>` +
      `<button type="button" class="eina" data-restableix-no>No</button>`;
    document.querySelector<HTMLElement>("[data-restableix-si]")?.focus();
    return;
  }
  if (t.closest("[data-restableix-no]")) {
    $("mode-fi").innerHTML = "";
    pintaMode();
    document.querySelector<HTMLElement>("[data-restableix]")?.focus();
    return;
  }
  if (t.closest("[data-restableix-si]")) {
    try {
      localStorage.removeItem(CLAU);
    } catch {
      /* res a esborrar */
    }
    app.contingut = copia(PER_DEFECTE);
    canviat = false;
    app.filtre = null;
    posaNivellParet(null);
    $("mode-fi").innerHTML = "";
    document.dispatchEvent(new CustomEvent("xorrera:restablert"));
    void app.canvi(pinta);
    $("commuta").focus();
    app.avisa("Hem tornat al contingut original.");
  }
});

document.addEventListener("submit", (ev) => {
  const form = ev.target as HTMLFormElement;
  if (form.id === "form-placa") {
    ev.preventDefault();
    enviaPlaca(form);
  }
});

// Passar per una activitat (amb el ratolí o el teclat) ensenya les seves vies a la paret.
const llista = $("llista-activitats");
llista.addEventListener("mouseover", (ev) => {
  const n = nivellDeFila(ev.target as Element);
  if (n !== undefined) posaNivellParet(n ?? app.filtre);
});
llista.addEventListener("mouseleave", () => posaNivellParet(app.filtre));
llista.addEventListener("focusin", (ev) => {
  const n = nivellDeFila(ev.target as Element);
  if (n !== undefined) posaNivellParet(n ?? app.filtre);
});
llista.addEventListener("focusout", () => posaNivellParet(app.filtre));

let editorCarregat = false;
async function commuta() {
  if (!editorCarregat) {
    const m = await import("./editor");
    m.inicia(app);
    editorCarregat = true;
  }
  app.edicio = !app.edicio;
  await app.canvi(pinta);
  app.avisa(
    app.edicio
      ? "Mode d’edició activat. Cada activitat té els botons Edita i Treu."
      : "Has sortit del mode d’edició. Així ho veu qui visita el web.",
  );
}

// ---- Arrencada ----

if (canviat) pinta();
else {
  $("llegenda").innerHTML = vistaLlegenda(null, true);
  pintaMode();
}
pintaFormulari();
pintaEstat();
setInterval(pintaEstat, 20000);
document.addEventListener("visibilitychange", () => !document.hidden && pintaEstat());
preparaParet();
