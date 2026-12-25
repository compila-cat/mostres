# Deu Dits · mostra de «Zero to MVP»

Primera versió d'un web inventat de reserves de tallers d'artesania. Fa el que el servei
[Zero to MVP](https://compila.cat/serveis/zero-to-mvp/) posa a la pila «Hi entra» i res més:
veure els tallers i les places lliures, reservar i pagar (simulat), i rebre la confirmació
(una previsualització del correu). La vista «Què hem deixat fora» ensenya les altres dues piles.

- Vite + TypeScript, sense framework. three.js només per a la peça de cada taller, carregat a part.
- Rutes amb `#`: `#/`, `#/taller/<id>[/<dia>]`, `#/reserva/<id>/<dia>/<places>`, `#/feta/<ref>`, `#/reserves`, `#/fora`.
- Les dates es calculen a partir d'avui (`src/dades.ts`). Les reserves es desen a `localStorage`
  (`deudits:v1`) i s'esborren amb «Restableix la mostra».
- Tipografia: Bricolage Grotesque (SIL OFL), servida des del mateix projecte amb `@fontsource-variable`.

```
npm ci && npm run build   # deixa el web a dist/
```
