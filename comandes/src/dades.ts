// Dades inventades de Cafès Brunzit. Les dates es calculen respecte d'avui.

export type Rol = "magatzem" | "oficina" | "direccio";
export type Estat = "rebuda" | "preparada" | "enviada" | "facturada";

export interface Persona {
  id: string;
  nom: string;
  curt: string;
  /** «en Quim», «l'Aina»: el nom amb article, per a les frases. */
  amb: string;
  rol: Rol;
  carrec: string;
}

export interface Linia {
  p: string;
  q: number;
}

export interface Comanda {
  id: number;
  client: string;
  linies: Linia[];
  entrada: number;
  sortida: number;
  ruta: string;
  estat: Estat;
  prepara: string | null;
  factura: string | null;
  numFactura: string | null;
  preparadaEl: number | null;
  enviadaEl: number | null;
  facturadaEl: number | null;
  nota?: string;
}

export type Camp =
  | "estat"
  | "prepara"
  | "factura"
  | "numFactura"
  | "preparadaEl"
  | "enviadaEl"
  | "facturadaEl";

export interface Canvi {
  camp: Camp;
  abans: string | number | null;
  despres: string | number | null;
}

export interface Registre {
  id: number;
  quan: number;
  qui: string;
  comanda: number;
  tipus: "entrada" | "canvi" | "desfer";
  canvis: Canvi[];
  /** En un «desfer», el registre que desfà. */
  desfa?: number;
  /** En un «canvi», si algú l'ha desfet. */
  desfet?: boolean;
}

export const ROLS: Record<Rol, { nom: string; troba: string; pot: string }> = {
  magatzem: {
    nom: "Magatzem",
    troba: "Les comandes d’avui, per ordre de sortida.",
    pot: "Marca les comandes com a preparades i sortides.",
  },
  oficina: {
    nom: "Oficina",
    troba: "Què falta per facturar i qui ho té.",
    pot: "Es queda comandes, les marca facturades i exporta.",
  },
  direccio: {
    nom: "Direcció",
    troba: "Què va tard, i des de quan.",
    pot: "Ho veu tot, canvia qui porta cada comanda i exporta.",
  },
};

export const PERSONES: Persona[] = [
  { id: "quim", nom: "Quim Bardolet", curt: "Quim", amb: "en Quim", rol: "magatzem", carrec: "Magatzem, torn de matí" },
  { id: "aina", nom: "Aina Puigferrer", curt: "Aina", amb: "l’Aina", rol: "magatzem", carrec: "Magatzem i torradora" },
  { id: "mireia", nom: "Mireia Capsada", curt: "Mireia", amb: "la Mireia", rol: "oficina", carrec: "Administració" },
  { id: "oriol", nom: "Oriol Rierol", curt: "Oriol", amb: "l’Oriol", rol: "oficina", carrec: "Comandes i facturació" },
  { id: "carme", nom: "Carme Vilardaga", curt: "Carme", amb: "la Carme", rol: "direccio", carrec: "Gerent" },
];

export const persona = (id: string | null) => PERSONES.find((p) => p.id === id) ?? null;

export interface Ruta {
  id: string;
  nom: string;
  h: number;
  m: number;
  com: string;
}

export const RUTES: Ruta[] = [
  { id: "osona", nom: "Ruta Osona", h: 7, m: 30, com: "Furgoneta" },
  { id: "valles", nom: "Ruta Vallès", h: 9, m: 30, com: "Furgoneta" },
  { id: "bcn", nom: "Ruta Barcelona", h: 11, m: 30, com: "Furgoneta" },
  { id: "miss", nom: "Missatgeria", h: 16, m: 0, com: "Recollida del missatger" },
];
export const ruta = (id: string) => RUTES.find((r) => r.id === id)!;

export interface Producte {
  id: string;
  nom: string;
  format: string;
  preu: number;
}

export const PRODUCTES: Producte[] = [
  { id: "casa", nom: "Barreja de la casa", format: "1 kg", preu: 16.9 },
  { id: "brasil", nom: "Brasil Cerrado", format: "1 kg", preu: 15.4 },
  { id: "colombia", nom: "Colòmbia Huila", format: "1 kg", preu: 19.8 },
  { id: "etiopia", nom: "Etiòpia Guji", format: "1 kg", preu: 24.5 },
  { id: "guatemala", nom: "Guatemala Huehuetenango", format: "250 g", preu: 6.9 },
  { id: "descaf", nom: "Descafeïnat Mèxic", format: "1 kg", preu: 18.6 },
  { id: "capsules", nom: "Càpsules compostables", format: "caixa de 50", preu: 13.5 },
  { id: "filtres", nom: "Filtres de paper V60", format: "100 u.", preu: 5.2 },
  { id: "te", nom: "Te negre Assam", format: "500 g", preu: 11.8 },
  { id: "cacau", nom: "Cacau a la tassa", format: "1 kg", preu: 9.4 },
];
export const producte = (id: string) => PRODUCTES.find((p) => p.id === id)!;

export interface Client {
  id: string;
  nom: string;
  lloc: string;
}

export const CLIENTS: Client[] = [
  { id: "trinxant", nom: "Bar El Trinxant", lloc: "Vic" },
  { id: "tupina", nom: "Restaurant La Tupina Vella", lloc: "Manlleu" },
  { id: "mirambell", nom: "Granja Mirambell", lloc: "Vic" },
  { id: "collet", nom: "Hostal del Collet", lloc: "Rupit" },
  { id: "forquilla", nom: "Cafeteria Esmorzar de Forquilla", lloc: "Granollers" },
  { id: "bobila", nom: "Coworking La Bòbila Nova", lloc: "Terrassa" },
  { id: "marcet", nom: "Forn Cal Marcet", lloc: "Sabadell" },
  { id: "tresolles", nom: "Restaurant Tres Olles", lloc: "Sant Cugat" },
  { id: "tinter", nom: "Cafè Tinter", lloc: "Barcelona, Gràcia" },
  { id: "ploma", nom: "Llibreria La Ploma Torta", lloc: "Barcelona, Sant Antoni" },
  { id: "xiulet", nom: "Bar Xiulet", lloc: "Barcelona, Poblenou" },
  { id: "cullerot", nom: "Restaurant Nou Cullerot", lloc: "Barcelona, Eixample" },
  { id: "pebre", nom: "Colmado Pebre Roig", lloc: "Barcelona, Sants" },
  { id: "farina", nom: "Obrador Farina i Punt", lloc: "Barcelona, Sant Andreu" },
  { id: "rebost", nom: "El Rebost de la Vall", lloc: "Sort" },
  { id: "escata", nom: "Cafè L’Escata", lloc: "Cadaqués" },
  { id: "fina", nom: "Queviures Ca la Fina", lloc: "Tremp" },
  { id: "refugi", nom: "Refugi de la Coma Alta", lloc: "Espot" },
  { id: "llamborda", nom: "Estudi Llamborda", lloc: "Girona" },
  { id: "glorieta", nom: "Cafeteria La Glorieta", lloc: "Reus" },
];
export const client = (id: string) => CLIENTS.find((c) => c.id === id)!;

export const importComanda = (c: Comanda) =>
  Math.round(c.linies.reduce((s, l) => s + l.q * producte(l.p).preu, 0) * 100) / 100;

// ───────────────────────── Sembra ─────────────────────────

interface Opcions {
  prep?: string;
  fact?: string;
  nota?: string;
  /** Minuts de retard amb què va sortir. */
  retard?: number;
  entradaAvui?: [number, number];
  facturadaAvui?: [number, number];
}
type Espec = [dia: number, ruta: string, client: string, linies: string, estat: Estat, opcions?: Opcions];

const SETMANA: Espec[] = [
  [-6, "osona", "trinxant", "casa*6 descaf*1", "facturada"],
  [-6, "valles", "forquilla", "casa*8 capsules*4", "facturada"],
  [-6, "bcn", "tinter", "etiopia*3 colombia*4 filtres*2", "facturada"],
  [-6, "bcn", "cullerot", "casa*10 descaf*2", "facturada"],
  [-6, "miss", "rebost", "guatemala*12 te*4", "facturada"],

  [-5, "osona", "tupina", "brasil*6 cacau*2", "facturada"],
  [-5, "valles", "bobila", "casa*4 capsules*6", "facturada"],
  [-5, "bcn", "xiulet", "colombia*5", "facturada", { retard: 35 }],
  [-5, "bcn", "ploma", "etiopia*2 guatemala*8 filtres*3", "facturada"],
  [-5, "miss", "escata", "casa*5 descaf*1", "facturada"],

  [-4, "osona", "mirambell", "casa*4 te*2", "facturada"],
  [-4, "valles", "tresolles", "colombia*6 descaf*2", "enviada", { fact: "oriol" }],
  [-4, "bcn", "pebre", "guatemala*20 capsules*5", "facturada"],
  [-4, "bcn", "farina", "brasil*8", "facturada"],
  [-4, "miss", "llamborda", "capsules*10 casa*2", "facturada"],

  [-3, "osona", "collet", "casa*6 cacau*3", "facturada"],
  [-3, "osona", "trinxant", "casa*5", "facturada"],
  [-3, "valles", "forquilla", "casa*8 brasil*2", "facturada"],
  [-3, "bcn", "tinter", "etiopia*3 colombia*3", "facturada"],
  [-3, "bcn", "cullerot", "casa*10", "enviada"],
  [-3, "miss", "fina", "guatemala*10 te*3", "enviada", { fact: "mireia" }],

  [-2, "osona", "tupina", "brasil*6", "facturada"],
  [-2, "valles", "bobila", "capsules*8", "facturada"],
  [-2, "valles", "marcet", "casa*3 cacau*2", "enviada", { fact: "oriol" }],
  [-2, "bcn", "xiulet", "colombia*5 filtres*1", "enviada", { fact: "mireia" }],
  [-2, "bcn", "ploma", "etiopia*2", "enviada"],
  [-2, "miss", "refugi", "casa*6 descaf*2 cacau*4", "enviada", { fact: "mireia" }],

  [-1, "osona", "mirambell", "casa*4", "facturada"],
  [-1, "osona", "collet", "casa*6", "facturada"],
  [-1, "valles", "tresolles", "colombia*6", "enviada", { fact: "oriol" }],
  [-1, "bcn", "pebre", "guatemala*16 capsules*4", "enviada", { fact: "mireia" }],
  [-1, "bcn", "farina", "brasil*8 casa*4", "enviada", { retard: 70 }],
  [-1, "bcn", "tinter", "etiopia*4", "enviada", { fact: "oriol" }],
  [-1, "miss", "glorieta", "casa*6 te*2", "enviada"],
  [-1, "miss", "escata", "casa*5", "preparada", {
    prep: "aina",
    nota: "El missatger va passar abans d’hora. Ha de sortir avui.",
  }],

  [0, "osona", "trinxant", "casa*6 descaf*1", "facturada", { facturadaAvui: [9, 55] }],
  [0, "osona", "tupina", "brasil*6 cacau*2", "enviada", { fact: "mireia" }],
  [0, "osona", "collet", "casa*4", "enviada"],
  [0, "valles", "forquilla", "casa*8 capsules*4", "enviada", { fact: "oriol" }],
  [0, "valles", "bobila", "casa*4 capsules*6", "enviada"],
  [0, "valles", "marcet", "casa*3", "enviada"],
  [0, "valles", "tresolles", "colombia*6 descaf*2", "rebuda", {
    prep: "quim",
    nota: "Faltava descafeïnat. Se n’ha torrat a les 10 h.",
  }],
  [0, "bcn", "tinter", "etiopia*3 colombia*4 filtres*2", "preparada", { prep: "aina" }],
  [0, "bcn", "cullerot", "casa*10 descaf*2", "preparada", { prep: "quim" }],
  [0, "bcn", "xiulet", "colombia*5", "rebuda", { prep: "quim" }],
  [0, "bcn", "ploma", "etiopia*2 guatemala*8", "rebuda", { prep: "quim" }],
  [0, "bcn", "pebre", "guatemala*20 capsules*5", "rebuda", { prep: "aina", nota: "Entrada pel darrere, carrer de baix." }],
  [0, "bcn", "farina", "brasil*8", "rebuda"],
  [0, "miss", "rebost", "guatemala*12 te*4", "rebuda", { prep: "aina" }],
  [0, "miss", "llamborda", "capsules*10 casa*2", "rebuda"],
  [0, "miss", "fina", "guatemala*10", "rebuda"],
  [0, "miss", "refugi", "casa*6 cacau*4", "rebuda", { entradaAvui: [9, 10], nota: "Paquet de menys de 15 kg: pugen a peu." }],

  [1, "osona", "mirambell", "casa*4 te*2", "rebuda"],
  [1, "valles", "forquilla", "casa*8", "rebuda"],
  [1, "bcn", "cullerot", "casa*10", "rebuda"],
  [1, "bcn", "tinter", "etiopia*3", "rebuda"],
  [1, "miss", "glorieta", "casa*6", "rebuda"],
];

/** Hora del dia en què sempre comença la mostra. */
export const HORA_INICI: [number, number] = [10, 40];

function atzar(llavor: number) {
  let s = llavor;
  return (min: number, max: number) => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return min + Math.floor((s / 4294967296) * (max - min + 1));
  };
}

export function sembra(avui: Date) {
  const rnd = atzar(20260);
  const a = (dia: number, h: number, m: number) =>
    new Date(avui.getFullYear(), avui.getMonth(), avui.getDate() + dia, h, m).getTime();
  const MIN = 60_000;
  const any2 = String(avui.getFullYear()).slice(2);

  const esborranys = SETMANA.map(([dia, rutaId, clientId, liniesTxt, estat, o = {}]) => {
    const r = ruta(rutaId);
    const sortida = a(dia, r.h, r.m);
    const entrada = o.entradaAvui
      ? a(dia, o.entradaAvui[0], o.entradaAvui[1])
      : dia > 0
        ? a(dia - 1, rnd(8, 9), rnd(0, 11) * 5) // les de demà han entrat aquest matí, abans de l'hora de la mostra
        : a(dia - 1, rnd(10, 16), rnd(0, 11) * 5);
    const linies = liniesTxt.split(" ").map((t) => {
      const [p, q] = t.split("*");
      return { p, q: Number(q) };
    });
    const mati = r.h < 12;
    const prep = o.prep ?? (estat === "rebuda" ? null : mati ? (rnd(0, 3) ? "quim" : "aina") : rnd(0, 3) ? "aina" : "quim");
    const preparadaEl = estat === "rebuda" ? null : sortida - rnd(25, 80) * MIN;
    const enviadaEl =
      estat === "enviada" || estat === "facturada" ? sortida + (o.retard ?? -rnd(1, 8)) * MIN : null;
    let facturadaEl: number | null = null;
    let fact = o.fact ?? null;
    if (estat === "facturada" && enviadaEl) {
      facturadaEl = o.facturadaAvui
        ? a(dia, o.facturadaAvui[0], o.facturadaAvui[1])
        : mati
          ? a(dia, 12, 0) + rnd(0, 240) * MIN
          : a(dia + 1, 9, 0) + rnd(0, 170) * MIN;
      fact = fact ?? (rnd(0, 2) ? "mireia" : "oriol");
    }
    return { clientId, rutaId, linies, estat, entrada, sortida, prep, fact, preparadaEl, enviadaEl, facturadaEl, nota: o.nota, entraQui: rnd(0, 3) ? "oriol" : "mireia" };
  });

  esborranys.sort((x, y) => x.entrada - y.entrada);

  const comandes: Comanda[] = [];
  const registre: Omit<Registre, "id">[] = [];
  const facturades = esborranys.filter((e) => e.facturadaEl).sort((x, y) => x.facturadaEl! - y.facturadaEl!);
  let numFactura = 712;
  const numDe = new Map(facturades.map((e) => [e, `F${any2}-${String(numFactura++).padStart(4, "0")}`]));

  esborranys.forEach((e, i) => {
    const id = 1247 + i;
    comandes.push({
      id,
      client: e.clientId,
      linies: e.linies,
      entrada: e.entrada,
      sortida: e.sortida,
      ruta: e.rutaId,
      estat: e.estat,
      prepara: e.prep,
      factura: e.fact,
      numFactura: numDe.get(e) ?? null,
      preparadaEl: e.preparadaEl,
      enviadaEl: e.enviadaEl,
      facturadaEl: e.facturadaEl,
      nota: e.nota,
    });
    registre.push({ quan: e.entrada, qui: e.entraQui, comanda: id, tipus: "entrada", canvis: [{ camp: "estat", abans: null, despres: "rebuda" }] });
    if (e.preparadaEl)
      registre.push({ quan: e.preparadaEl, qui: e.prep!, comanda: id, tipus: "canvi", canvis: [{ camp: "estat", abans: "rebuda", despres: "preparada" }] });
    if (e.enviadaEl)
      registre.push({ quan: e.enviadaEl, qui: e.prep!, comanda: id, tipus: "canvi", canvis: [{ camp: "estat", abans: "preparada", despres: "enviada" }] });
    if (e.facturadaEl)
      registre.push({
        quan: e.facturadaEl,
        qui: e.fact!,
        comanda: id,
        tipus: "canvi",
        canvis: [
          { camp: "estat", abans: "enviada", despres: "facturada" },
          { camp: "numFactura", abans: null, despres: numDe.get(e)! },
        ],
      });
  });

  registre.sort((x, y) => x.quan - y.quan);
  return {
    comandes,
    registre: registre.map((r, i) => ({ ...r, id: i + 1 })) as Registre[],
    seguentFactura: numFactura,
  };
}
