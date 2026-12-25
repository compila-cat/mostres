// Mode d'edició. Només toca dues coses: les activitats i les tarifes.
// Tot passa per formularis que comproven el que s'hi escriu abans de desar.

import { camp, entrada, marcaErrors, valor } from "./camps";
import {
  DIES,
  HORARI,
  NIVELLS,
  UNITATS,
  esc,
  hora,
  horaCamp,
  majuscula,
  type Activitat,
  type NivellAct,
  type Unitat,
} from "./dades";
import type { App } from "./main";

let app: App;
let treta: { act: Activitat; index: number } | null = null;

const ABREUJAT = ["Dl", "Dt", "Dc", "Dj", "Dv", "Ds", "Dg"];

const NOVA: Omit<Activitat, "id"> = {
  nom: "",
  nota: "",
  dies: [],
  inici: 1080,
  fi: 1170,
  nivell: "verd",
  places: 10,
  lliures: 10,
  preu: 0,
  unitat: "sessio",
};

function formActivitat(a: Omit<Activitat, "id">, id: string): string {
  const dies = DIES.map((d, i) => {
    const tancat = !HORARI[i];
    return (
      `<label class="dia${tancat ? " tancat" : ""}"><input type="checkbox" name="dia" value="${i}"` +
      `${a.dies.includes(i) ? " checked" : ""}${tancat ? " disabled" : ""} /><span aria-hidden="true">${ABREUJAT[i]}</span>` +
      `<span class="nomes-lector">${majuscula(d)}${tancat ? ", tancat" : ""}</span></label>`
    );
  }).join("");
  const nivells =
    NIVELLS.map((n) => `<option value="${n.id}"${a.nivell === n.id ? " selected" : ""}>${n.nom} · ${n.graus}</option>`).join("") +
    `<option value="tots"${a.nivell === "tots" ? " selected" : ""}>Tots els nivells</option>`;
  const unitats = (Object.keys(UNITATS) as Unitat[])
    .map((u) => `<option value="${u}"${a.unitat === u ? " selected" : ""}>${UNITATS[u]}</option>`)
    .join("");
  const preuText = a.preu ? String(a.preu).replace(".", ",") : "";
  return (
    `<form class="form edita" novalidate data-form-act="${id}" aria-label="${id === "nova" ? "Activitat nova" : `Edita ${esc(a.nom)}`}">` +
    `<p class="edita-titol">${id === "nova" ? "Activitat nova" : "Estàs editant aquesta activitat"}</p>` +
    camp("e-nom", "Nom", entrada("e-nom", a.nom, 'type="text" maxlength="60" autocomplete="off"')) +
    camp("e-nota", "Una línia que l’expliqui <span class=\"suau\">Si vols.</span>", entrada("e-nota", a.nota, 'type="text" maxlength="90" autocomplete="off"')) +
    `<fieldset class="camp" id="e-dies" aria-describedby="e-e-dies"><legend>Dies</legend><div class="dies">${dies}</div>` +
    `<span class="error" id="e-e-dies" hidden></span></fieldset>` +
    `<div class="parell">` +
    camp("e-inici", "Comença", entrada("e-inici", horaCamp(a.inici), 'type="time" step="300"')) +
    camp("e-fi", "Acaba", entrada("e-fi", horaCamp(a.fi), 'type="time" step="300"')) +
    `</div>` +
    camp("e-nivell", "Nivell", `<select id="e-nivell" name="e-nivell">${nivells}</select>`) +
    `<div class="parell">` +
    camp("e-places", "Places", entrada("e-places", a.places, 'type="number" inputmode="numeric" min="1" max="60"')) +
    camp("e-lliures", "En queden", entrada("e-lliures", a.lliures, 'type="number" inputmode="numeric" min="0" max="60"')) +
    `</div>` +
    `<div class="parell">` +
    camp("e-preu", "Preu, en euros", entrada("e-preu", preuText, 'type="text" inputmode="decimal" maxlength="7" autocomplete="off"')) +
    camp("e-unitat", "Es paga", `<select id="e-unitat" name="e-unitat">${unitats}</select>`) +
    `</div>` +
    `<p class="edita-fi"><button type="submit" class="boto ple">Desa</button>` +
    `<button type="button" class="boto" data-descarta>Descarta</button></p>` +
    `</form>`
  );
}

function minuts(t: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

function llegeixPreu(t: string): number | null {
  return /^\d{1,4}([.,]\d{1,2})?$/.test(t) ? Number(t.replace(",", ".")) : null;
}

function validaActivitat(form: HTMLFormElement): Omit<Activitat, "id"> | null {
  const e: Record<string, string> = {};
  const nom = valor(form, "e-nom").replace(/\s+/g, " ");
  const nota = valor(form, "e-nota").replace(/\s+/g, " ");
  const dies = [...form.querySelectorAll<HTMLInputElement>('input[name="dia"]:checked')].map((i) => Number(i.value));
  const inici = minuts(valor(form, "e-inici"));
  const fi = minuts(valor(form, "e-fi"));
  const places = Number(valor(form, "e-places"));
  const lliures = Number(valor(form, "e-lliures"));
  const p = llegeixPreu(valor(form, "e-preu"));

  if (nom.length < 3) e["e-nom"] = "Posa-hi un nom de tres lletres o més.";
  if (dies.length === 0) e["e-dies"] = "Tria un dia com a mínim.";
  if (inici === null) e["e-inici"] = "Falta l’hora.";
  if (fi === null) e["e-fi"] = "Falta l’hora.";
  if (inici !== null && fi !== null) {
    if (fi - inici < 30) e["e-fi"] = "Ha d’acabar mitja hora després de començar, com a mínim.";
    else {
      for (const d of dies) {
        const f = HORARI[d];
        if (f && (inici < f.obre || fi > f.tanca)) {
          e[inici < f.obre ? "e-inici" : "e-fi"] = `${majuscula(DIES[d])} obrim de ${hora(f.obre)} a ${hora(f.tanca)}.`;
          break;
        }
      }
    }
  }
  if (!Number.isInteger(places) || places < 1 || places > 60) e["e-places"] = "Entre 1 i 60.";
  if (!Number.isInteger(lliures) || lliures < 0) e["e-lliures"] = "Zero o més.";
  else if (!e["e-places"] && lliures > places) e["e-lliures"] = `No en poden quedar més de ${places}.`;
  if (p === null) e["e-preu"] = "Escriu un import, com ara 24 o 8,50.";

  if (marcaErrors(form, e)) return null;
  return {
    nom,
    nota,
    dies,
    inici: inici!,
    fi: fi!,
    nivell: valor(form, "e-nivell") as NivellAct,
    places,
    lliures,
    preu: p!,
    unitat: valor(form, "e-unitat") as Unitat,
  };
}

function formTarifes(): string {
  const c = app.contingut;
  return (
    `<form class="form edita" novalidate data-form-tarifes aria-label="Edita les tarifes">` +
    `<p class="edita-titol">Estàs editant les tarifes</p>` +
    camp("t-any", "Any", entrada("t-any", c.anyTarifes, 'type="number" inputmode="numeric" min="2024" max="2100"'), "curt") +
    `<div class="preus">` +
    c.tarifes
      .map((t) =>
        camp(`t-${t.id}`, esc(t.nom), entrada(`t-${t.id}`, String(t.preu).replace(".", ","), 'type="text" inputmode="decimal" maxlength="7" autocomplete="off"') + `<span class="euro" aria-hidden="true">€</span>`, "preu"),
      )
      .join("") +
    `</div>` +
    `<p class="edita-fi"><button type="submit" class="boto ple">Desa les tarifes</button>` +
    `<button type="button" class="boto" data-descarta>Descarta</button></p>` +
    `</form>`
  );
}

function desaTarifes(form: HTMLFormElement) {
  const e: Record<string, string> = {};
  const any = Number(valor(form, "t-any"));
  if (!Number.isInteger(any) || any < 2024 || any > 2100) e["t-any"] = "Un any entre 2024 i 2100.";
  const preus = app.contingut.tarifes.map((t) => {
    const p = llegeixPreu(valor(form, `t-${t.id}`));
    if (p === null) e[`t-${t.id}`] = "Escriu un import, com ara 11 o 8,50.";
    return p;
  });
  if (marcaErrors(form, e)) return;
  app.contingut.anyTarifes = any;
  app.contingut.tarifes.forEach((t, i) => (t.preu = preus[i]!));
  app.desa();
  void app.canvi(app.pinta).then(() => {
    senyala(document.querySelector<HTMLElement>(".tarifes"));
    document.querySelector<HTMLElement>("[data-edita-tarifes]")?.focus();
  });
  app.avisa(`Tarifes ${any} desades. Ja es veuen al web.`);
}

function senyala(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove("acabat-de-desar");
  void el.offsetWidth;
  el.classList.add("acabat-de-desar");
}

function assegura(): HTMLElement {
  const lloc = document.getElementById("llista-activitats")!;
  let ul = lloc.querySelector<HTMLElement>("ul.acts");
  if (!ul) {
    ul = document.createElement("ul");
    ul.className = "acts";
    const buit = lloc.querySelector(".buit");
    if (buit) buit.replaceWith(ul);
    else lloc.insertBefore(ul, lloc.querySelector(".afegeix"));
  }
  return ul;
}

// Després de treure una activitat, al seu lloc queda la manera de desfer-ho.
function despresDePintar() {
  if (!treta || !app.edicio) return;
  const ul = assegura();
  const abans = app.contingut.activitats
    .slice(0, treta.index)
    .filter((a) => !app.filtre || a.nivell === app.filtre || a.nivell === "tots").length;
  const li = document.createElement("li");
  li.className = "act treta";
  li.innerHTML = `<p>Has tret «${esc(treta.act.nom)}».</p><button type="button" class="eina" data-desfes>Desfés</button>`;
  ul.insertBefore(li, ul.children[abans] ?? null);
}

function obreForm(id: string) {
  const ja = document.querySelector<HTMLFormElement>("form[data-form-act]");
  if (ja) app.pinta();
  if (id === "nova") {
    const li = document.createElement("li");
    li.className = "act editant";
    li.innerHTML = formActivitat(NOVA, "nova");
    assegura().append(li);
  } else {
    const a = app.contingut.activitats.find((x) => x.id === id);
    const li = document.getElementById(`act-${id}`);
    if (!a || !li) return;
    li.classList.add("editant");
    li.innerHTML = formActivitat(a, id);
  }
  const nom = document.querySelector<HTMLInputElement>("#e-nom");
  nom?.focus();
  nom?.closest("li")?.scrollIntoView({ block: "nearest" });
}

export function inicia(a: App) {
  app = a;
  app.despresDePintar = despresDePintar;
  document.addEventListener("xorrera:restablert", () => (treta = null));

  document.addEventListener("click", (ev) => {
    if (!app.edicio) return;
    const t = ev.target as HTMLElement;

    const edita = t.closest<HTMLElement>("[data-edita]");
    if (edita) return obreForm(edita.dataset.edita!);

    if (t.closest("[data-afegeix]")) {
      if (app.filtre) {
        app.filtre = null;
        delete document.getElementById("paret-marc")!.dataset.nivell;
        app.pinta();
      }
      return obreForm("nova");
    }

    const treu = t.closest<HTMLElement>("[data-treu]");
    if (treu) {
      const index = app.contingut.activitats.findIndex((x) => x.id === treu.dataset.treu);
      if (index < 0) return;
      const [act] = app.contingut.activitats.splice(index, 1);
      treta = { act, index };
      app.desa();
      void app.canvi(app.pinta).then(() => document.querySelector<HTMLElement>("[data-desfes]")?.focus());
      app.avisa(`Has tret «${act.nom}». Ho pots desfer.`);
      return;
    }

    if (t.closest("[data-desfes]") && treta) {
      const { act, index } = treta;
      treta = null;
      app.contingut.activitats.splice(Math.min(index, app.contingut.activitats.length), 0, act);
      app.desa();
      void app.canvi(app.pinta).then(() => document.querySelector<HTMLElement>(`[data-edita="${act.id}"]`)?.focus());
      app.avisa(`«${act.nom}» torna a ser a la llista.`);
      return;
    }

    if (t.closest("[data-edita-tarifes]")) {
      document.getElementById("llista-tarifes")!.innerHTML = formTarifes();
      document.querySelector<HTMLElement>("#t-any")?.focus();
      return;
    }

    if (t.closest("[data-descarta]")) {
      const form = t.closest("form")!;
      const id = form.getAttribute("data-form-act");
      app.pinta();
      const torna = form.hasAttribute("data-form-tarifes")
        ? "[data-edita-tarifes]"
        : id === "nova"
          ? "[data-afegeix]"
          : `[data-edita="${id}"]`;
      document.querySelector<HTMLElement>(torna)?.focus();
    }
  });

  document.addEventListener("submit", (ev) => {
    const form = ev.target as HTMLFormElement;
    if (form.hasAttribute("data-form-tarifes")) {
      ev.preventDefault();
      return desaTarifes(form);
    }
    const id = form.getAttribute("data-form-act");
    if (!id) return;
    ev.preventDefault();
    const dades = validaActivitat(form);
    if (!dades) return;
    let desada: Activitat;
    if (id === "nova") {
      desada = { id: `a-${Date.now().toString(36)}`, ...dades };
      app.contingut.activitats.push(desada);
    } else {
      const i = app.contingut.activitats.findIndex((x) => x.id === id);
      if (i < 0) return;
      desada = { id, ...dades };
      app.contingut.activitats[i] = desada;
    }
    treta = null;
    app.desa();
    void app.canvi(app.pinta).then(() => {
      senyala(document.getElementById(`act-${desada.id}`));
      document.querySelector<HTMLElement>(`[data-edita="${desada.id}"]`)?.focus();
    });
    app.avisa(`«${desada.nom}» desada. Ja es veu al web.`);
  });
}
