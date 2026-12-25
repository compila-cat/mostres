const DIA = 86_400_000;

const mitjanit = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

const fEur = new Intl.NumberFormat("ca-ES", { style: "currency", currency: "EUR" });
const fDiaSetmana = new Intl.DateTimeFormat("ca-ES", { weekday: "long", day: "numeric" });
const fDiaLlarg = new Intl.DateTimeFormat("ca-ES", { weekday: "long", day: "numeric", month: "long" });
const fDiaCurt = new Intl.DateTimeFormat("ca-ES", { weekday: "short" });

export const eur = (n: number) => fEur.format(n);

export const hora = (t: number) => {
  const d = new Date(t);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const diesDe = (t: number, ara: number) => Math.round((mitjanit(t) - mitjanit(ara)) / DIA);

/** «avui», «ahir», «demà» o «dimarts 22». */
export const dia = (t: number, ara: number) => {
  const n = diesDe(t, ara);
  if (n === 0) return "avui";
  if (n === -1) return "ahir";
  if (n === 1) return "demà";
  return fDiaSetmana.format(t);
};

export const diaLlarg = (t: number) => fDiaLlarg.format(t);
export const diaCurt = (t: number) => fDiaCurt.format(t).replace(".", "");

/** «avui a les 9:30», «ahir a la 1:05». */
export const quan = (t: number, ara: number) =>
  `${dia(t, ara)} ${new Date(t).getHours() === 1 ? "a la" : "a les"} ${hora(t)}`;

/** «50 min», «1 h 10 min», «2 dies i 3 h». */
export const durada = (ms: number) => {
  const min = Math.max(1, Math.round(Math.abs(ms) / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
  const d = Math.floor(h / 24);
  const dies = d === 1 ? "1 dia" : `${d} dies`;
  return h % 24 ? `${dies} i ${h % 24} h` : dies;
};

export const dataIso = (t: number) => {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const dataHoraIso = (t: number) => {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dataIso(t)} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const plural = (n: number, un: string, molts: string) => `${n} ${n === 1 ? un : molts}`;
