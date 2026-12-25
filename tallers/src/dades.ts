// Dades inventades. Les dates es calculen a partir d'avui perquè la mostra no caduqui.

export type Taller = {
  id: string;
  num: string;
  ofici: string;
  titol: string;
  artesa: string;
  ofici_artesa: string;
  poble: string;
  adreca: string;
  /** 0 = diumenge … 6 = dissabte */
  diaSetmana: number;
  inici: string;
  final: string;
  durada: string;
  preu: number;
  capacitat: number;
  /** cada quantes setmanes es fa */
  cadencia: 1 | 2;
  /** places lliures de sortida, segons l'ordinal de la sessió */
  patro: number[];
  resum: string;
  temportes: string;
  porta: string;
};

export const TALLERS: Taller[] = [
  {
    id: "bol-al-torn",
    num: "01",
    ofici: "Ceràmica",
    titol: "Un bol al torn",
    artesa: "Ona Baldrich",
    ofici_artesa: "ceramista",
    poble: "la Bisbal d’Empordà",
    adreca: "Carrer del Forn Vell, 6",
    diaSetmana: 6,
    inici: "10:00",
    final: "13:00",
    durada: "3 hores",
    preu: 48,
    capacitat: 6,
    cadencia: 1,
    patro: [2, 0, 5, 6, 4],
    resum:
      "Centres el fang, l’obres i l’aixeques fins que fa de bol. L’Ona et posa les mans a lloc les dues primeres vegades; la tercera ja et surt sol.",
    temportes: "El teu bol, esmaltat i cuit. El pots recollir al cap de tres setmanes.",
    porta: "Roba que es pugui embrutar i les ungles curtes.",
  },
  {
    id: "cullera-tallada",
    num: "02",
    ofici: "Fusta",
    titol: "Una cullera tallada a ganivet",
    artesa: "Quim Ferrús",
    ofici_artesa: "fuster",
    poble: "Olot",
    adreca: "Carrer de la Serradora, 21",
    diaSetmana: 0,
    inici: "10:00",
    final: "14:00",
    durada: "4 hores",
    preu: 55,
    capacitat: 8,
    cadencia: 1,
    patro: [8, 3, 0, 6, 1],
    resum:
      "Surts d’un tros de bedoll verd i, amb una destral, un ganivet i una gúbia corba, en treus una cullera. Aprens els quatre talls segurs i quan cal parar.",
    temportes: "La cullera, acabada amb oli, i el tros de fusta per fer-ne una altra a casa.",
    porta: "Res. Les eines i les tiretes les hi posem nosaltres.",
  },
  {
    id: "llibreta-cosida",
    num: "03",
    ofici: "Enquadernació",
    titol: "Una llibreta cosida a mà",
    artesa: "Bruna Solanell",
    ofici_artesa: "enquadernadora",
    poble: "Girona",
    adreca: "Pujada del Paper, 3",
    diaSetmana: 4,
    inici: "18:30",
    final: "21:00",
    durada: "2 hores i mitja",
    preu: 38,
    capacitat: 8,
    cadencia: 1,
    patro: [5, 8, 1, 0, 7],
    resum:
      "Plegues els quaderns, els forades i els cuses amb el llom a la vista, sense cola. És la manera més antiga de fer un llibre que s’obre pla.",
    temportes: "Una llibreta de 96 pàgines amb tapes de cartó folrat.",
    porta: "Si vols, un paper que t’agradi per a les tapes.",
  },
  {
    id: "cistell-de-vimet",
    num: "04",
    ofici: "Cistelleria",
    titol: "Un cistell de vímet",
    artesa: "Fermí Castellarnau",
    ofici_artesa: "cisteller",
    poble: "Banyoles",
    adreca: "Camí dels Joncs, 14",
    diaSetmana: 6,
    inici: "09:30",
    final: "14:30",
    durada: "5 hores, amb esmorzar",
    preu: 62,
    capacitat: 6,
    cadencia: 2,
    patro: [0, 3, 6, 1, 4],
    resum:
      "Comences pel cul, puges les parets i acabes amb la vora i la nansa. El vímet ja està en remull des del dia abans; tu només hi has de posar paciència.",
    temportes: "Un cistell rodó d’un pam i mig, per anar a plaça.",
    porta: "Calçat tancat. Es treballa dret i el vímet esquitxa.",
  },
  {
    id: "anell-de-plata",
    num: "05",
    ofici: "Joieria",
    titol: "Un anell de plata martellejat",
    artesa: "Laia Riudor",
    ofici_artesa: "joiera",
    poble: "Vic",
    adreca: "Carrer de l’Argent, 8",
    diaSetmana: 5,
    inici: "17:30",
    final: "20:30",
    durada: "3 hores",
    preu: 75,
    capacitat: 5,
    cadencia: 1,
    patro: [1, 4, 0, 5, 3],
    resum:
      "Talles la tira de plata, la tanques amb soldadura, la fas rodona a la llastra i li dones la textura a cops de martell. Tot ho fas tu, soldadura inclosa.",
    temportes: "Un anell de plata de llei, a la teva mida.",
    porta: "Els cabells recollits, si els portes llargs.",
  },
  {
    id: "tapis-al-teler",
    num: "06",
    ofici: "Teixit",
    titol: "Un tapís al teler de marc",
    artesa: "Arnau Pedrals",
    ofici_artesa: "teixidor",
    poble: "Torelló",
    adreca: "Carrer del Teler, 30",
    diaSetmana: 0,
    inici: "16:00",
    final: "19:00",
    durada: "3 hores",
    preu: 45,
    capacitat: 8,
    cadencia: 2,
    patro: [6, 2, 8, 0, 5],
    resum:
      "Ordeixes el teler, tries tres llanes i teixeixes franges, puntes i nusos. En tres hores en surt un tapís petit, i saps com fer-ne un de gran.",
    temportes: "El tapís i el teler de marc, que és teu.",
    porta: "Res. La llana és de ramats del Lluçanès i n’hi ha de sobres.",
  },
];

export function taller(id: string): Taller | undefined {
  return TALLERS.find((t) => t.id === id);
}

/* ---------- Dates ---------- */

const DIA_MS = 86_400_000;

/** Número de dia (dies des de 1970) de la data local d'avui. */
export function avui(): number {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA_MS);
}

export type Sessio = { tallerId: string; dia: number; capacitat: number; lliuresBase: number };

function sessioDe(t: Taller, dia: number): Sessio | undefined {
  if ((((dia + 4) % 7) + 7) % 7 !== t.diaSetmana) return undefined;
  const setmana = Math.floor(dia / 7);
  if (setmana % t.cadencia !== 0) return undefined;
  const ordinal = Math.floor(setmana / t.cadencia);
  const lliuresBase = Math.min(t.capacitat, t.patro[ordinal % t.patro.length]);
  return { tallerId: t.id, dia, capacitat: t.capacitat, lliuresBase };
}

/** Les properes sessions, de demà en endavant. */
export function sessions(t: Taller, quantes = 5): Sessio[] {
  const llista: Sessio[] = [];
  for (let dia = avui() + 1; llista.length < quantes; dia++) {
    const s = sessioDe(t, dia);
    if (s) llista.push(s);
  }
  return llista;
}

/** Una sessió concreta, també si ja ha passat (per a les reserves desades). */
export function sessio(t: Taller, dia: number): Sessio | undefined {
  return sessioDe(t, dia);
}

const DIES = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];
const DIES_CURT = ["dg.", "dl.", "dt.", "dc.", "dj.", "dv.", "ds."];
const MESOS = [
  "de gener", "de febrer", "de març", "d’abril", "de maig", "de juny",
  "de juliol", "d’agost", "de setembre", "d’octubre", "de novembre", "de desembre",
];
const MESOS_CURT = ["gen.", "febr.", "març", "abr.", "maig", "juny", "jul.", "ag.", "set.", "oct.", "nov.", "des."];

const data = (dia: number) => new Date(dia * DIA_MS);

export const nomDia = (dia: number) => DIES[data(dia).getUTCDay()];
/** «dissabte 2 de gener» */
export const dataLlarga = (dia: number) =>
  `${nomDia(dia)} ${data(dia).getUTCDate()} ${MESOS[data(dia).getUTCMonth()]}`;
/** «dissabte 2 de gener de 2027» */
export const dataCompleta = (dia: number) => `${dataLlarga(dia)} de ${data(dia).getUTCFullYear()}`;
/** «ds. 2 gen.» */
export const dataCurta = (dia: number) =>
  `${DIES_CURT[data(dia).getUTCDay()]} ${data(dia).getUTCDate()} ${MESOS_CURT[data(dia).getUTCMonth()]}`;
export const dataISO = (dia: number) => data(dia).toISOString().slice(0, 10);

export const euros = (n: number) => `${n} €`;
export const eurosExactes = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;
export const places = (n: number) => (n === 1 ? "1 plaça" : `${n} places`);
export const queden = (n: number) =>
  n === 0 ? "Ple" : n === 1 ? "Queda 1 plaça" : `Queden ${n} places`;
