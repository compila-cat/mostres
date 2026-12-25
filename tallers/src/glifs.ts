// Un dibuix pla per ofici, a dues tintes mal registrades, com un programa imprès.
// També és el que es veu mentre carrega l'objecte en 3D, i el que queda si no hi ha WebGL.

const FORMES: Record<string, string> = {
  "bol-al-torn":
    '<path d="M12 46h96c-2 30-21 48-48 48S14 76 12 46Z"/><path d="M42 94h36v8H42z"/>',
  "cullera-tallada":
    '<g transform="rotate(-42 60 60)"><ellipse cx="60" cy="26" rx="18" ry="25"/><rect x="55.5" y="48" width="9" height="66" rx="4.5"/></g>',
  "llibreta-cosida":
    '<path fill-rule="evenodd" d="M30 14h62a3 3 0 0 1 3 3v86a3 3 0 0 1-3 3H30Zm20 20v16h32V34Z"/><path d="M22 26h8v4h-8zm0 20h8v4h-8zm0 20h8v4h-8zm0 20h8v4h-8z"/>',
  "cistell-de-vimet":
    '<path d="M20 58h80l-9 44H29Z"/><path d="M30 58C30 10 90 10 90 58" fill="none" stroke="currentColor" stroke-width="7"/>',
  "anell-de-plata":
    '<circle cx="60" cy="62" r="33" fill="none" stroke="currentColor" stroke-width="13"/>',
  "tapis-al-teler":
    '<path fill-rule="evenodd" d="M20 10h80v100H20Zm8 8v84h64V18Z"/><path d="M28 60h64v42H28z"/><path d="M36 18v42m8-42v42m8-42v42m8-42v42m8-42v42m8-42v42m8-42v42" fill="none" stroke="currentColor" stroke-width="2"/>',
};

export function glif(id: string): string {
  const f = FORMES[id] ?? "";
  return `<svg class="glif" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g class="glif-b" transform="translate(5 4)">${f}</g><g class="glif-a">${f}</g></svg>`;
}
