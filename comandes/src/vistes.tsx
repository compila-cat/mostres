import { useState } from "preact/hooks";
import { PERSONES, ROLS, RUTES, client, importComanda, persona, producte, type Comanda, type Estat, type Registre, type Rol } from "./dades";
import {
  CAMPS_VISIBLES,
  ESTATS,
  NOM_ESTAT,
  TERMINI_FACTURA,
  ara,
  desfes,
  entra,
  estat as llegeixEstat,
  exportaComandes,
  exportaHistorial,
  jo,
  nomCamp,
  potDesfer,
  potExportar,
  quiHoTe,
  restableix,
  retard,
  valor,
} from "./estat";
import { dia, diaCurt, diaLlarg, diesDe, durada, eur, hora, plural, quan } from "./format";
import { BotoAccio, BotoQuedar, Cap, Linies, NomClient, Num, Passos, QuiHoTe, Tard, fes } from "./peces";

type Mem = ReturnType<typeof llegeixEstat>;

const suma = (cs: Comanda[]) => cs.reduce((s, c) => s + importComanda(c), 0);
const classeFila = (m: Mem, c: Comanda, extra = "") =>
  `fila${extra ? " " + extra : ""}${m.moguda === c.id ? " moguda" : ""}${retard(c, ara()) ? " va-tard" : ""}`;

// ───────────────────────── Magatzem ─────────────────────────

export function Avui({ m }: { m: Mem }) {
  const t = ara();
  const pendents = m.comandes.filter((c) => (c.estat === "rebuda" || c.estat === "preparada") && diesDe(c.sortida, t) <= 0);
  const perOrdre = (a: Comanda, b: Comanda) => a.sortida - b.sortida || Number(a.estat === "preparada") - Number(b.estat === "preparada") || a.id - b.id;
  const tardanes = pendents.filter((c) => c.sortida < t).sort(perOrdre);
  const grups = RUTES.map((r) => ({ r, cs: pendents.filter((c) => c.ruta === r.id && c.sortida >= t).sort(perOrdre) })).filter((g) => g.cs.length);
  const sortides = m.comandes.filter((c) => c.enviadaEl && diesDe(c.enviadaEl, t) === 0).sort((a, b) => b.enviadaEl! - a.enviadaEl!);

  const fila = (c: Comanda) => (
    <li class={classeFila(m, c, "fila-mag")} data-flip={`c${c.id}`} key={c.id}>
      <div class="fila-qui">
        <Num c={c} vista="avui" />
        <NomClient c={c} />
      </div>
      <Linies c={c} />
      <div class="fila-estat">
        <Passos c={c} />
        {c.prepara && <span class="qui">{persona(c.prepara)!.curt}</span>}
        <Tard c={c} />
        {c.nota && <p class="nota">{c.nota}</p>}
      </div>
      <div class="fila-accio">
        <BotoAccio c={c} gran />
      </div>
    </li>
  );

  return (
    <>
      <Cap titol="Avui, per ordre de sortida">
        {diaLlarg(t)} · <b>{pendents.length} per sortir</b>, {sortides.length} ja han sortit
      </Cap>

      {tardanes.length > 0 && (
        <section class="grup grup-tard" aria-labelledby="g-tard">
          <h2 id="g-tard" data-flip="g-tard">
            <span class="grup-hora">Tard</span>
            <span class="grup-nom">Ja havien d’haver sortit</span>
            <span class="grup-mes">{plural(tardanes.length, "comanda", "comandes")}</span>
          </h2>
          <ul class="files">{tardanes.map(fila)}</ul>
        </section>
      )}

      {grups.map(({ r, cs }) => {
        const fetes = cs.filter((c) => c.estat === "preparada").length;
        return (
          <section class="grup" aria-labelledby={`g-${r.id}`} key={r.id}>
            <h2 id={`g-${r.id}`} data-flip={`g-${r.id}`}>
              <span class="grup-hora">{hora(cs[0].sortida)}</span>
              <span class="grup-nom">{r.nom}</span>
              <span class="grup-mes">
                d’aquí a {durada(cs[0].sortida - t)} · {fetes} de {cs.length} preparades
              </span>
            </h2>
            <ul class="files">{cs.map(fila)}</ul>
          </section>
        );
      })}

      {pendents.length === 0 && <p class="buit-gran">No queda res per sortir avui.</p>}

      <section class="grup grup-fet" aria-labelledby="g-fet">
        <h2 id="g-fet" data-flip="g-fet">
          <span class="grup-hora">Fet</span>
          <span class="grup-nom">Ja han sortit avui</span>
          <span class="grup-mes">{plural(sortides.length, "comanda", "comandes")}</span>
        </h2>
        <ul class="files compactes">
          {sortides.map((c) => (
            <li class={classeFila(m, c, "fila-curta")} data-flip={`c${c.id}`} key={c.id}>
              <Num c={c} vista="avui" />
              <NomClient c={c} />
              <span class="fila-dada">
                {hora(c.enviadaEl!)} · {RUTES.find((r) => r.id === c.ruta)!.nom}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// ───────────────────────── Oficina ─────────────────────────

export function Facturar({ m }: { m: Mem }) {
  const t = ara();
  const p = jo()!;
  const pendents = m.comandes.filter((c) => c.estat === "enviada").sort((a, b) => a.enviadaEl! - b.enviadaEl!);
  const altres = PERSONES.filter((x) => x.rol === "oficina" && x.id !== p.id);
  const grups = [
    { id: "meves", nom: "Les tens tu", cs: pendents.filter((c) => c.factura === p.id) },
    { id: "ningu", nom: "No les té ningú", cs: pendents.filter((c) => !c.factura) },
    ...altres.map((x) => ({ id: x.id, nom: `Les té ${x.amb}`, cs: pendents.filter((c) => c.factura === x.id) })),
  ];
  const fora = pendents.filter((c) => retard(c, t)).length;
  const fetes = m.comandes.filter((c) => c.facturadaEl && diesDe(c.facturadaEl, t) === 0).sort((a, b) => b.facturadaEl! - a.facturadaEl!);

  return (
    <>
      <Cap titol="Per facturar">
        <b>{plural(pendents.length, "comanda", "comandes")}</b> · {eur(suma(pendents))} sense IVA
        {fora > 0 && (
          <>
            {" "}
            · <span class="tard">{fora} fora de termini</span>
          </>
        )}
      </Cap>

      {grups.map((g) => (
        <section class="grup" aria-labelledby={`g-${g.id}`} key={g.id}>
          <h2 id={`g-${g.id}`} data-flip={`g-${g.id}`}>
            <span class="grup-nom">{g.nom}</span>
            <span class="grup-mes">
              {plural(g.cs.length, "comanda", "comandes")} · {eur(suma(g.cs))}
            </span>
          </h2>
          {g.cs.length === 0 && <p class="buit">Cap.</p>}
          <ul class="files">
            {g.cs.map((c) => (
              <li class={classeFila(m, c, "fila-of")} data-flip={`c${c.id}`} key={c.id}>
                <div class="fila-qui">
                  <Num c={c} vista="facturar" />
                  <NomClient c={c} />
                </div>
                <div class="fila-estat">
                  <span class="fila-dada">Va sortir {quan(c.enviadaEl!, t)}</span>
                  <Tard c={c} />
                </div>
                <span class="import">{eur(importComanda(c))}</span>
                <div class="fila-accio">
                  <BotoQuedar c={c} />
                  <BotoAccio c={c} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section class="grup grup-fet" aria-labelledby="g-fet">
        <h2 id="g-fet" data-flip="g-fet">
          <span class="grup-nom">Facturades avui</span>
          <span class="grup-mes">
            {plural(fetes.length, "comanda", "comandes")} · {eur(suma(fetes))}
          </span>
        </h2>
        <ul class="files compactes">
          {fetes.map((c) => (
            <li class={classeFila(m, c, "fila-curta")} data-flip={`c${c.id}`} key={c.id}>
              <Num c={c} vista="facturar" />
              <NomClient c={c} />
              <span class="fila-dada">
                {c.numFactura} · {persona(c.factura)?.curt} · {hora(c.facturadaEl!)}
              </span>
              <span class="import">{eur(importComanda(c))}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// ───────────────────────── Direcció ─────────────────────────

export function VaTard({ m }: { m: Mem }) {
  const t = ara();
  const tard = m.comandes
    .map((c) => ({ c, r: retard(c, t)! }))
    .filter((x) => x.r)
    .sort((a, b) => a.r.des - b.r.des);

  // Últims set dies: cada comanda que havia de sortir és un quadret.
  const dies = [-6, -5, -4, -3, -2, -1, 0].map((n) => {
    const cs = m.comandes.filter((c) => diesDe(c.sortida, t) === n && c.sortida <= t).sort((a, b) => a.sortida - b.sortida);
    return {
      n,
      t: cs[0]?.sortida ?? t + n * 86_400_000,
      cs: cs.map((c) => ({ c, com: !c.enviadaEl ? "no" : c.enviadaEl > c.sortida + 5 * 60_000 ? "tard" : "be" })),
    };
  });
  const totes = dies.flatMap((d) => d.cs);
  const be = totes.filter((x) => x.com === "be").length;
  const perEstat = ESTATS.map((e) => ({ e, n: m.comandes.filter((c) => c.estat === e).length }));

  return (
    <>
      <Cap titol="Què va tard, i des de quan">
        <b>{plural(tard.length, "comanda", "comandes")}</b> · {eur(suma(tard.map((x) => x.c)))} · la més antiga, des de fa {tard[0] ? durada(t - tard[0].r.des) : "—"}
      </Cap>

      {tard.length === 0 && <p class="buit-gran">Ara mateix no hi ha res que vagi tard.</p>}
      <ul class="files files-tard">
        {tard.map(({ c, r }) => (
          <li class={classeFila(m, c, "fila-dir")} data-flip={`c${c.id}`} key={c.id}>
            <div class="des-de">
              <span class="des-de-fa">fa {durada(t - r.des)}</span>
              <span class="des-de-quan">{/^[aeiouh]/.test(quan(r.des, t)) ? "des d’" : "des de "}{quan(r.des, t)}</span>
            </div>
            <div class="fila-qui">
              <Num c={c} vista="tard" />
              <NomClient c={c} />
            </div>
            <div class="fila-estat">
              <span class="que-passa">{r.que === "sortida" ? (c.estat === "preparada" ? "Preparada, però no ha sortit" : "No s’ha preparat ni ha sortit") : "Ha sortit i no s’ha facturat"}</span>
              {c.nota && <p class="nota">{c.nota}</p>}
            </div>
            <span class="import">{eur(importComanda(c))}</span>
            <label class="porta">
              <span>La porta</span>
              <QuiHoTe c={c} />
            </label>
          </li>
        ))}
      </ul>
      <p class="regla">
        Això no ho escriu ningú: es calcula. Una comanda va tard si ha passat la seva hora de sortida i no ha sortit, o si fa més de {TERMINI_FACTURA / 3_600_000} hores que ha sortit i no s’ha facturat.
      </p>

      <section class="grup" aria-labelledby="g-setmana">
        <h2 id="g-setmana">
          <span class="grup-nom">Sortides dels últims set dies</span>
          <span class="grup-mes">
            {be} de {totes.length} a l’hora
          </span>
        </h2>
        <div class="setmana" role="img" aria-label={`Sortides per dia. ${dies.map((d) => `${dia(d.t, t)}: ${d.cs.length} comandes, ${d.cs.filter((x) => x.com !== "be").length} amb retard`).join(". ")}.`}>
          {dies.map((d) => (
            <div class="setmana-dia" key={d.n}>
              <div class="quadrets">
                {d.cs.map((x) => (
                  <i class={`q-${x.com}`} key={x.c.id} title={`${x.c.id} · ${client(x.c.client).nom}`} />
                ))}
              </div>
              <span class="setmana-nom">{d.n === 0 ? "avui" : diaCurt(d.t)}</span>
            </div>
          ))}
        </div>
        <p class="llegenda">
          <i class="q-be" /> a l’hora <i class="q-tard" /> ha sortit tard <i class="q-no" /> encara no ha sortit
        </p>
      </section>

      <section class="grup" aria-labelledby="g-on">
        <h2 id="g-on">
          <span class="grup-nom">On és cada comanda</span>
          <span class="grup-mes">{m.comandes.length} en total</span>
        </h2>
        <dl class="recompte">
          {perEstat.map(({ e, n }) => (
            <div key={e}>
              <dt>{NOM_ESTAT[e]}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

// ───────────────────────── Totes ─────────────────────────

type Filtre = "totes" | Estat | "tard";
let filtreDesat: Filtre = "totes";
let cercaDesada = "";

export function Totes({ m, vista }: { m: Mem; vista: string }) {
  const [filtre, posaFiltre] = useState<Filtre>(filtreDesat);
  const [cerca, posaCerca] = useState(cercaDesada);
  filtreDesat = filtre;
  cercaDesada = cerca;
  const t = ara();
  const net = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const q = net(cerca.trim());
  const passaCerca = (c: Comanda) => {
    if (!q) return true;
    const cl = client(c.client);
    return net(`${c.id} ${cl.nom} ${cl.lloc} ${c.numFactura ?? ""} ${c.linies.map((l) => producte(l.p).nom).join(" ")}`).includes(q);
  };
  const cercades = m.comandes.filter(passaCerca);
  const compte = (f: Filtre) => cercades.filter((c) => (f === "totes" ? true : f === "tard" ? retard(c, t) : c.estat === f)).length;
  const llista = cercades
    .filter((c) => (filtre === "totes" ? true : filtre === "tard" ? retard(c, t) : c.estat === filtre))
    .sort((a, b) => b.sortida - a.sortida || b.id - a.id);
  const filtres: [Filtre, string][] = [["totes", "Totes"], ...ESTATS.map((e) => [e, NOM_ESTAT[e]] as [Filtre, string]), ["tard", "Van tard"]];

  return (
    <>
      <Cap titol="Totes les comandes">
        Un sol lloc on mirar: <b>{plural(m.comandes.length, "comanda", "comandes")}</b> de l’última setmana, {eur(suma(m.comandes))}
      </Cap>
      <div class="eines">
        <label class="cerca">
          <span class="amagat">Cerca per número, client, població o producte</span>
          <input type="search" placeholder="Cerca: número, client, producte…" value={cerca} onInput={(e) => posaCerca(e.currentTarget.value)} />
        </label>
        {potExportar(jo()) && (
          <button type="button" class="boto" onClick={exportaComandes}>
            Exporta-ho tot (CSV)
          </button>
        )}
      </div>
      <div class="filtres" role="group" aria-label="Filtra per estat">
        {filtres.map(([f, nom]) => (
          <button type="button" class={`filtre${f === "tard" ? " filtre-tard" : ""}`} aria-pressed={filtre === f} onClick={() => posaFiltre(f)} key={f}>
            {nom} <span>{compte(f)}</span>
          </button>
        ))}
      </div>
      <p class="amagat" role="status">
        {plural(llista.length, "comanda", "comandes")} a la llista
      </p>
      <table class="taula">
        <thead>
          <tr>
            <th scope="col">Comanda</th>
            <th scope="col">Client</th>
            <th scope="col">Sortida</th>
            <th scope="col">Estat</th>
            <th scope="col">Qui la té</th>
            <th scope="col" class="dreta">
              Import
            </th>
          </tr>
        </thead>
        <tbody>
          {llista.map((c) => {
            const qui = quiHoTe(c);
            return (
              <tr key={c.id} class={retard(c, t) ? "va-tard" : ""}>
                <td class="t-num">
                  <Num c={c} vista={vista} />
                </td>
                <td class="t-client">
                  <NomClient c={c} />
                </td>
                <td class="t-sortida">
                  {dia(c.sortida, t)}, {hora(c.sortida)}
                </td>
                <td class="t-estat">
                  <Passos c={c} />
                  <Tard c={c} curt />
                </td>
                <td class="t-qui">{qui ? (persona(qui.id)?.curt ?? <span class="buit">Ningú</span>) : (c.numFactura ?? "—")}</td>
                <td class="t-import dreta">{eur(importComanda(c))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {llista.length === 0 && <p class="buit-gran">Cap comanda amb aquesta cerca.</p>}
    </>
  );
}

// ───────────────────────── Historial ─────────────────────────

export function TextCanvi({ r }: { r: Registre }) {
  if (r.tipus === "entrada") return <span class="canvi">Ha entrat la comanda</span>;
  return (
    <span class={`canvi${r.desfet ? " desfet" : ""}`}>
      {r.tipus === "desfer" && <b>Ha desfet un canvi. </b>}
      {r.canvis
        .filter((k) => CAMPS_VISIBLES.includes(k.camp))
        .map((k, i) => (
          <span class="canvi-camp" key={i}>
            {nomCamp(k.camp)}: <span class="abans">{valor(k.camp, k.abans)}</span> <span aria-hidden="true">→</span>
            <span class="amagat"> passa a </span> <span class="despres">{valor(k.camp, k.despres)}</span>
          </span>
        ))}
      {r.desfet && <em> (desfet)</em>}
    </span>
  );
}

export function BotoDesfer({ r }: { r: Registre }) {
  if (!potDesfer(r, jo())) return null;
  return (
    <button type="button" class="boto petit" onClick={() => fes(() => desfes(r.id), r.comanda)} aria-label={`Desfés el canvi de la comanda ${r.comanda}`}>
      Desfés
    </button>
  );
}

export function Historial({ m, vista }: { m: Mem; vista: string }) {
  const [qui, posaQui] = useState("");
  const [quants, posaQuants] = useState(60);
  const t = ara();
  const tots = m.registre.filter((r) => !qui || r.qui === qui).reverse();
  const visibles = tots.slice(0, quants);
  const perDia: { t: number; rs: Registre[] }[] = [];
  for (const r of visibles) {
    const ultim = perDia[perDia.length - 1];
    if (ultim && diesDe(ultim.t, r.quan) === 0) ultim.rs.push(r);
    else perDia.push({ t: r.quan, rs: [r] });
  }
  return (
    <>
      <Cap titol="Qui ha canviat què">
        <b>{plural(m.registre.length, "canvi", "canvis")}</b> des de fa una setmana. No se n’esborra cap: desfer també hi queda escrit.
      </Cap>
      <div class="eines">
        <label class="tria">
          <span>De qui</span>
          <select value={qui} onChange={(e) => posaQui(e.currentTarget.value)}>
            <option value="">Tothom</option>
            {PERSONES.map((p) => (
              <option value={p.id}>{p.nom}</option>
            ))}
          </select>
        </label>
        {potExportar(jo()) && (
          <button type="button" class="boto" onClick={exportaHistorial}>
            Exporta l’historial (CSV)
          </button>
        )}
      </div>
      {perDia.map((d) => (
        <section class="grup" key={d.t} aria-label={diaLlarg(d.t)}>
          <h2>
            <span class="grup-nom">{dia(d.t, t) === "avui" || dia(d.t, t) === "ahir" ? `${dia(d.t, t)[0].toUpperCase()}${dia(d.t, t).slice(1)}, ${diaLlarg(d.t)}` : diaLlarg(d.t)}</span>
          </h2>
          <ol class="registre">
            {d.rs.map((r) => {
              const c = m.comandes.find((x) => x.id === r.comanda)!;
              return (
                <li key={r.id} data-flip={`r${r.id}`} class={r.tipus}>
                  <time>{hora(r.quan)}</time>
                  <span class="reg-qui">{persona(r.qui)?.nom}</span>
                  <a class="reg-comanda" href={`#/${vista}/${c.id}`} data-focus={`c${c.id}`}>
                    {c.id} <span>{client(c.client).nom}</span>
                  </a>
                  <TextCanvi r={r} />
                  <BotoDesfer r={r} />
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      {tots.length > quants && (
        <button type="button" class="boto mes" onClick={() => posaQuants(quants + 80)}>
          Mostra’n més ({tots.length - quants})
        </button>
      )}
    </>
  );
}

// ───────────────────────── Com era abans ─────────────────────────

const COMENTARIS = [
  ["", ""],
  ["ja ha sortit?? (Q)", "v"],
  ["FALTA FACTURA!!! – M.", "r"],
  ["", ""],
  ["trucar: canvia quantitat (o no)", "b"],
  ["ok crec", "v"],
  ["NO TOCAR fins parlar amb la Carme", "r"],
  ["facturat a final_2, aquí no", "b"],
  ["", ""],
  ["qui ha esborrat la fila 7?", "r"],
];
const PREP = ["x", "X", "sí", "", "ok", "x", "?", "sí", "", "x"];
const SORTIT = ["sí", "", "s", "", "", "sí", "", "SÍ", "", ""];
const FRA = ["F-0712", "pendent", "", "M.", "", "pendent?", "", "feta", "", ""];

export function FullVell({ m, mini }: { m: Mem; mini?: boolean }) {
  const t = ara();
  const files = m.comandes.filter((c) => diesDe(c.sortida, t) === 0).slice(0, mini ? 6 : 10);
  return (
    <div class={`full-vell${mini ? " mini" : ""}`} aria-hidden={mini ? "true" : undefined}>
      <div class="full-titol">
        <span>comandes_BO_final_3.xlsx</span>
        <span>Desat per última vegada: no se sap</span>
      </div>
      <div class="full-graella">
        <table aria-label="El full de càlcul antic, amb les comandes d’avui">
          <thead>
            <tr>
              <th />
              {["A", "B", "C", "D", "E", "F", "G", "H"].map((l) => (
                <th scope="col">{l}</th>
              ))}
            </tr>
            <tr class="full-cap">
              <th>1</th>
              <td>Núm</td>
              <td>CLIENT</td>
              <td>Què</td>
              <td>Surt</td>
              <td>Prep.</td>
              <td>Sortit</td>
              <td>Fra.</td>
              <td>COMENTARIS</td>
            </tr>
          </thead>
          <tbody>
            {files.map((c, i) => (
              <tr class={i === 1 || i === 4 || i === 5 ? "groc" : ""} key={c.id}>
                <th>{i + 2}</th>
                <td>{c.id}</td>
                <td>{client(c.client).nom}</td>
                <td>{c.linies.map((l) => `${l.q} ${producte(l.p).nom.split(" ")[0].toLowerCase()}`).join(" + ")}</td>
                <td>{hora(c.sortida).replace(":", ".")}</td>
                <td class={i % 3 === 0 ? "blau" : ""}>{PREP[i]}</td>
                <td>{SORTIT[i]}</td>
                <td class={i % 2 ? "blau" : ""}>{FRA[i]}</td>
                <td class={`com-${COMENTARIS[i][1]}`}>{COMENTARIS[i][0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div class="full-pestanyes">
        <span>Full1</span>
        <span class="groga">MAGATZEM</span>
        <span>Full1 (2)</span>
        <span>final_4 NO OBRIR</span>
      </div>
    </div>
  );
}

const ABANS: [Rol, string][] = [
  ["magatzem", "La pestanya groga, si algú l’havia actualitzada."],
  ["oficina", "Una columna plena de comentaris."],
  ["direccio", "Algú que ho sabés."],
];

export function Abans({ m }: { m: Mem }) {
  const p = jo();
  return (
    <>
      <Cap titol="Com era abans">Fins fa poc, a Cafès Brunzit tot això era un full de càlcul que obrien cinc persones.</Cap>
      <figure class="abans-figura">
        <FullVell m={m} />
        <figcaption>
          Les comandes d’avui, tal com s’haurien vist al full. Tres colors, tres persones, cap manera de saber qui va canviar què. I ningú no sabia qui tenia el «final_4».
        </figcaption>
      </figure>
      <section class="grup" aria-labelledby="g-ara">
        <h2 id="g-ara">
          <span class="grup-nom">El mateix, vist per cadascú</span>
        </h2>
        <table class="taula abans-taula">
          <thead>
            <tr>
              <th scope="col">Qui</th>
              <th scope="col">Abans buscava</th>
              <th scope="col">Ara hi troba</th>
              <th scope="col">
                <span class="amagat">Entra</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ABANS.map(([rol, abans]) => {
              const primer = PERSONES.find((x) => x.rol === rol)!;
              return (
                <tr key={rol}>
                  <th scope="row">{ROLS[rol].nom}</th>
                  <td class="abans-vell">{abans}</td>
                  <td class="abans-nou">{ROLS[rol].troba}</td>
                  <td class="dreta">
                    {p?.rol === rol ? (
                      <a class="boto" href="#/">
                        Ves-hi
                      </a>
                    ) : (
                      <button
                        type="button"
                        class="boto"
                        onClick={() => {
                          entra(primer.id);
                          location.hash = "#/";
                        }}
                      >
                        Entra com {primer.amb}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}

// ───────────────────────── Entra i Jo ─────────────────────────

const PERMISOS: [string, Rol[]][] = [
  ["Veure totes les comandes i l’historial", ["magatzem", "oficina", "direccio"]],
  ["Marcar una comanda com a preparada o sortida", ["magatzem"]],
  ["Marcar una comanda com a facturada", ["oficina"]],
  ["Quedar-se una comanda", ["magatzem", "oficina"]],
  ["Canviar qui porta una comanda", ["direccio"]],
  ["Desfer un canvi propi", ["magatzem", "oficina", "direccio"]],
  ["Desfer un canvi d’algú altre", ["direccio"]],
  ["Exportar-ho tot", ["oficina", "direccio"]],
];

export function Entra({ m }: { m: Mem }) {
  const rols: Rol[] = ["magatzem", "oficina", "direccio"];
  return (
    <div class="entra">
      <div class="entra-tria">
        <p class="entra-marca">
          Brunzit <span>Comandes</span>
        </p>
        <h1 tabIndex={-1} id="titol-vista">
          Entra com a…
        </h1>
        <p class="resum">Cadascú té el seu accés i hi troba el que li toca. Aquí no hi ha contrasenyes: tria algú i mira què veu.</p>
        {rols.map((rol) => (
          <section class="entra-rol" aria-labelledby={`rol-${rol}`} key={rol}>
            <h2 id={`rol-${rol}`}>{ROLS[rol].nom}</h2>
            <p>{ROLS[rol].troba}</p>
            <ul>
              {PERSONES.filter((p) => p.rol === rol).map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    class="entra-persona"
                    onClick={() => {
                      entra(p.id);
                      location.hash = "#/";
                    }}
                  >
                    <b>{p.nom}</b>
                    <span>{p.carrec}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <aside class="entra-abans" aria-labelledby="entra-abans-t">
        <h2 id="entra-abans-t">Abans era això</h2>
        <FullVell m={m} mini />
        <p>
          Un full que ho ensenyava tot a tothom, i ningú sabia qui tenia el «final_4». <a href="#/abans">Mira com era abans</a>
        </p>
      </aside>
    </div>
  );
}

export function Jo() {
  const p = jo()!;
  const [segur, posaSegur] = useState(false);
  return (
    <>
      <Cap titol={p.nom}>
        {ROLS[p.rol].nom} · {p.carrec}
      </Cap>
      <section class="grup" aria-labelledby="g-pots">
        <h2 id="g-pots">
          <span class="grup-nom">Què pots fer amb aquest accés</span>
        </h2>
        <ul class="permisos">
          {PERMISOS.map(([text, rols]) => {
            const si = rols.includes(p.rol);
            return (
              <li class={si ? "si" : "no"} key={text}>
                <span class="permis-marca">{si ? "Sí" : "No"}</span>
                {text}
              </li>
            );
          })}
        </ul>
        <div class="accions-jo">
          <button
            type="button"
            class="boto principal"
            onClick={() => {
              entra(null);
              location.hash = "#/entra";
            }}
          >
            Entra com una altra persona
          </button>
        </div>
      </section>

      <section class="grup" aria-labelledby="g-dades">
        <h2 id="g-dades">
          <span class="grup-nom">Les dades de la mostra</span>
        </h2>
        <p class="text">
          Cafès Brunzit no existeix. Les comandes es generen cada dia perquè sempre siguin les d’aquesta setmana, i aquí sempre és un matí de feina: el rellotge comença a les 10:40. El que canvies es guarda només en aquest navegador.
        </p>
        <div class="accions-jo">
          {potExportar(p) && (
            <>
              <button type="button" class="boto" onClick={exportaComandes}>
                Exporta les comandes (CSV)
              </button>
              <button type="button" class="boto" onClick={exportaHistorial}>
                Exporta l’historial (CSV)
              </button>
            </>
          )}
          {segur ? (
            <span class="segur" role="group" aria-label="Confirma">
              Es perdran els teus canvis.
              <button
                type="button"
                class="boto perill"
                onClick={() => {
                  restableix();
                  posaSegur(false);
                }}
              >
                Sí, restableix
              </button>
              <button type="button" class="boto" onClick={() => posaSegur(false)}>
                No
              </button>
            </span>
          ) : (
            <button type="button" class="boto" onClick={() => posaSegur(true)}>
              Restableix les dades
            </button>
          )}
        </div>
      </section>
    </>
  );
}
