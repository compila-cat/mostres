import { useEffect, useState } from "preact/hooks";
import {
  HORA_INICI,
  PERSONES,
  client,
  importComanda,
  persona,
  producte,
  ruta,
  sembra,
  type Camp,
  type Canvi,
  type Comanda,
  type Estat,
  type Persona,
  type Registre,
} from "./dades";
import { dataHoraIso, dataIso } from "./format";

const CLAU = "brunzit-comandes-v1";
const HORA = 3_600_000;
/** Una comanda sortida s'ha de facturar abans de dos dies. */
export const TERMINI_FACTURA = 48 * HORA;

interface Desat {
  dia: string;
  comandes: Comanda[];
  registre: Registre[];
  seguentFactura: number;
  persona: string | null;
  transcorregut: number;
}

export interface Avis {
  text: string;
  registre?: number;
  n: number;
}

interface Mem extends Desat {
  avis: Avis | null;
  /** Comanda que s'acaba de moure, per ressaltar-la un moment. */
  moguda: number | null;
}

const avui = new Date();
const diaAvui = dataIso(avui.getTime());
const baseRellotge = new Date(avui.getFullYear(), avui.getMonth(), avui.getDate(), HORA_INICI[0], HORA_INICI[1]).getTime();
const carregat = Date.now();

function nou(): Desat {
  return { dia: diaAvui, ...sembra(avui), persona: null, transcorregut: 0 };
}

function llegeix(): Desat {
  try {
    const cru = localStorage.getItem(CLAU);
    if (cru) {
      const d = JSON.parse(cru) as Desat;
      // Les dates de la mostra són relatives a avui: si el dia ha canviat, es torna a sembrar.
      if (d.dia === diaAvui && Array.isArray(d.comandes) && Array.isArray(d.registre)) return d;
    }
  } catch {
    /* sense localStorage, la mostra funciona igual però no recorda res */
  }
  return nou();
}

let mem: Mem = { ...llegeix(), avis: null, moguda: null };
let transcorregutInicial = mem.transcorregut;
const oients = new Set<() => void>();

/** L'hora de la mostra: avui a les 10:40 més el temps que hi has passat (com a molt 7 h). */
export function ara() {
  return baseRellotge + Math.min(transcorregutInicial + (Date.now() - carregat), 7 * HORA);
}

function desa() {
  try {
    const { avis: _a, moguda: _m, ...d } = mem;
    localStorage.setItem(CLAU, JSON.stringify({ ...d, transcorregut: ara() - baseRellotge }));
  } catch {
    /* res */
  }
}

function posa(parcial: Partial<Mem>) {
  mem = { ...mem, ...parcial };
  desa();
  oients.forEach((f) => f());
}

addEventListener("pagehide", desa);
setInterval(() => oients.forEach((f) => f()), 20_000);

export function useEstat() {
  const [, repinta] = useState(0);
  useEffect(() => {
    const f = () => repinta((n) => n + 1);
    oients.add(f);
    return () => void oients.delete(f);
  }, []);
  return mem;
}

export const estat = () => mem;
export const jo = () => persona(mem.persona);

// ───────────────────────── Lectures ─────────────────────────

export const NOM_ESTAT: Record<Estat, string> = {
  rebuda: "Per preparar",
  preparada: "Preparada",
  enviada: "Ha sortit",
  facturada: "Facturada",
};
export const ESTATS: Estat[] = ["rebuda", "preparada", "enviada", "facturada"];

export interface Retard {
  des: number;
  que: "sortida" | "factura";
}

/** Què va tard i des de quan: es calcula, no s'escriu. */
export function retard(c: Comanda, t: number): Retard | null {
  if ((c.estat === "rebuda" || c.estat === "preparada") && t > c.sortida) return { des: c.sortida, que: "sortida" };
  if (c.estat === "enviada" && c.enviadaEl && t > c.enviadaEl + TERMINI_FACTURA)
    return { des: c.enviadaEl + TERMINI_FACTURA, que: "factura" };
  return null;
}

/** Qui té la comanda ara mateix, segons el pas on és. */
export function quiHoTe(c: Comanda): { camp: "prepara" | "factura"; id: string | null } | null {
  if (c.estat === "rebuda" || c.estat === "preparada") return { camp: "prepara", id: c.prepara };
  if (c.estat === "enviada") return { camp: "factura", id: c.factura };
  return null;
}

export const candidats = (camp: "prepara" | "factura") =>
  PERSONES.filter((p) => p.rol === (camp === "prepara" ? "magatzem" : "oficina"));

// ───────────────────────── Permisos ─────────────────────────

export interface Accio {
  etiqueta: string;
  fet: string;
  desti: Estat;
}

export function accioDe(c: Comanda, p: Persona | null): Accio | null {
  if (!p) return null;
  if (p.rol === "magatzem" && c.estat === "rebuda") return { etiqueta: "Preparada", fet: "preparada", desti: "preparada" };
  if (p.rol === "magatzem" && c.estat === "preparada") return { etiqueta: "Ha sortit", fet: "sortida", desti: "enviada" };
  if (p.rol === "oficina" && c.estat === "enviada") return { etiqueta: "Facturada", fet: "facturada", desti: "facturada" };
  return null;
}

export function potQuedarSela(c: Comanda, p: Persona | null) {
  if (!p) return false;
  const q = quiHoTe(c);
  if (!q || q.id === p.id) return false;
  return (q.camp === "prepara" && p.rol === "magatzem") || (q.camp === "factura" && p.rol === "oficina");
}

export const potReassignar = (p: Persona | null) => p?.rol === "direccio";
export const potExportar = (p: Persona | null) => p?.rol === "oficina" || p?.rol === "direccio";

export function potDesfer(r: Registre, p: Persona | null) {
  if (!p || r.tipus !== "canvi" || r.desfet) return false;
  if (r.qui !== p.id && p.rol !== "direccio") return false;
  // Només l'últim canvi viu de cada comanda, perquè els estats no quedin a mitges.
  for (let i = mem.registre.length - 1; i >= 0; i--) {
    const x = mem.registre[i];
    if (x.comanda === r.comanda && x.tipus === "canvi" && !x.desfet) return x.id === r.id;
  }
  return false;
}

// ───────────────────────── Accions ─────────────────────────

function aplica(c: Comanda, canvis: Canvi[], enrere = false): Comanda {
  const n = { ...c } as unknown as Record<Camp, unknown>;
  for (const k of canvis) n[k.camp] = enrere ? k.abans : k.despres;
  return n as unknown as Comanda;
}

function registra(c: Comanda, canvis: Canvi[], text: string, tipus: Registre["tipus"] = "canvi", desfa?: number) {
  const p = jo();
  if (!p) return;
  const t = Math.max(ara(), (mem.registre[mem.registre.length - 1]?.quan ?? 0) + 1000);
  const id = (mem.registre[mem.registre.length - 1]?.id ?? 0) + 1;
  const entrada: Registre = { id, quan: t, qui: p.id, comanda: c.id, tipus, canvis, desfa };
  if (tipus === "canvi") fetsAra.push(id);
  posa({
    comandes: mem.comandes.map((x) => (x.id === c.id ? aplica(c, canvis) : x)),
    registre: [...mem.registre.map((r) => (r.id === desfa ? { ...r, desfet: true } : r)), entrada],
    avis: { text, registre: tipus === "canvi" ? id : undefined, n: id },
    moguda: c.id,
  });
}

export function avanca(id: number) {
  const c = mem.comandes.find((x) => x.id === id);
  const p = jo();
  const a = c && accioDe(c, p);
  if (!c || !p || !a) return;
  const t = ara();
  const canvis: Canvi[] = [{ camp: "estat", abans: c.estat, despres: a.desti }];
  if (a.desti === "preparada") {
    canvis.push({ camp: "preparadaEl", abans: c.preparadaEl, despres: t });
    if (c.prepara !== p.id) canvis.push({ camp: "prepara", abans: c.prepara, despres: p.id });
  } else if (a.desti === "enviada") {
    canvis.push({ camp: "enviadaEl", abans: c.enviadaEl, despres: t });
  } else if (a.desti === "facturada") {
    const num = `F${String(new Date(t).getFullYear()).slice(2)}-${String(mem.seguentFactura).padStart(4, "0")}`;
    mem = { ...mem, seguentFactura: mem.seguentFactura + 1 };
    canvis.push({ camp: "facturadaEl", abans: c.facturadaEl, despres: t });
    canvis.push({ camp: "numFactura", abans: c.numFactura, despres: num });
    if (c.factura !== p.id) canvis.push({ camp: "factura", abans: c.factura, despres: p.id });
  }
  registra(c, canvis, `Comanda ${c.id} ${a.fet}.`);
}

export function assigna(id: number, qui: string | null) {
  const c = mem.comandes.find((x) => x.id === id);
  const p = jo();
  const q = c && quiHoTe(c);
  if (!c || !p || !q || q.id === qui) return;
  const permes = potReassignar(p) || (qui === p.id && potQuedarSela(c, p));
  if (!permes) return;
  const nom = persona(qui);
  registra(
    c,
    [{ camp: q.camp, abans: q.id, despres: qui }],
    nom ? (qui === p.id ? `La comanda ${c.id} ara la tens tu.` : `La comanda ${c.id} ara la té ${nom.amb}.`) : `La comanda ${c.id} ha quedat sense assignar.`,
  );
}

export function desfes(regId: number) {
  const r = mem.registre.find((x) => x.id === regId);
  const p = jo();
  if (!r || !potDesfer(r, p)) return;
  const c = mem.comandes.find((x) => x.id === r.comanda)!;
  const inversos = r.canvis.map((k) => ({ camp: k.camp, abans: k.despres, despres: k.abans }));
  registra(c, inversos, `Desfet: la comanda ${c.id} torna a estar com abans.`, "desfer", r.id);
}

/** Canvis fets en aquesta visita: Ctrl+Z només desfà aquests, mai la feina d'abans. */
let fetsAra: number[] = [];

/** L'últim canvi d'aquesta visita que encara es pot desfer (per a Ctrl+Z). */
export function ultimMeu() {
  const p = jo();
  for (let i = fetsAra.length - 1; i >= 0; i--) {
    const r = mem.registre.find((x) => x.id === fetsAra[i]);
    if (r && r.qui === p?.id && potDesfer(r, p)) return r;
  }
  return null;
}

export function entra(id: string | null) {
  posa({ persona: id, avis: null, moguda: null });
}

export function tancaAvis() {
  if (mem.avis) posa({ avis: null });
}

export function treuMoguda(id: number) {
  if (mem.moguda === id) posa({ moguda: null });
}

export function restableix() {
  transcorregutInicial = -(Date.now() - carregat);
  fetsAra = [];
  const p = mem.persona;
  mem = { ...nou(), persona: p, avis: null, moguda: null };
  posa({ avis: { text: "Dades restablertes: tot torna a ser com a l’inici.", n: Date.now() } });
}

// ───────────────────────── Exportació ─────────────────────────

const NOM_CAMP: Record<Camp, string> = {
  estat: "Estat",
  prepara: "Qui la prepara",
  factura: "Qui la factura",
  numFactura: "Factura",
  preparadaEl: "Preparada el",
  enviadaEl: "Sortida real",
  facturadaEl: "Facturada el",
};
export const CAMPS_VISIBLES: Camp[] = ["estat", "prepara", "factura", "numFactura"];
export const nomCamp = (c: Camp) => NOM_CAMP[c];

export function valor(camp: Camp, v: string | number | null): string {
  if (v === null || v === undefined) return camp === "prepara" || camp === "factura" ? "ningú" : "—";
  if (camp === "estat") return NOM_ESTAT[v as Estat];
  if (camp === "prepara" || camp === "factura") return persona(v as string)?.nom ?? String(v);
  if (typeof v === "number") return dataHoraIso(v);
  return String(v);
}

const cel = (v: string | number | null) => {
  if (v === null) return "";
  const s = typeof v === "number" ? String(v).replace(".", ",") : v;
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function baixa(nom: string, files: (string | number | null)[][]) {
  // Punt i coma i BOM: s'obre bé amb el full de càlcul en català.
  const text = "\uFEFF" + files.map((f) => f.map(cel).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportaComandes() {
  const t = ara();
  const files: (string | number | null)[][] = [
    ["Comanda", "Client", "Població", "Ruta", "Entrada", "Sortida prevista", "Sortida real", "Estat", "Va tard des de", "Qui la prepara", "Qui la factura", "Factura", "Producte", "Format", "Quantitat", "Preu", "Import línia", "Import comanda"],
  ];
  for (const c of mem.comandes) {
    const cl = client(c.client);
    const r = retard(c, t);
    for (const l of c.linies) {
      const p = producte(l.p);
      files.push([
        c.id, cl.nom, cl.lloc, ruta(c.ruta).nom, dataHoraIso(c.entrada), dataHoraIso(c.sortida),
        c.enviadaEl ? dataHoraIso(c.enviadaEl) : null, NOM_ESTAT[c.estat], r ? dataHoraIso(r.des) : null,
        persona(c.prepara)?.nom ?? null, persona(c.factura)?.nom ?? null, c.numFactura,
        p.nom, p.format, l.q, p.preu, Math.round(l.q * p.preu * 100) / 100, importComanda(c),
      ]);
    }
  }
  baixa(`brunzit-comandes-${diaAvui}.csv`, files);
  posa({ avis: { text: `Exportades ${mem.comandes.length} comandes en un fitxer CSV.`, n: Date.now() } });
}

export function exportaHistorial() {
  const files: (string | number | null)[][] = [["Quan", "Qui", "Comanda", "Client", "Què", "Camp", "Abans", "Després"]];
  for (const r of mem.registre) {
    const c = mem.comandes.find((x) => x.id === r.comanda)!;
    const que = r.tipus === "entrada" ? "Entrada" : r.tipus === "desfer" ? "Desfet" : r.desfet ? "Canvi (desfet)" : "Canvi";
    for (const k of r.canvis.filter((k) => CAMPS_VISIBLES.includes(k.camp)))
      files.push([dataHoraIso(r.quan), persona(r.qui)?.nom ?? r.qui, r.comanda, client(c.client).nom, que, NOM_CAMP[k.camp], k.abans === null && r.tipus === "entrada" ? null : valor(k.camp, k.abans), valor(k.camp, k.despres)]);
  }
  baixa(`brunzit-historial-${diaAvui}.csv`, files);
  posa({ avis: { text: `Exportat l’historial: ${mem.registre.length} canvis.`, n: Date.now() } });
}
