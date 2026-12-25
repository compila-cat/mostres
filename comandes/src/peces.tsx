import type { ComponentChildren } from "preact";
import { client, persona, producte, type Comanda } from "./dades";
import {
  ESTATS,
  NOM_ESTAT,
  accioDe,
  ara,
  assigna,
  avanca,
  candidats,
  jo,
  potQuedarSela,
  potReassignar,
  quiHoTe,
  retard,
  treuMoguda,
} from "./estat";
import { durada, quan } from "./format";

// ───────────────────────── Moviment ─────────────────────────

const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Fa un canvi i anima cada fila des d'on era fins on queda, perquè l'ull
 * pugui seguir la comanda. Amb moviment reduït, el canvi és immediat.
 */
export function fes(canvi: () => void, comanda?: number) {
  const abans = new Map<string, DOMRect>();
  if (!reduit())
    document.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => abans.set(el.dataset.flip!, el.getBoundingClientRect()));
  canvi();
  // Preact pinta en una microtasca que ja és a la cua: aquesta ve just després.
  queueMicrotask(() => {
    const alt = innerHeight;
    if (abans.size)
      document.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
        const a = abans.get(el.dataset.flip!);
        const d = el.getBoundingClientRect();
        if (!a) {
          if (d.top < alt && d.bottom > 0) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
          return;
        }
        const dx = a.left - d.left;
        const dy = a.top - d.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        if ((a.bottom < 0 || a.top > alt) && (d.bottom < 0 || d.top > alt)) return;
        // Un salt molt llarg es retalla: es veu d'on ve sense travessar tota la pantalla.
        const y = Math.max(-alt * 0.6, Math.min(alt * 0.6, dy));
        el.animate([{ transform: `translate(${dx}px, ${y}px)` }, { transform: "none" }], {
          duration: 320,
          easing: "cubic-bezier(.2,.7,.2,1)",
        });
      });
    // Si el botó ha desaparegut amb el canvi, el focus torna a la comanda.
    const actiu = document.activeElement;
    if (comanda && (!actiu || actiu === document.body || !actiu.isConnected)) {
      const dins = document.querySelector<HTMLElement>("dialog[open] [data-focus-dialeg]");
      (dins ?? document.querySelector<HTMLElement>(`[data-focus="c${comanda}"]`))?.focus({ preventScroll: !!dins });
    }
    if (comanda) setTimeout(() => treuMoguda(comanda), 1800);
  });
}

// ───────────────────────── Navegació ─────────────────────────

export interface Ruta {
  vista: string;
  comanda: number | null;
}

export function llegeixRuta(): Ruta {
  const [vista = "", id = ""] = location.hash.replace(/^#\/?/, "").split("/");
  return { vista, comanda: /^\d+$/.test(id) ? Number(id) : null };
}

export const enllacComanda = (vista: string, id: number) => `#/${vista}/${id}`;

// ───────────────────────── Peces petites ─────────────────────────

export function Num({ c, vista }: { c: Comanda; vista: string }) {
  return (
    <a class="num" href={enllacComanda(vista, c.id)} data-focus={`c${c.id}`} aria-label={`Comanda ${c.id}, ${client(c.client).nom}: obre el detall`}>
      {c.id}
    </a>
  );
}

export function NomClient({ c }: { c: Comanda }) {
  const cl = client(c.client);
  return (
    <span class="client">
      <span class="client-nom">{cl.nom}</span>
      <span class="client-lloc">{cl.lloc}</span>
    </span>
  );
}

export function Linies({ c }: { c: Comanda }) {
  return (
    <ul class="linies" aria-label="Què hi va">
      {c.linies.map((l) => {
        const p = producte(l.p);
        return (
          <li>
            <b>{l.q}</b>
            <span>
              {p.nom} <small>{p.format}</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** L'estat com a quatre passos: es llegeix d'un cop d'ull i també amb paraules. */
export function Passos({ c }: { c: Comanda }) {
  const n = ESTATS.indexOf(c.estat);
  return (
    <span class={`passos e-${c.estat}`}>
      <span class="passos-barres" aria-hidden="true">
        {ESTATS.map((_, i) => (
          <i class={i <= n ? "ple" : ""} />
        ))}
      </span>
      {NOM_ESTAT[c.estat]}
    </span>
  );
}

export function Tard({ c, curt }: { c: Comanda; curt?: boolean }) {
  const t = ara();
  const r = retard(c, t);
  if (!r) return null;
  return (
    <span class="tard">
      {curt ? "Tard" : r.que === "sortida" ? "Havia de sortir" : "S’havia de facturar"} <span class="tard-des">{curt ? `fa ${durada(t - r.des)}` : `${quan(r.des, t)} · fa ${durada(t - r.des)}`}</span>
    </span>
  );
}

export function BotoAccio({ c, gran }: { c: Comanda; gran?: boolean }) {
  const a = accioDe(c, jo());
  if (!a) return null;
  return (
    <button type="button" class={`boto principal${gran ? " gran" : ""} cap-${a.desti}`} onClick={() => fes(() => avanca(c.id), c.id)} aria-label={`${a.etiqueta}: comanda ${c.id}, ${client(c.client).nom}`}>
      {a.etiqueta}
    </button>
  );
}

export function BotoQuedar({ c }: { c: Comanda }) {
  const p = jo();
  if (!p || !potQuedarSela(c, p)) return null;
  return (
    <button type="button" class="boto" onClick={() => fes(() => assigna(c.id, p.id), c.id)} aria-label={`Me la quedo: comanda ${c.id}, ${client(c.client).nom}`}>
      Me la quedo
    </button>
  );
}

/** Qui té la comanda. Direcció hi troba un desplegable per canviar-ho. */
export function QuiHoTe({ c }: { c: Comanda }) {
  const q = quiHoTe(c);
  if (!q) return <span class="qui buit">—</span>;
  if (!potReassignar(jo())) {
    const p = persona(q.id);
    return <span class={`qui${p ? "" : " buit"}`}>{p ? p.curt : "Ningú"}</span>;
  }
  return (
    <select class="qui-tria" value={q.id ?? ""} aria-label={`Qui porta la comanda ${c.id}`} onChange={(e) => fes(() => assigna(c.id, e.currentTarget.value || null), c.id)}>
      <option value="">Ningú</option>
      {candidats(q.camp).map((p) => (
        <option value={p.id}>{p.curt}</option>
      ))}
    </select>
  );
}

export function Cap({ titol, children }: { titol: string; children?: ComponentChildren }) {
  return (
    <div class="cap-vista">
      <h1 tabIndex={-1} id="titol-vista">
        {titol}
      </h1>
      {children && <p class="resum">{children}</p>}
    </div>
  );
}
