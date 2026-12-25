// Peces de formulari compartides: cada camp té la seva etiqueta i el seu lloc per a l'error.

import { esc } from "./dades";

export function camp(id: string, etiqueta: string, control: string, extra = ""): string {
  return (
    `<p class="camp ${extra}"><label for="${id}">${etiqueta}</label>${control}` +
    `<span class="error" id="e-${id}" hidden></span></p>`
  );
}

export function entrada(id: string, valor: string | number, attrs = ""): string {
  return `<input id="${id}" name="${id}" value="${esc(String(valor))}" aria-describedby="e-${id}" ${attrs} />`;
}

/** Mostra els errors al costat de cada camp i porta el focus al primer. Torna true si n'hi ha. */
export function marcaErrors(form: HTMLFormElement, errors: Record<string, string>): boolean {
  form.querySelectorAll<HTMLElement>(".error").forEach((e) => {
    e.hidden = true;
    e.textContent = "";
  });
  form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
  const claus = Object.keys(errors);
  for (const id of claus) {
    const lloc = form.querySelector<HTMLElement>(`#e-${id}`);
    if (lloc) {
      lloc.textContent = errors[id];
      lloc.hidden = false;
    }
    form.querySelector(`#${id}`)?.setAttribute("aria-invalid", "true");
  }
  if (claus.length) {
    const primer = form.querySelector<HTMLElement>(`#${claus[0]}`);
    (primer?.matches("fieldset") ? primer.querySelector<HTMLElement>("input:not(:disabled)") : primer)?.focus();
  }
  return claus.length > 0;
}

export function valor(form: HTMLFormElement, id: string): string {
  return (form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`#${id}`)?.value ?? "").trim();
}
