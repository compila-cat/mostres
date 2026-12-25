import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ROLS, client, importComanda, persona, producte, ruta, type Comanda, type Rol } from "./dades";
import { ESTATS, NOM_ESTAT, ara, desfes, jo, restableix, tancaAvis, ultimMeu, useEstat } from "./estat";
import { diaLlarg, eur, hora, quan } from "./format";
import { BotoAccio, BotoQuedar, QuiHoTe, Tard, fes, llegeixRuta } from "./peces";
import { Abans, Avui, BotoDesfer, Entra, Facturar, Historial, Jo, TextCanvi, Totes, VaTard } from "./vistes";

const VISTA_ROL: Record<Rol, { id: string; nom: string; curt: string }> = {
  magatzem: { id: "avui", nom: "Avui", curt: "Avui" },
  oficina: { id: "facturar", nom: "Per facturar", curt: "Facturar" },
  direccio: { id: "tard", nom: "Què va tard", curt: "Tard" },
};
const COMUNES = [
  { id: "totes", nom: "Totes les comandes", curt: "Totes" },
  { id: "historial", nom: "Historial", curt: "Historial" },
  { id: "abans", nom: "Com era abans", curt: "Abans" },
];
const TITOLS: Record<string, string> = {
  entra: "Entra",
  avui: "Avui",
  facturar: "Per facturar",
  tard: "Què va tard",
  totes: "Totes les comandes",
  historial: "Historial",
  abans: "Com era abans",
  jo: "El teu accés",
};

function useRuta() {
  const [r, posa] = useState(llegeixRuta);
  useEffect(() => {
    const f = () => posa(llegeixRuta());
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return r;
}

export function App() {
  const m = useEstat();
  const r = useRuta();
  const p = jo();
  const propia = p ? VISTA_ROL[p.rol] : null;

  // Cada rol aterra a la seva vista i no pot obrir la d'un altre.
  let vista = r.vista;
  if (!p) vista = vista === "abans" ? "abans" : "entra";
  else if (!vista || vista === "entra" || (Object.values(VISTA_ROL).some((v) => v.id === vista) && vista !== propia!.id) || !TITOLS[vista]) vista = propia!.id;

  const comanda = p && r.comanda ? (m.comandes.find((c) => c.id === r.comanda) ?? null) : null;

  const primera = useRef(true);
  useEffect(() => {
    document.title = `${TITOLS[vista]} · Cafès Brunzit, comandes`;
    if (primera.current) {
      primera.current = false;
      return;
    }
    scrollTo(0, 0);
    document.getElementById("titol-vista")?.focus({ preventScroll: true });
  }, [vista, p?.id]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        const el = e.target as HTMLElement;
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") return;
        const u = ultimMeu();
        if (u) {
          e.preventDefault();
          fes(() => desfes(u.id), u.comanda);
        }
      }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);

  const nav = p ? [propia!, ...COMUNES] : [];
  const t = ara();

  return (
    <>
      <a class="salta" href="#contingut" onClick={(e) => { e.preventDefault(); document.getElementById("contingut")?.focus(); }}>
        Ves al contingut
      </a>
      <div class={`marc${p ? "" : " sense-persona"}`}>
        {p && (
          <header class="rail">
            <a class="marca" href="#/" aria-label="Cafès Brunzit, comandes: inici">
              Brunzit <span>Comandes</span>
            </a>
            <nav class="nav" aria-label="Seccions">
              {nav.map((v) => (
                <a href={`#/${v.id}`} aria-current={vista === v.id ? "page" : undefined} key={v.id}>
                  <span class="nav-llarg">{v.nom}</span>
                  <span class="nav-curt">{v.curt}</span>
                </a>
              ))}
              <a href="#/jo" class="nav-jo" aria-current={vista === "jo" ? "page" : undefined}>
                <span class="nav-llarg">El teu accés</span>
                <span class="nav-curt">Accés</span>
              </a>
            </nav>
            <div class="rail-peu">
              <p class="rellotge">
                <time>{hora(t)}</time> {diaLlarg(t)}
              </p>
              <a class="qui-soc" href="#/jo" aria-label={`Has entrat com ${p.amb}, ${ROLS[p.rol].nom}. Obre el teu accés`}>
                <b>{p.curt}</b>
                <span>{ROLS[p.rol].nom}</span>
              </a>
            </div>
          </header>
        )}
        <main id="contingut" tabIndex={-1} class={`vista-${vista}`}>
          {vista === "entra" && <Entra m={m} />}
          {vista === "avui" && <Avui m={m} />}
          {vista === "facturar" && <Facturar m={m} />}
          {vista === "tard" && <VaTard m={m} />}
          {vista === "totes" && <Totes m={m} vista={vista} />}
          {vista === "historial" && <Historial m={m} vista={vista} />}
          {vista === "abans" && <Abans m={m} />}
          {vista === "jo" && p && <Jo />}
          {!p && (
            <p class="peu-entra">
              {vista === "abans" && <a href="#/entra">Torna a «Entra com a…»</a>}
              <button type="button" class="enllac" onClick={restableix}>
                Restableix les dades
              </button>
            </p>
          )}
        </main>
      </div>
      <Detall c={comanda} vista={vista} m={m} />
      <Avis m={m} />
    </>
  );
}

// ───────────────────────── Detall d'una comanda ─────────────────────────

function Detall({ c, vista, m }: { c: Comanda | null; vista: string; m: ReturnType<typeof useEstat> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const darrera = useRef<Comanda | null>(null);
  if (c) darrera.current = c;
  const mostra = c ?? darrera.current;

  useLayoutEffect(() => {
    const d = ref.current!;
    if (c && !d.open) d.showModal();
    if (!c && d.open) d.close();
  }, [c?.id]);

  const tanca = () => {
    const id = mostra?.id;
    if (llegeixRuta().comanda) location.hash = `#/${vista}`;
    setTimeout(() => document.querySelector<HTMLElement>(`[data-focus="c${id}"]`)?.focus(), 0);
  };

  const t = ara();
  return (
    <dialog
      ref={ref}
      class="detall"
      aria-labelledby="detall-titol"
      onClose={tanca}
      onCancel={(e) => {
        e.preventDefault();
        tanca();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          tanca();
        }
      }}
      onClick={(e) => e.target === ref.current && tanca()}
    >
      {mostra && (
        <div class="detall-dins">
          <header>
            <div>
              <p class="detall-num">Comanda {mostra.id}</p>
              <h2 id="detall-titol" tabIndex={-1} data-focus-dialeg>
                {client(mostra.client).nom}
              </h2>
              <p class="detall-lloc">
                {client(mostra.client).lloc} · {ruta(mostra.ruta).nom}, {quan(mostra.sortida, t)}
              </p>
            </div>
            <button type="button" class="boto tanca" onClick={tanca}>
              Tanca
            </button>
          </header>

          <ol class="cami" aria-label="Per on ha passat">
            {ESTATS.map((e, i) => {
              const n = ESTATS.indexOf(mostra.estat);
              const quanVa = e === "rebuda" ? mostra.entrada : e === "preparada" ? mostra.preparadaEl : e === "enviada" ? mostra.enviadaEl : mostra.facturadaEl;
              return (
                <li class={i < n ? "fet" : i === n ? "fet actual" : ""} aria-current={i === n ? "step" : undefined} key={e}>
                  <span class="cami-nom">{e === "rebuda" ? "Entrada" : NOM_ESTAT[e]}</span>
                  <span class="cami-quan">{i <= n && quanVa ? quan(quanVa, t) : "—"}</span>
                </li>
              );
            })}
          </ol>

          <Tard c={mostra} />
          {mostra.nota && <p class="nota">{mostra.nota}</p>}

          <div class="detall-accions">
            <BotoAccio c={mostra} gran />
            <BotoQuedar c={mostra} />
            <label class="porta">
              <span>{mostra.estat === "facturada" ? `Factura ${mostra.numFactura}` : "La porta"}</span>
              {mostra.estat === "facturada" ? <span class="qui">{persona(mostra.factura)?.curt}</span> : <QuiHoTe c={mostra} />}
            </label>
          </div>

          <table class="taula detall-linies">
            <thead>
              <tr>
                <th scope="col">Producte</th>
                <th scope="col" class="dreta">Quant.</th>
                <th scope="col" class="dreta">Preu</th>
                <th scope="col" class="dreta">Import</th>
              </tr>
            </thead>
            <tbody>
              {mostra.linies.map((l) => {
                const pr = producte(l.p);
                return (
                  <tr key={l.p}>
                    <td>
                      {pr.nom} <small>{pr.format}</small>
                    </td>
                    <td class="dreta xifra">{l.q}</td>
                    <td class="dreta xifra">{eur(pr.preu)}</td>
                    <td class="dreta xifra">{eur(l.q * pr.preu)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={3}>
                  Total sense IVA
                </th>
                <td class="dreta xifra">{eur(importComanda(mostra))}</td>
              </tr>
            </tfoot>
          </table>

          <h3>Qui ha canviat què</h3>
          <ol class="registre registre-detall">
            {m.registre
              .filter((x) => x.comanda === mostra.id)
              .reverse()
              .map((x) => (
                <li key={x.id} class={x.tipus}>
                  <time>{quan(x.quan, t)}</time>
                  <span class="reg-qui">{persona(x.qui)?.nom}</span>
                  <TextCanvi r={x} />
                  <BotoDesfer r={x} />
                </li>
              ))}
          </ol>
        </div>
      )}
    </dialog>
  );
}

// ───────────────────────── Avís amb «Desfés» ─────────────────────────

function Avis({ m }: { m: ReturnType<typeof useEstat> }) {
  const a = m.avis;
  const [pausat, posaPausat] = useState(false);
  useEffect(() => {
    if (!a || pausat) return;
    const id = setTimeout(tancaAvis, 8000);
    return () => clearTimeout(id);
  }, [a?.n, pausat]);
  const reg = a?.registre ? m.registre.find((r) => r.id === a.registre) : null;
  // Dins del diàleg obert, l'avís ha de viure a la capa de dalt: es mou amb un portal senzill.
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const d = document.querySelector<HTMLDialogElement>("dialog[open]");
    const el = ref.current!;
    const desti = d ?? document.body;
    if (el.parentElement !== desti) desti.append(el);
  });
  return (
    <div ref={ref} class={`avis${a ? " obert" : ""}`} onMouseEnter={() => posaPausat(true)} onMouseLeave={() => posaPausat(false)} onFocusIn={() => posaPausat(true)} onFocusOut={() => posaPausat(false)}>
      <p role="status" aria-live="polite">
        {a?.text}
      </p>
      {a && reg && !reg.desfet && (
        <button type="button" class="boto petit clar" onClick={() => fes(() => desfes(reg.id), reg.comanda)}>
          Desfés <kbd>Ctrl Z</kbd>
        </button>
      )}
      {a && (
        <button type="button" class="boto petit clar" onClick={tancaAvis} aria-label="Tanca l’avís">
          Tanca
        </button>
      )}
    </div>
  );
}
