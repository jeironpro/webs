# HISTLOMBIA

Archivo documental web sobre la Colombia de 1949 a 2020 y el ascenso y la caída del Cartel de
Medellín: de los inicios de Pablo Escobar (Rionegro, 1949) a la muerte de su sicario Jhon Jairo
Velásquez, «Popeye» (Bogotá, 2020), con el contexto político, las víctimas y los demás
protagonistas de la época. Hecho con **HTML, CSS y JavaScript vanilla**, sin frameworks ni
dependencias en tiempo de ejecución.

## Contenido

- Portada con parallax por capas, bandera de Colombia semiquemada (logo y favicon en SVG) y
  cinta de hitos.
- **El expediente**: contexto, nota sobre el contenido y cifras clave con contadores animados.
- **Cronología**: 62 hitos (1949-2020) filtrables por Escobar, Popeye, violencia, Estado,
  contexto, organizaciones y memoria.
- **El ascenso**: perfil de Pablo Escobar y cifras de Forbes.
- **Los años del terror**: principales atentados y magnicidios, con cifras y sus discrepancias.
- **La época**: contexto histórico de 1949 a 2020 y fichas de los otros protagonistas (Rodríguez
  Gacha, Lehder, los Ochoa, Galán, Lara Bonilla, Cano, Diana Turbay y Fidel Castaño).
- **Carteles y organizaciones**: fichas documentadas del Cartel de Cali, el Cartel del Norte del
  Valle, el Cartel de la Costa, Los Extraditables, el MAS, Los Pepes, la Oficina de Envigado, las
  AUC, el Clan Úsuga / Clan del Golfo, el Cartel de Bogotá, Los Rastrojos, Los Machos, el EPL,
  el ERPAC, Los Paisas, las Águilas Negras, Los Urabeños, Los Priscos y el Cartel de los Sapos
  (apodo del Norte del Valle). Incluye una **cronología comparada** con fechas de fundación,
  jefes, disolución, muertes principales y fuente verificada por organización.
- **Popeye**: biografía, confesiones, ruta cronológica y citas.
- **El último día**: la muerte de Escobar y las tres versiones sobre el disparo fatal.
- **Archivo vivo**: prensa, entrevistas reales enlazadas a su medio original, libros, series,
  memoria y fuentes consultadas.
- **Láminas**: doce ilustraciones vectoriales originales con visor ampliado (`dialog`), entre ellas Cartel de los Sapos, Los Priscos y Los Urabeños.
- **Retratos**: 45 fotografías reales de personajes y víctimas de la época, con fuente y licencia verificables (dominio público institucional o Creative Commons con autor), crédito y enlace a Wikimedia Commons; se abren en el visor ampliado. Se excluyeron las imágenes de procedencia dudosa. Cuando solo hay un busto público disponible o la única foto abierta es de baja resolución, se indica en la ficha.
- **Víctimas**: directorio documentado de magnicidios y asesinatos de ministros, procuradores, magistrados, jueces, fiscales, periodistas y políticos entre 1980 y 1992, con fuente por caso.
- **Memoria**: cierre y llamado a recordar a las víctimas.

## Estructura

```
index.html               Página única (HTML semántico, accesible)
css/styles.css           Tokens, componentes BEM y media queries mobile-first
js/main.js               Punto de entrada (ES Modules)
js/modules/              Parallax, reveal, contadores, cronología, lightbox, nav, ticker, utils, filtro
assets/img/              Logo/favicon SVG y seis láminas SVG originales
docs/style-guide.md      Libro de estilo (paleta, tipografía, espaciado, componentes)
tests/web-histlombia/    Pruebas automatizadas con Vitest (desde la raíz de webs)
```

## Decisiones editoriales

- Las **láminas** son ilustraciones vectoriales originales creadas para el proyecto; no son
  fotografías reales y así se indica en la interfaz.
- Las cifras en disputa (víctimas de Avianca 203, atentado al DAS, fortuna según Forbes, número
  de homicidios confesados por Popeye) se presentan con rango y fuente.
- La fecha de muerte de Popeye es el **6 de febrero de 2020** (no el 2 de enero, error frecuente).

## Desarrollo

````bash
Las pruebas y los checks viven en la raíz del monorepo `webs`. Desde allí:

```bash
npm test                                  # pruebas (incluye tests/web-histlombia)
npm run lint                              # ESLint
npm run format:check                      # Prettier
npm run audit:rules -- --web web-histlombia
python3 -m http.server 8000               # abre http://127.0.0.1:8000/web-histlombia/
````

```

## Reglas del proyecto

- Libro de estilo en `docs/style-guide.md`; tokens centralizados en `:root`.
- CSS mobile-first con `min-width`, BEM, sin `!important`.
- JS con ES Modules, `const`/`let`, igualdad estricta y sin `innerHTML` ni inyección de HTML.
- Iconos con Material Symbols; sin emojis en la interfaz ni en el código.
- Comentarios en castellano.

## 📜 Licencia

© Todos los derechos reservados - Jeironpro. El pie de página muestra el año actual de forma
dinámica. Consulta el archivo [LICENSE](../LICENSE) para más detalles.
```
