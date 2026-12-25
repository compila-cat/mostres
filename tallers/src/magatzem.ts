// L'estat del visitant: les reserves que ha fet. Viu al navegador i prou.

import type { Sessio } from "./dades";

export type Reserva = {
  ref: string;
  tallerId: string;
  dia: number;
  places: number;
  nom: string;
  correu: string;
  total: number;
  /** places lliures just abans de reservar, per ensenyar el canvi */
  abans: number;
  feta: string;
};

type Estat = { v: 1; reserves: Reserva[] };

const CLAU = "deudits:v1";
let memoria: Estat = { v: 1, reserves: [] };

function llegeix(): Estat {
  try {
    const brut = localStorage.getItem(CLAU);
    if (!brut) return { v: 1, reserves: [] };
    const e = JSON.parse(brut) as Estat;
    if (e && e.v === 1 && Array.isArray(e.reserves)) return e;
  } catch {
    /* sense localStorage, la mostra funciona igual mentre duri la visita */
    return memoria;
  }
  return { v: 1, reserves: [] };
}

function desa(e: Estat) {
  memoria = e;
  try {
    localStorage.setItem(CLAU, JSON.stringify(e));
  } catch {
    /* ídem */
  }
}

export function reserves(): Reserva[] {
  return llegeix().reserves;
}

export function reserva(ref: string): Reserva | undefined {
  return reserves().find((r) => r.ref === ref);
}

export function lliures(s: Sessio): number {
  const meves = reserves()
    .filter((r) => r.tallerId === s.tallerId && r.dia === s.dia)
    .reduce((n, r) => n + r.places, 0);
  return Math.max(0, s.lliuresBase - meves);
}

function novaRef(): string {
  const lletres = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const atzar = new Uint8Array(5);
  crypto.getRandomValues(atzar);
  return "DD-" + Array.from(atzar, (b) => lletres[b % lletres.length]).join("");
}

/** Fa la reserva si encara hi ha lloc. Torna `undefined` si algú s'hi ha avançat. */
export function reservar(
  s: Sessio,
  dades: { places: number; nom: string; correu: string; preu: number },
): Reserva | undefined {
  const abans = lliures(s);
  if (dades.places < 1 || dades.places > abans) return undefined;
  const e = llegeix();
  const r: Reserva = {
    ref: novaRef(),
    tallerId: s.tallerId,
    dia: s.dia,
    places: dades.places,
    nom: dades.nom,
    correu: dades.correu,
    total: dades.places * dades.preu,
    abans,
    feta: new Date().toISOString(),
  };
  desa({ v: 1, reserves: [...e.reserves, r] });
  return r;
}

export function restableix() {
  memoria = { v: 1, reserves: [] };
  try {
    localStorage.removeItem(CLAU);
  } catch {
    /* ídem */
  }
}

export function quanCanvia(fn: () => void) {
  window.addEventListener("storage", (ev) => {
    if (ev.key === CLAU || ev.key === null) fn();
  });
}
