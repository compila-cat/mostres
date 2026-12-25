import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "./estil.css";
import {
  TALLERS, taller, sessions, sessio, avui,
  dataLlarga, dataCompleta, dataCurta, dataISO, euros, eurosExactes, places, queden,
  type Taller, type Sessio,
} from "./dades";
import { lliures, reserva, reserves, reservar, restableix, quanCanvia, type Reserva } from "./magatzem";
import { glif } from "./glifs";

/* ---------- Utilitats ---------- */

const e = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const DIES_PLURAL = ["diumenges", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabtes"];
const DIES_SINGULAR = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];

function quanEsFa(t: Taller): string {
  const hores = `de ${t.inici} a ${t.final}`;
  return t.cadencia === 1
    ? `Els ${DIES_PLURAL[t.diaSetmana]}, ${hores}`
    : `Un ${DIES_SINGULAR[t.diaSetmana]} sí i un no, ${hores}`;
}

/** Una rodona per plaça: plenes les ocupades, buides les lliures, marcades les teves. */
function punts(capacitat: number, lliuresAra: number, teves = 0): string {
  const ocupades = capacitat - lliuresAra - teves;
  let h = "";
  for (let i = 0; i < capacitat; i++) {
    const c = i < ocupades ? "ocupada" : i < ocupades + teves ? "teva" : "lliure";
    h += `<i class="punt ${c}"${c === "teva" ? ` style="--i:${i - ocupades}"` : ""}></i>`;
  }
  return `<span class="punts" aria-hidden="true">${h}</span>`;
}

function passos(actual: 1 | 2 | 3): string {
  const noms = ["Data", "Dades i pagament", "Confirmació"];
  return `<ol class="passos" aria-label="Passos de la reserva">${noms
    .map((n, i) => {
      const estat = i + 1 === actual ? ' aria-current="step"' : "";
      const fet = i + 1 < actual ? ' class="fet"' : "";
      return `<li${estat}${fet}><span class="pas-num">${i + 1}</span> ${n}${i + 1 < actual ? '<span class="sr"> (fet)</span>' : ""}</li>`;
    })
    .join("")}</ol>`;
}

/* ---------- Vistes ---------- */

type Vista = { titol: string; html: string; munta?: (arrel: HTMLElement) => void | (() => void) };

function vistaInici(veDe?: string): Vista {
  const files = TALLERS.map((t) => {
    const ss = sessions(t);
    const xips = ss
      .slice(0, 3)
      .map((s) => {
        const n = lliures(s);
        const dins = `<span class="xip-dia">${dataCurta(s.dia)}</span><span class="xip-places">${n === 0 ? "ple" : places(n)}</span>`;
        return n === 0
          ? `<li><span class="xip es-ple"><span class="sr">${dataLlarga(s.dia)}: </span>${dins}</span></li>`
          : `<li><a class="xip" href="#/taller/${t.id}/${s.dia}" data-taller="${t.id}" aria-label="${dataLlarga(s.dia)}, ${queden(n).toLowerCase()}">${dins}</a></li>`;
      })
      .join("");
    return `
      <li class="fila">
        <div class="fila-glif">${glif(t.id)}</div>
        <div class="fila-cap">
          <p class="etiqueta"><span class="num">${t.num}</span> ${t.ofici}</p>
          <h2 class="${veDe === t.id ? "vt-titol" : ""}"><a href="#/taller/${t.id}" data-taller="${t.id}">${t.titol}</a></h2>
          <p class="fila-qui">amb ${t.artesa} · ${t.poble}</p>
        </div>
        <p class="fila-fets"><span>${t.durada}</span> <strong>${euros(t.preu)}</strong></p>
        <ul class="fila-dates" aria-label="Properes dates de ${e(t.titol)}">${xips}</ul>
      </li>`;
  }).join("");

  return {
    titol: "Tallers d’artesania",
    html: `
      <section class="inici">
        <header class="inici-cap">
          <h1 tabindex="-1">Sis tallers.<br />Tria’n un i reserva plaça.</h1>
          <p>Grups petits, a l’obrador de qui en sap. El que hi fas, te l’emportes.</p>
        </header>
        <ul class="files">${files}</ul>
        <p class="avis">Aquest web és una primera versió i fa una sola cosa.
          <a href="#/fora">Mira què hem deixat fora</a></p>
      </section>`,
  };
}

function vistaTaller(t: Taller, diaTriat?: number): Vista {
  const ss = sessions(t);
  const amb = ss.map((s) => ({ s, n: lliures(s) }));
  const triada =
    amb.find((x) => x.s.dia === diaTriat && x.n > 0) ?? amb.find((x) => x.n > 0);

  const dates = amb
    .map(({ s, n }) => {
      const ple = n === 0;
      return `
        <label class="data${ple ? " es-plena" : ""}">
          <input type="radio" name="dia" value="${s.dia}"${ple ? " disabled" : ""}${triada?.s.dia === s.dia ? " checked" : ""} />
          <span class="data-marca" aria-hidden="true"></span>
          <span class="data-dia"><time datetime="${dataISO(s.dia)}">${dataLlarga(s.dia)}</time></span>
          <span class="data-hora">${t.inici} – ${t.final}</span>
          <span class="data-places">${punts(s.capacitat, n)}<span class="data-queden">${queden(n)}</span></span>
        </label>`;
    })
    .join("");

  return {
    titol: t.titol,
    html: `
      <article class="taller">
        <a class="enrere" href="#/">Tots els tallers</a>
        <div class="taller-info">
          <p class="etiqueta"><span class="num">${t.num}</span> ${t.ofici}</p>
          <h1 tabindex="-1" class="vt-titol">${t.titol}</h1>
          <p class="taller-qui">amb ${t.artesa}, ${t.ofici_artesa} · ${t.poble}</p>
          <figure class="peca" data-peca="${t.id}">
            ${glif(t.id)}
            <figcaption>La peça que t’emportes.<span class="peca-gira"> Arrossega-la per girar-la.</span></figcaption>
          </figure>
          <p class="resum">${t.resum}</p>
          <dl class="fets">
            <div><dt>On</dt><dd>${t.adreca}, ${t.poble}</dd></div>
            <div><dt>Quan</dt><dd>${quanEsFa(t)} (${t.durada})</dd></div>
            <div><dt>Preu</dt><dd>${euros(t.preu)} per persona, amb el material</dd></div>
            <div><dt>Grup</dt><dd>Fins a ${t.capacitat} persones</dd></div>
            <div><dt>T’emportes</dt><dd>${t.temportes}</dd></div>
            <div><dt>Porta</dt><dd>${t.porta}</dd></div>
          </dl>
        </div>
        <form class="tria" novalidate>
          ${passos(1)}
          <fieldset class="dates">
            <legend>Tria una data</legend>
            ${dates}
          </fieldset>
          ${
            triada
              ? `<div class="quantes">
                  <span id="quantes-et">Quantes places?</span>
                  <div class="comptador" role="group" aria-labelledby="quantes-et">
                    <button type="button" data-pas="-1" aria-label="Una plaça menys">−</button>
                    <output id="quantes-n" aria-live="polite">1</output>
                    <button type="button" data-pas="1" aria-label="Una plaça més">+</button>
                  </div>
                </div>
                <div class="peu-tria">
                  <p class="peu-resum" id="peu-resum"></p>
                  <button class="boto" type="submit">Continua</button>
                </div>`
              : `<p class="tot-ple">Ara mateix totes les dates són plenes. Cada setmana se n’obre una de nova.</p>`
          }
        </form>
      </article>`,
    munta(arrel) {
      // Selecció de data i places, sense tornar a pintar la vista.
      const form = arrel.querySelector<HTMLFormElement>("form.tria")!;
      const sortida = arrel.querySelector<HTMLOutputElement>("#quantes-n");
      const resum = arrel.querySelector<HTMLElement>("#peu-resum");
      let n = 1;
      const diaActual = () => Number(new FormData(form).get("dia"));
      const pinta = () => {
        if (!sortida || !resum) return;
        const s = sessio(t, diaActual());
        const max = s ? lliures(s) : 1;
        n = Math.max(1, Math.min(n, max));
        sortida.textContent = String(n);
        sortida.setAttribute("aria-label", places(n));
        form.querySelector<HTMLButtonElement>('[data-pas="-1"]')!.disabled = n <= 1;
        form.querySelector<HTMLButtonElement>('[data-pas="1"]')!.disabled = n >= max;
        resum.innerHTML = `<strong>${euros(n * t.preu)}</strong> <span>${places(n)} · ${s ? dataCurta(s.dia) : ""}</span>`;
      };
      form.addEventListener("change", pinta);
      form.addEventListener("click", (ev) => {
        const b = (ev.target as HTMLElement).closest<HTMLButtonElement>("[data-pas]");
        if (!b) return;
        n += Number(b.dataset.pas);
        pinta();
      });
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const dia = diaActual();
        if (dia) location.hash = `#/reserva/${t.id}/${dia}/${n}`;
      });
      pinta();

      // La peça en 3D arriba després, i només si el navegador pot.
      const lloc = arrel.querySelector<HTMLElement>(".peca")!;
      let desmunta: (() => void) | undefined;
      let viu = true;
      const espera = window.setTimeout(() => {
        if (!teWebGL()) return;
        import("./objecte")
          .then((m) => {
            if (viu) desmunta = m.munta(lloc, t.id, quiet());
          })
          .catch(() => {
            /* es queda el dibuix */
          });
      }, 350);
      return () => {
        viu = false;
        clearTimeout(espera);
        desmunta?.();
      };
    },
  };
}

function teWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function resumReserva(t: Taller, dia: number, n: number): string {
  return `
    <div class="resum-reserva">
      <div class="resum-glif">${glif(t.id)}</div>
      <div>
        <p class="resum-titol">${t.titol}</p>
        <p>${dataLlarga(dia)}, ${t.inici} – ${t.final}</p>
        <p>${t.adreca}, ${t.poble}</p>
      </div>
      <p class="resum-compte"><span>${places(n)} × ${euros(t.preu)}</span> <strong>${euros(n * t.preu)}</strong></p>
    </div>`;
}

function vistaReserva(t: Taller, s: Sessio, n: number): Vista {
  const totes = reserves();
  const darrera = totes[totes.length - 1];
  const total = n * t.preu;
  return {
    titol: "Les teves dades",
    html: `
      <section class="pas">
        <a class="enrere" href="#/taller/${t.id}/${s.dia}">Canvia la data</a>
        ${passos(2)}
        <h1 tabindex="-1">Les teves dades</h1>
        ${resumReserva(t, s.dia, n)}
        <form class="dades" novalidate>
          <div class="camp">
            <label for="nom">Nom i cognoms</label>
            <input id="nom" name="name" type="text" autocomplete="name" autocapitalize="words" required
              aria-describedby="nom-error" value="${e(darrera?.nom ?? "")}" />
            <p class="camp-error" id="nom-error" hidden></p>
          </div>
          <div class="camp">
            <label for="correu">Correu electrònic</label>
            <input id="correu" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off"
              spellcheck="false" required aria-describedby="correu-ajuda correu-error" value="${e(darrera?.correu ?? "")}" />
            <p class="camp-ajuda" id="correu-ajuda">Hi enviem la confirmació, res més.</p>
            <p class="camp-error" id="correu-error" hidden></p>
          </div>
          <div class="pagament">
            <h2>Pagament</h2>
            <p><strong>En aquesta mostra no es cobra res</strong> i no et demanem cap targeta.
            Al web de debò, aquí pagaries amb targeta a través d’una passarel·la de pagament.</p>
          </div>
          <p class="error-form" role="alert" hidden></p>
          <button class="boto boto-gran" type="submit">Paga ${euros(total)} i reserva</button>
        </form>
      </section>`,
    munta(arrel) {
      const form = arrel.querySelector<HTMLFormElement>("form.dades")!;
      const nom = form.querySelector<HTMLInputElement>("#nom")!;
      const correu = form.querySelector<HTMLInputElement>("#correu")!;

      const errorDe = (camp: HTMLInputElement): string => {
        const v = camp.value.trim();
        if (camp === nom) return v.length >= 2 ? "" : "Escriu el teu nom, per saber qui ve.";
        if (!v) return "Escriu el teu correu: hi enviem la confirmació.";
        if (!v.includes("@")) return "Hi falta l’arrova. Per exemple: nom@correu.cat";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
          return "Aquesta adreça sembla incompleta. Mira si hi falta el final, com ara «.cat».";
        return "";
      };
      const mostra = (camp: HTMLInputElement): boolean => {
        const msg = errorDe(camp);
        const lloc = form.querySelector<HTMLElement>(`#${camp.id}-error`)!;
        lloc.textContent = msg;
        lloc.hidden = !msg;
        camp.setAttribute("aria-invalid", msg ? "true" : "false");
        return !msg;
      };
      for (const camp of [nom, correu]) {
        camp.addEventListener("blur", () => {
          if (camp.value.trim()) mostra(camp);
        });
        camp.addEventListener("input", () => {
          if (camp.getAttribute("aria-invalid") === "true") mostra(camp);
        });
      }
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const okNom = mostra(nom);
        const okCorreu = mostra(correu);
        if (!okNom) return nom.focus();
        if (!okCorreu) return correu.focus();
        const feta = reservar(s, { places: n, nom: nom.value.trim(), correu: correu.value.trim(), preu: t.preu });
        if (!feta) {
          const avis = form.querySelector<HTMLElement>(".error-form")!;
          avis.hidden = false;
          avis.innerHTML = `Mentre omplies les dades, aquesta data s’ha quedat sense prou places. <a href="#/taller/${t.id}">Tria’n una altra</a>.`;
          return;
        }
        location.replace(`#/feta/${feta.ref}`);
      });
    },
  };
}

function correuDe(r: Reserva, t: Taller): string {
  const nomDePila = r.nom.split(/\s+/)[0];
  const artesa = t.artesa.split(" ")[0];
  const apostrofa = /^[AEIOUÀÈÉÍÒÓÚH]/i.test(artesa) ? `L’${artesa}` : `${/a$/.test(artesa) ? "La" : "El"} ${artesa}`;
  return `
    <article class="correu" aria-label="Previsualització del correu de confirmació">
      <dl class="correu-cap">
        <div><dt>De</dt><dd>Deu Dits &lt;hola@deudits.example&gt;</dd></div>
        <div><dt>Per a</dt><dd>${e(r.nom)} &lt;${e(r.correu)}&gt;</dd></div>
        <div><dt>Assumpte</dt><dd>Tens plaça a «${t.titol}», ${dataLlarga(r.dia)} (${r.ref})</dd></div>
      </dl>
      <div class="correu-cos">
        <p>Hola, ${e(nomDePila)}:</p>
        <p>Ja tens ${r.places === 1 ? "la plaça reservada" : `les ${r.places} places reservades`}. ${apostrofa} t’espera a l’obrador.</p>
        <table>
          <tr><th scope="row">Taller</th><td>${t.titol}, amb ${t.artesa}</td></tr>
          <tr><th scope="row">Quan</th><td>${dataCompleta(r.dia)}, de ${t.inici} a ${t.final}</td></tr>
          <tr><th scope="row">On</th><td>${t.adreca}, ${t.poble}</td></tr>
          <tr><th scope="row">Places</th><td>${r.places}</td></tr>
          <tr><th scope="row">Pagat</th><td>${eurosExactes(r.total)}</td></tr>
          <tr><th scope="row">Referència</th><td>${r.ref}</td></tr>
        </table>
        <p><b>Què has de portar.</b> ${t.porta}</p>
        <p><b>Si no hi pots venir.</b> Respon aquest correu fins a 48 hores abans i et tornem els diners. Et contestarà una persona.</p>
        <p>Fins ${DIES_SINGULAR[t.diaSetmana]},<br />Deu Dits</p>
      </div>
    </article>`;
}

function vistaFeta(r: Reserva, t: Taller, acabadaDeFer: boolean): Vista {
  const s = sessio(t, r.dia)!;
  const despres = r.abans - r.places;
  return {
    titol: "Reserva feta",
    html: `
      <section class="feta">
        ${passos(3)}
        <h1 tabindex="-1">Reserva feta</h1>
        <p class="ref"><span>Referència</span> <strong>${r.ref}</strong></p>
        <p class="feta-text">T’esperem <strong>${dataLlarga(r.dia)} a les ${t.inici}</strong> a ${t.adreca}, ${t.poble}, per fer «${t.titol}» amb ${t.artesa}.</p>
        <div class="canvi${acabadaDeFer ? " es-nou" : ""}">
          ${punts(s.capacitat, despres, r.places)}
          <p>${r.abans === 1 ? "Quedava 1 plaça" : `Quedaven ${r.abans} places`} per a aquesta data.
          ${despres === 0 ? "Ara és plena." : despres === 1 ? "Ara en queda 1." : `Ara en queden ${despres}.`}</p>
        </div>
        <h2>El correu que rebries</h2>
        <p class="nota">Aquesta mostra no envia res. El web de debò l’enviaria a ${e(r.correu)} tan bon punt paguessis.</p>
        ${correuDe(r, t)}
        <p class="accions">
          <a class="boto" href="#/reserves">Les teves reserves</a>
          <a href="#/">Torna als tallers</a>
        </p>
      </section>`,
  };
}

function vistaReserves(): Vista {
  const llista = [...reserves()].sort((a, b) => a.dia - b.dia);
  const ara = avui();
  const files = llista
    .map((r) => {
      const t = taller(r.tallerId);
      if (!t) return "";
      return `
        <li class="reserva${r.dia < ara ? " es-passada" : ""}">
          <div class="resum-glif">${glif(t.id)}</div>
          <div>
            <h2><a href="#/feta/${r.ref}">${t.titol}</a></h2>
            <p>${dataLlarga(r.dia)}, ${t.inici} – ${t.final}${r.dia < ara ? " (ja ha passat)" : ""}</p>
            <p>${t.adreca}, ${t.poble}</p>
          </div>
          <p class="reserva-compte"><span>${places(r.places)} · ${euros(r.total)}</span> <span class="reserva-ref">${r.ref}</span></p>
        </li>`;
    })
    .join("");
  return {
    titol: "Les teves reserves",
    html: `
      <section class="reserves">
        <h1 tabindex="-1">Les teves reserves</h1>
        ${
          llista.length
            ? `<ul class="llista-reserves">${files}</ul>
               <p class="nota">Per canviar o anul·lar una reserva, respon el correu de confirmació. De moment ho fem a mà: <a href="#/fora">aquí t’expliquem per què</a>.</p>`
            : `<p class="buit">Encara no has reservat res.</p>
               <p><a class="boto" href="#/">Mira els tallers</a></p>`
        }
      </section>`,
  };
}

function vistaFora(): Vista {
  const piles: { nom: string; nota: string; classe: string; coses: [string, string][] }[] = [
    {
      nom: "Hi entra",
      nota: "Sense això no hi ha res a provar.",
      classe: "hi-entra",
      coses: [
        ["Veure els tallers i les places lliures", "És la portada."],
        ["Reservar i pagar", "Una data, quantes places, nom i correu."],
        ["Rebre la confirmació per correu", "Amb el dia, el lloc i la referència."],
      ],
    },
    {
      nom: "Es fa a mà",
      nota: "Mentre siguin pocs, surt més a compte.",
      classe: "a-ma",
      coses: [
        ["Donar d’alta els tallers", "En són sis. Quan un artesà en vol obrir un, ens truca i l’entrem nosaltres en deu minuts."],
        ["Gestionar les devolucions", "N’arriba alguna cada mes. Ens escrius, tornem els diners i alliberem la plaça."],
      ],
    },
    {
      nom: "S’espera",
      nota: "Ho decidirem quan hi hagi gent fent-ho servir.",
      classe: "espera",
      coses: [
        ["Xat amb l’artesà", "Els dubtes arriben per correu. Si se’n repeteix un, el contestem a la fitxa del taller."],
        ["Puntuacions", "No diuen res fins que no hagi passat prou gent per cada taller."],
        ["App per a cada mòbil", "Aquest web ja va bé al mòbil. Una app té sentit si la gent hi torna sovint, i encara no ho sabem."],
        ["Perfils i mapa", "Amb sis tallers, la llista ja es veu sencera. Per reservar n’hi ha prou amb un nom i un correu."],
      ],
    },
  ];
  return {
    titol: "Què hem deixat fora",
    html: `
      <section class="fora">
        <h1 tabindex="-1">Què hem deixat fora</h1>
        <p class="fora-intro">Aquesta primera versió ha de respondre una pregunta: algú reservarà un taller d’artesania per internet? Tot el que no ajuda a saber-ho s’ha quedat en una d’aquestes piles.</p>
        <div class="piles">
          ${piles
            .map(
              (p) => `
            <section class="pila ${p.classe}">
              <h2>${p.nom}</h2>
              <p class="pila-nota">${p.nota}</p>
              <ul>${p.coses.map(([c, perque]) => `<li><strong>${c}</strong><span>${perque}</span></li>`).join("")}</ul>
            </section>`,
            )
            .join("")}
        </div>
        <p class="accions"><a class="boto" href="#/">Torna als tallers</a></p>
      </section>`,
  };
}

function vistaNoTrobat(text: string): Vista {
  return {
    titol: "No ho trobem",
    html: `<section class="buida"><h1 tabindex="-1">No ho trobem</h1><p>${text}</p><p><a class="boto" href="#/">Mira els tallers</a></p></section>`,
  };
}

/* ---------- Rutes ---------- */

type Ruta = { nom: string; fons: number; parts: string[] };

function llegeixRuta(): Ruta {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const nom = parts[0] ?? "inici";
  const fons = { inici: 0, fora: 0, reserves: 0, taller: 1, reserva: 2, feta: 3 }[nom] ?? 0;
  return { nom, fons, parts: parts.slice(1) };
}

let anterior: Ruta | undefined;
let conservaEstat = false;

function tria(r: Ruta): Vista {
  switch (r.nom) {
    case "inici":
      return vistaInici(anterior?.nom === "taller" ? anterior.parts[0] : undefined);
    case "taller": {
      const t = taller(r.parts[0] ?? "");
      return t ? vistaTaller(t, Number(r.parts[1]) || undefined) : vistaNoTrobat("Aquest taller no existeix o ja no es fa.");
    }
    case "reserva": {
      const t = taller(r.parts[0] ?? "");
      const dia = Number(r.parts[1]);
      const n = Number(r.parts[2]);
      const s = t && dia > avui() ? sessio(t, dia) : undefined;
      if (!t || !s) return vistaNoTrobat("Aquesta data no existeix o ja ha passat.");
      if (!(n >= 1) || n > lliures(s))
        return vistaNoTrobat(`Per a aquesta data ja no queden prou places. <a href="#/taller/${t.id}">Tria’n una altra</a>.`);
      return vistaReserva(t, s, Math.floor(n));
    }
    case "feta": {
      const res = reserva(r.parts[0] ?? "");
      const t = res && taller(res.tallerId);
      return res && t
        ? vistaFeta(res, t, anterior?.nom === "reserva")
        : vistaNoTrobat("No hi ha cap reserva amb aquesta referència en aquest navegador.");
    }
    case "reserves":
      return vistaReserves();
    case "fora":
      return vistaFora();
    default:
      return vistaNoTrobat("Aquesta pàgina no existeix.");
  }
}

/* ---------- Carcassa ---------- */

const app = document.querySelector<HTMLElement>("#app")!;
app.innerHTML = `
  <header class="cap">
    <a class="marca" href="#/" aria-label="Deu Dits, tallers d’artesania: portada">
      <span class="marca-punts" aria-hidden="true">${"<i></i>".repeat(10)}</span>
      <span class="marca-nom">Deu Dits</span>
    </a>
    <nav aria-label="Seccions">
      <a href="#/" data-nav="inici">Tallers</a>
      <a href="#/reserves" data-nav="reserves">Reserves <span class="compte" id="compte"></span></a>
      <a href="#/fora" data-nav="fora">Què hem deixat fora</a>
    </nav>
  </header>
  <main id="contingut"></main>
  <footer class="peu">
    <p>Deu Dits · Tallers d’artesania en grups petits · hola@deudits.example</p>
    <div class="peu-mostra">
      <button type="button" class="boto-pla" id="restableix">Restableix la mostra</button>
      <p id="estat-mostra" role="status"></p>
    </div>
  </footer>`;

const principal = app.querySelector<HTMLElement>("main")!;
const estatMostra = app.querySelector<HTMLElement>("#estat-mostra")!;
let desmunta: void | (() => void);

function pinta(ruta: Ruta, enfoca: boolean) {
  desmunta?.();
  const vista = tria(ruta);
  principal.innerHTML = vista.html;
  principal.dataset.vista = ruta.nom;
  document.title = `${vista.titol} · Deu Dits`;
  desmunta = vista.munta?.(principal);

  app.querySelector<HTMLElement>("#compte")!.textContent = String(reserves().length || "");
  const seccio = ruta.nom === "reserves" || ruta.nom === "feta" ? "reserves" : ruta.nom === "fora" ? "fora" : "inici";
  app.querySelectorAll<HTMLElement>("[data-nav]").forEach((a) => {
    if (a.dataset.nav === seccio) a.setAttribute("aria-current", ruta.fons === 0 ? "page" : "true");
    else a.removeAttribute("aria-current");
  });

  if (enfoca) {
    window.scrollTo(0, 0);
    principal.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }
  anterior = ruta;
}

function navega(enfoca = true) {
  if (location.hash && !location.hash.startsWith("#/")) return; // àncores, no rutes
  const ruta = llegeixRuta();
  const canvia = () => pinta(ruta, enfoca);
  const doc = document as Document & { startViewTransition?: (fn: () => void) => { finished: Promise<void> } };
  if (!anterior || quiet() || !doc.startViewTransition) return canvia();
  document.documentElement.dataset.sentit = ruta.fons < anterior.fons ? "enrere" : "endavant";
  doc.startViewTransition(canvia);
}

window.addEventListener("hashchange", () => {
  if (!conservaEstat) estatMostra.textContent = "";
  conservaEstat = false;
  navega();
});
quanCanvia(() => navega(false));

// El títol del taller que toques viatja fins a la seva fitxa.
principal.addEventListener("click", (ev) => {
  const a = (ev.target as HTMLElement).closest<HTMLElement>("a[data-taller]");
  if (!a) return;
  principal.querySelectorAll(".vt-titol").forEach((el) => el.classList.remove("vt-titol"));
  a.closest(".fila")?.querySelector("h2")?.classList.add("vt-titol");
});

document.querySelector<HTMLAnchorElement>(".salta")!.addEventListener("click", (ev) => {
  ev.preventDefault();
  (principal.querySelector<HTMLElement>("h1") ?? principal).focus();
});

app.querySelector<HTMLButtonElement>("#restableix")!.addEventListener("click", () => {
  const n = reserves().length;
  restableix();
  if (llegeixRuta().nom === "feta") {
    conservaEstat = true;
    location.hash = "#/";
  }
  else navega(false);
  estatMostra.textContent = n
    ? `Fet. ${n === 1 ? "S’ha esborrat 1 reserva" : `S’han esborrat ${n} reserves`} i les places tornen a estar com al principi.`
    : "Fet. No hi havia res a esborrar: tot està com al principi.";
});

navega(false);
