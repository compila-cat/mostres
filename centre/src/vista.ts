// Funcions que converteixen el contingut en HTML. Les fa servir la construcció
// (per deixar-ho escrit a la pàgina) i el navegador (quan canvies alguna cosa).

import {
  CORREU,
  DIES,
  FESTIUS,
  HORARI,
  NIVELLS,
  UNITATS,
  esc,
  hora,
  majuscula,
  preu,
  textNivell,
  textQuan,
  type Activitat,
  type Contingut,
  type NivellId,
} from "./dades";
import { VIES_PER_NIVELL } from "./paret-dades";

export function vistaHorari(avui = -1): string {
  const files = HORARI.map((f, i) => {
    const es = i === avui;
    return (
      `<tr${es ? ' class="avui"' : ""}><th scope="row">${majuscula(DIES[i])}${es ? ' <span class="marca">avui</span>' : ""}</th>` +
      `<td>${f ? `${hora(f.obre)} – ${hora(f.tanca)}` : "Tancat"}</td></tr>`
    );
  }).join("");
  const mesos = ["de gener", "de febrer", "de març", "d’abril", "de maig", "de juny", "de juliol", "d’agost", "de setembre", "d’octubre", "de novembre", "de desembre"];
  const fest = FESTIUS.map((f) => `${f.dia} ${mesos[f.mes - 1]}`);
  return (
    `<table class="horari"><caption class="nomes-lector">Horari d’obertura</caption><tbody>${files}</tbody></table>` +
    `<p class="festius">Festius que tanquem: ${fest.slice(0, -1).join(", ")} i ${fest[fest.length - 1]}.</p>`
  );
}

export function vistaLlegenda(filtre: NivellId | null, interactiu: boolean): string {
  const cos = (n: (typeof NIVELLS)[number]) =>
    `<span class="taca n-${n.id}" aria-hidden="true"></span><span class="niv-nom">${n.nom}</span>` +
    `<span class="niv-graus">${n.graus}</span><span class="niv-per">${n.per}</span><span class="nomes-lector">, ${VIES_PER_NIVELL[n.id]} ${VIES_PER_NIVELL[n.id] === 1 ? "via" : "vies"} a la paret</span>`;
  if (!interactiu) {
    return `<ul class="llegenda">${NIVELLS.map((n) => `<li class="niv n-${n.id}">${cos(n)}</li>`).join("")}</ul>`;
  }
  return (
    `<div class="llegenda" role="group" aria-label="Filtra per nivell">` +
    NIVELLS.map(
      (n) =>
        `<button type="button" class="niv n-${n.id}" data-nivell="${n.id}" aria-pressed="${filtre === n.id}">${cos(n)}</button>`,
    ).join("") +
    `</div>`
  );
}

function vistaPlaces(a: Activitat): string {
  const ple = a.lliures === 0;
  const pct = Math.round(((a.places - a.lliures) / a.places) * 100);
  const text = ple
    ? `Ple <span class="suau">· ${a.places} places</span>`
    : `${a.lliures === 1 ? "Queda" : "Queden"} ${a.lliures} <span class="suau">de ${a.places}</span>`;
  return `<span class="mesura${ple ? " plena" : ""}" aria-hidden="true"><span style="width:${pct}%"></span></span>${text}`;
}

export function vistaActivitat(a: Activitat, edicio: boolean): string {
  const ple = a.lliures === 0;
  const assumpte = encodeURIComponent(`${ple ? "Llista d’espera" : "Plaça"}: ${a.nom}`);
  return (
    `<li class="act n-${a.nivell}" id="act-${a.id}" data-id="${a.id}" style="view-transition-name:act-${a.id}">` +
    `<h3 class="act-nom">${esc(a.nom)}</h3>` +
    `<p class="act-preu"><strong>${preu(a.preu)}</strong> <span>${UNITATS[a.unitat]}</span></p>` +
    (a.nota ? `<p class="act-nota">${esc(a.nota)}</p>` : "") +
    `<dl class="act-dades">` +
    `<div><dt>Quan</dt><dd>${textQuan(a)}</dd></div>` +
    `<div><dt>Nivell</dt><dd><span class="taca n-${a.nivell}" aria-hidden="true"></span>${textNivell(a.nivell)}</dd></div>` +
    `<div><dt>Places</dt><dd>${vistaPlaces(a)}</dd></div>` +
    `</dl>` +
    `<p class="act-accio"><a class="boto" data-demana="${a.id}" href="mailto:${CORREU}?subject=${assumpte}">` +
    `${ple ? "Apunta’t a la llista d’espera" : "Demana plaça"}<span class="nomes-lector">: ${esc(a.nom)}</span></a></p>` +
    (edicio
      ? `<p class="act-eines"><button type="button" class="eina" data-edita="${a.id}">Edita<span class="nomes-lector"> ${esc(a.nom)}</span></button>` +
        `<button type="button" class="eina" data-treu="${a.id}">Treu<span class="nomes-lector"> ${esc(a.nom)}</span></button></p>`
      : "") +
    `</li>`
  );
}

export function compta(n: number): string {
  if (n === 0) return "Cap activitat programada";
  return n === 1 ? "1 activitat" : `${n} activitats`;
}

export function vistaActivitats(c: Contingut, filtre: NivellId | null, edicio: boolean): string {
  const llista = c.activitats.filter((a) => !filtre || a.nivell === filtre || a.nivell === "tots");
  let cos: string;
  if (c.activitats.length === 0) {
    cos = `<p class="buit">Ara mateix no hi ha cap activitat programada. Pots venir a escalar pel teu compte: mira les <a href="#tarifes">tarifes</a>.</p>`;
  } else if (llista.length === 0) {
    const n = NIVELLS.find((x) => x.id === filtre)!;
    cos = `<p class="buit">No hi ha cap activitat de nivell ${n.nom.toLowerCase()}. Les vies, sí: les tens a la paret.</p>`;
  } else {
    cos = `<ul class="acts">${llista.map((a) => vistaActivitat(a, edicio)).join("")}</ul>`;
  }
  const nota =
    filtre && c.activitats.length > 0
      ? `<p class="filtre-actiu">${compta(llista.length).replace("Cap activitat programada", "Cap activitat")} de nivell ${NIVELLS.find((x) => x.id === filtre)!.nom.toLowerCase()}. <button type="button" class="enllac" data-nivell="">Mostra-les totes</button></p>`
      : `<p class="filtre-actiu">${compta(c.activitats.length)}${c.activitats.length ? " aquest trimestre" : ""}.</p>`;
  return (
    nota +
    cos +
    (edicio ? `<p class="afegeix"><button type="button" class="boto ple" data-afegeix>Afegeix una activitat</button></p>` : "")
  );
}

export function vistaTarifes(c: Contingut, edicio: boolean): string {
  return (
    `<div class="tarifes-cap"><h2 id="t-tarifes">Tarifes ${c.anyTarifes}</h2>` +
    (edicio ? `<button type="button" class="eina" data-edita-tarifes>Edita les tarifes</button>` : "") +
    `</div>` +
    `<ul class="tarifes">` +
    c.tarifes
      .map(
        (t) =>
          `<li><span class="t-nom">${esc(t.nom)}${t.nota ? ` <span class="t-nota">${esc(t.nota)}</span>` : ""}</span>` +
          `<span class="t-fil" aria-hidden="true"></span><strong class="t-preu">${preu(t.preu)}</strong></li>`,
      )
      .join("") +
    `</ul>`
  );
}

export function vistaOpcions(c: Contingut, triada: string): string {
  return c.activitats
    .map(
      (a) =>
        `<option value="${a.id}"${a.id === triada ? " selected" : ""}>${esc(a.nom)}${a.lliures === 0 ? " (llista d’espera)" : ""}</option>`,
    )
    .join("");
}
