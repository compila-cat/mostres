// Tot el contingut del web. Les activitats i les tarifes són el que el centre pot canviar;
// la resta (horari, nivells, textos) és fixa i no es pot trencar des del mode d'edició.

export type NivellId = "verd" | "blau" | "groc" | "vermell" | "negre";
export type NivellAct = NivellId | "tots";
export type Unitat = "sessio" | "mes" | "curs" | "trimestre";

export interface Activitat {
  id: string;
  nom: string;
  nota: string;
  dies: number[]; // 0 = dilluns … 6 = diumenge
  inici: number; // minuts des de mitjanit
  fi: number;
  nivell: NivellAct;
  places: number;
  lliures: number;
  preu: number;
  unitat: Unitat;
}

export interface Tarifa {
  id: string;
  nom: string;
  nota: string;
  preu: number;
}

export interface Contingut {
  activitats: Activitat[];
  anyTarifes: number;
  tarifes: Tarifa[];
}

export const CORREU = "hola@xorrera.example";

export const NIVELLS: { id: NivellId; nom: string; graus: string; per: string }[] = [
  { id: "verd", nom: "Verd", graus: "IV a V", per: "primer dia" },
  { id: "blau", nom: "Blau", graus: "V+ a 6a", per: "ja assegures" },
  { id: "groc", nom: "Groc", graus: "6a+ a 6b+", per: "vens cada setmana" },
  { id: "vermell", nom: "Vermell", graus: "6c a 7a+", per: "entrenes" },
  { id: "negre", nom: "Negre", graus: "7b endavant", per: "projectes" },
];

export const DIES = ["dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte", "diumenge"];

// Horari d'obertura per dia (minuts). null = tancat.
export const HORARI: ({ obre: number; tanca: number } | null)[] = [
  null,
  { obre: 600, tanca: 1350 },
  { obre: 600, tanca: 1350 },
  { obre: 600, tanca: 1350 },
  { obre: 600, tanca: 1350 },
  { obre: 540, tanca: 1260 },
  { obre: 540, tanca: 900 },
];

export const FESTIUS = [
  { mes: 12, dia: 25, nom: "Nadal" },
  { mes: 12, dia: 26, nom: "Sant Esteve" },
  { mes: 1, dia: 1, nom: "Cap d’Any" },
  { mes: 1, dia: 6, nom: "Reis" },
];

export const UNITATS: Record<Unitat, string> = {
  sessio: "la sessió",
  mes: "al mes",
  curs: "el curs",
  trimestre: "el trimestre",
};

export const PER_DEFECTE: Contingut = {
  activitats: [
    {
      id: "bateig",
      nom: "Bateig d’escalada",
      nota: "Dues hores amb monitor. El material hi entra.",
      dies: [5, 6],
      inici: 660,
      fi: 780,
      nivell: "verd",
      places: 8,
      lliures: 3,
      preu: 24,
      unitat: "sessio",
    },
    {
      id: "iniciacio",
      nom: "Curs d’iniciació",
      nota: "Vuit sessions. Acabes assegurant i escalant de segon.",
      dies: [1, 3],
      inici: 1140,
      fi: 1230,
      nivell: "verd",
      places: 10,
      lliures: 2,
      preu: 95,
      unitat: "curs",
    },
    {
      id: "infantil",
      nom: "Escola infantil, de 6 a 9 anys",
      nota: "Jocs a la paret i primers nusos.",
      dies: [2],
      inici: 1050,
      fi: 1110,
      nivell: "verd",
      places: 12,
      lliures: 0,
      preu: 38,
      unitat: "mes",
    },
    {
      id: "jove",
      nom: "Escola jove, de 10 a 15 anys",
      nota: "Tècnica, corda i alguna sortida a roca.",
      dies: [1, 3],
      inici: 1050,
      fi: 1140,
      nivell: "blau",
      places: 12,
      lliures: 4,
      preu: 52,
      unitat: "mes",
    },
    {
      id: "primer",
      nom: "Primer de corda",
      nota: "Tres dimecres per aprendre a xapar i a caure.",
      dies: [2],
      inici: 1170,
      fi: 1260,
      nivell: "blau",
      places: 8,
      lliures: 5,
      preu: 60,
      unitat: "curs",
    },
    {
      id: "matins",
      nom: "Grup de matins",
      nota: "Escalada tranquil·la amb monitor, sense presses.",
      dies: [2, 4],
      inici: 600,
      fi: 690,
      nivell: "tots",
      places: 10,
      lliures: 7,
      preu: 40,
      unitat: "mes",
    },
    {
      id: "entrenament",
      nom: "Entrenament dirigit",
      nota: "Força, resistència i un pla per a cada mes.",
      dies: [1, 4],
      inici: 1200,
      fi: 1290,
      nivell: "groc",
      places: 14,
      lliures: 6,
      preu: 45,
      unitat: "mes",
    },
    {
      id: "projecte",
      nom: "Projecte 7a",
      nota: "Grup petit per encadenar el primer setè.",
      dies: [5],
      inici: 570,
      fi: 690,
      nivell: "vermell",
      places: 6,
      lliures: 1,
      preu: 30,
      unitat: "sessio",
    },
  ],
  anyTarifes: 2026,
  tarifes: [
    { id: "dia", nom: "Entrada de dia", nota: "Entres i surts tant com vulguis.", preu: 11 },
    { id: "reduida", nom: "Entrada reduïda", nota: "Abans de les 15.00, i menors de 16 anys.", preu: 8.5 },
    { id: "deu", nom: "Abonament de 10 entrades", nota: "No caduca i el pots compartir.", preu: 95 },
    { id: "mensual", nom: "Quota mensual", nota: "Sense permanència.", preu: 49 },
    { id: "anual", nom: "Quota anual", nota: "Dotze mesos al preu de deu.", preu: 490 },
    { id: "peus", nom: "Lloguer de peus de gat", nota: "", preu: 3 },
    { id: "arnes", nom: "Lloguer d’arnès i assegurador", nota: "", preu: 3 },
  ],
};

// ---- Format ----

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function hora(min: number): string {
  return `${Math.floor(min / 60)}.${String(min % 60).padStart(2, "0")}`;
}

export function horaCamp(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export function preu(n: number): string {
  const t = Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",");
  return `${t}\u00a0€`;
}

export function majuscula(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function textDies(dies: number[]): string {
  const d = [...new Set(dies)].sort((a, b) => a - b);
  if (d.length === 0) return "";
  const seguits = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  if (d.length >= 3 && seguits) return `de ${DIES[d[0]]} a ${DIES[d[d.length - 1]]}`;
  const noms = d.map((x) => DIES[x]);
  if (noms.length === 1) return noms[0];
  return `${noms.slice(0, -1).join(", ")} i ${noms[noms.length - 1]}`;
}

export function textQuan(a: Activitat): string {
  return `${majuscula(textDies(a.dies))}, ${hora(a.inici)} – ${hora(a.fi)}`;
}

export function textNivell(n: NivellAct): string {
  if (n === "tots") return "Tots els nivells";
  const niv = NIVELLS.find((x) => x.id === n)!;
  return `${niv.nom} · ${niv.graus}`;
}
