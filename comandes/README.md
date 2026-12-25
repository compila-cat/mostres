# Cafès Brunzit · seguiment de comandes

Mostra del servei [Aplicacions internes](https://compila.cat/serveis/aplicacions-internes/). Un torrador de cafè inventat (Cafès Brunzit, Torelló) que serveix bars, restaurants i botigues, i que fins fa poc ho portava tot al full «comandes_BO_final_3».

- **Magatzem** hi troba les comandes d'avui per ordre de sortida, i les marca com a preparades i sortides.
- **Oficina** hi troba què falta per facturar i qui ho té; es queda comandes i les marca facturades.
- **Direcció** hi troba què va tard i des de quan (calculat), i canvia qui porta cada comanda.

Tot canvi queda a l'historial (qui, què, quan, abans i després) i es pot desfer. Oficina i direcció exporten comandes i historial en CSV.

## Com funciona

- Vite + TypeScript + Preact. Sense servidor: les dades són a `src/dades.ts` i es generen respecte d'avui.
- A la mostra sempre és un matí de feina: el rellotge comença a les 10:40 d'avui i avança mentre hi ets.
- Els canvis es guarden a `localStorage` (`brunzit-comandes-v1`). Si canvia el dia, es torna a sembrar. «Restableix les dades» és a «El teu accés» i a la pantalla d'entrada.
- Rutes amb `#`: `#/avui`, `#/facturar`, `#/tard`, `#/totes`, `#/historial`, `#/abans`, `#/jo`, i `#/<vista>/<comanda>` per al detall.
- Enllaç directe a un rol: `#/com/quim`, `#/com/aina` (magatzem), `#/com/mireia`, `#/com/oriol` (oficina), `#/com/carme` (direcció).

## Desenvolupament

```
docker exec mostres-comandes-dev npm run build   # deixa el web a dist/
```

Tipografies: IBM Plex Sans i IBM Plex Mono (SIL Open Font License), servides des del mateix projecte amb `@fontsource`.
