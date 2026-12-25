import { DIES, FESTIUS, HORARI, hora } from "./dades";

export interface Estat {
  obert: boolean;
  paraula: string; // «obert» o «tancat»
  detall: string;
  avui: number; // 0 = dilluns
}

interface Moment {
  any: number;
  mes: number;
  dia: number;
  min: number;
}

// L'hora que compta és la del centre, sigui on sigui qui mira el web.
function aManlleu(d: Date): Moment {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(d);
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { any: n("year"), mes: n("month"), dia: n("day"), min: n("hour") * 60 + n("minute") };
}

function diaMes(m: Moment, mes: number): { dow: number; mes: number; dia: number } {
  const d = new Date(Date.UTC(m.any, m.mes - 1, m.dia + mes));
  return { dow: (d.getUTCDay() + 6) % 7, mes: d.getUTCMonth() + 1, dia: d.getUTCDate() };
}

function festiu(mes: number, dia: number) {
  return FESTIUS.find((f) => f.mes === mes && f.dia === dia);
}

function franja(m: Moment, mes: number) {
  const d = diaMes(m, mes);
  return festiu(d.mes, d.dia) ? null : HORARI[d.dow];
}

function aLes(min: number): string {
  return `${Math.floor(min / 60) === 1 ? "a la" : "a les"} ${hora(min)}`;
}

export function estatAra(ara: Date): Estat {
  const m = aManlleu(ara);
  const avui = diaMes(m, 0);
  const f = franja(m, 0);

  if (f && m.min >= f.obre && m.min < f.tanca) {
    const queda = f.tanca - m.min;
    return {
      obert: true,
      paraula: "obert",
      avui: avui.dow,
      detall:
        queda <= 45
          ? `Tanquem d’aquí a ${queda} minut${queda === 1 ? "" : "s"}, ${aLes(f.tanca)}.`
          : `Fins ${aLes(f.tanca)}.`,
    };
  }

  let quan = "";
  if (f && m.min < f.obre) {
    quan = `Obrim avui ${aLes(f.obre)}.`;
  } else {
    for (let i = 1; i <= 14; i++) {
      const fi = franja(m, i);
      if (!fi) continue;
      const nom = DIES[diaMes(m, i).dow];
      quan = `Obrim ${i === 1 ? `demà, ${nom},` : nom} ${aLes(fi.obre)}.`;
      break;
    }
  }

  const fest = festiu(avui.mes, avui.dia);
  let perque = "";
  if (fest) perque = `Avui és ${fest.nom} i no obrim. `;
  else if (!HORARI[avui.dow]) perque = `Els ${DIES[avui.dow]} canviem vies. `;

  return { obert: false, paraula: "tancat", avui: avui.dow, detall: perque + quan };
}
