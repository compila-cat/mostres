# Mostres de Compila

Tres webs de mostra, només de frontend, enllaçades des del portfoli de [compila.cat](https://compila.cat/portfoli/). Els negocis i les dades són inventats.

| Carpeta | Mostra | Servei que ensenya |
| --- | --- | --- |
| `centre/` | Web d'un centre amb activitats i preus | [Pàgines web](https://compila.cat/serveis/pagines-web/) |
| `comandes/` | Eina interna de seguiment de comandes | [Aplicacions internes](https://compila.cat/serveis/aplicacions-internes/) |
| `tallers/` | Primera versió d'un web de reserves de tallers | [Zero to MVP](https://compila.cat/serveis/zero-to-mvp/) |

## Regles comunes

Cada carpeta és un projecte independent. No comparteixen codi ni dependències.

- `npm ci && npm run build` deixa el web a `<carpeta>/dist/`, amb un `index.html` a l'arrel.
- Totes les adreces dels fitxers són **relatives** (a Vite, `base: "./"`). El web ha de funcionar igual a `https://compila-cat.github.io/mostres/<carpeta>/` que en un subdomini. Si hi ha més d'una vista, es navega amb `#` o amb pàgines HTML reals, mai amb rutes que demanin configurar el servidor.
- Cap petició a tercers: tipografies i imatges dins del projecte, sense analítica ni galetes. Les dades que canvia el visitant es guarden al navegador (`localStorage`) i es poden restablir.
- Text en català, tractant de «tu».
- A dalt de tot hi va la barra de `_comu/barra.html`, copiada tal qual. És l'únic element amb la marca de Compila: la resta té la marca del negoci inventat.
- Ha de funcionar amb teclat i lector de pantalla, respectar `prefers-reduced-motion` i tenir una alternativa quan no hi ha WebGL.

## Desenvolupament

A la màquina on es fa no hi ha Node: cada mostra corre en un contenidor de Docker, amb `node_modules` en un volum.

| Mostra | Contenidor | Adreça |
| --- | --- | --- |
| `centre/` | `mostres-centre-dev` | http://localhost:4341 |
| `comandes/` | `mostres-comandes-dev` | http://localhost:4342 |
| `tallers/` | `mostres-tallers-dev` | http://localhost:4343 |

## Publicació

`.github/workflows/deploy.yml` construeix les tres carpetes i les publica a GitHub Pages, cadascuna a la seva subcarpeta, amb `index.html` com a portada.
