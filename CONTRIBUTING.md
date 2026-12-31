# Cómo contribuir

Este repositorio es un monorepo de webs estáticas: el catálogo de la raíz y una carpeta `web-<slug>` por proyecto. No hay build por web: el HTML, el CSS y el JS se publican tal cual desde su carpeta.

## Antes de empezar

Requisito: Node 24 (ver `.nvmrc`) y Chrome o Chromium en la máquina, porque los checks de maquetación, humo y accesibilidad abren un navegador headless.

```sh
npm install
pre-commit install
```

## Añadir una web

1. **Crea la carpeta** `web-<slug>` en la raíz. Solo minúsculas y guiones. Debe tener su `index.html` y usar rutas relativas, porque cada web se sirve desde su subruta.
2. **Vendoriza las dependencias** de terceros dentro de la web (`vendor/`, `assets/`) y referéncialas con rutas relativas. GitHub Pages no reescribe rutas internas.
3. **Añade la entrada en `projects.yml`** en orden alfabético por `id`. Los campos y sus reglas están en la tabla de [README.md](README.md#añadir-una-nueva-web).
4. **Regenera los datos y la captura**:

   ```sh
   npm run data:build
   npm run data:screenshots -- web-<slug>
   ```

5. **Pasa los checks** de la lista de abajo.

## Una web, un diseño

El catálogo no es una plantilla repetida: cada web tiene que tener su propia identidad. **Ninguna web puede compartir el diseño ni la estructura de otra**. Cambiar textos, colores o el icono no basta.

Cuenta como repetición:

- **La estructura**: el mismo esqueleto de página (`header` + `main` + `footer` con las mismas secciones y la misma rejilla). Si dos webs se ordenan igual, es la misma web.
- **El diseño**: la misma hoja de tokens, la misma paleta o la misma pareja tipográfica que otra web. No copies `tokens.css` de otra carpeta.
- **El código**: se puede reutilizar una técnica suelta (un `<dialog>`, un canvas, una rejilla), nunca un bloque de maquetación completo.

Antes de dar una web por buena, compara su `index.html` y su CSS con los del catálogo: si el esqueleto y las fuentes coinciden con otra, rehazla.

El check `npm run diseno:check` lo vigila en las 79 webs del catálogo, y además compara los cinco sub-catálogos con el índice raíz para que no repitan su diseño. Calcula un puntaje con el peso de cada medida (0,5 del esqueleto de página, 0,3 de las clases del HTML y del JS y 0,2 de las fuentes) y falla a partir de 0,70, o antes si el esqueleto llega a 0,90 o las clases a 0,75. Copiar la estructura y las clases de otra web, aunque cambien los textos o la tipografía, no pasa.

## Estándares comunes

Todas las webs cumplen estos mínimos, y `npm run estandares:check` falla si alguna se queda atrás:

- **Favicon propio y logo**: un `<link rel="icon">` que apunte a un fichero existente de la web y que sea representativo de su diseño. Si la web muestra un logo gráfico en la cabecera (`<header>` o `<nav>`), ese logo tiene que ser el mismo fichero del favicon.
- **Iconos de Google Fonts**: la familia `Material Symbols` cargada desde Google Fonts y **todos los iconos salen de ahí**. No vale dibujar el icono con un `<svg>` propio, usar un emoji o un símbolo como `↗` en el texto ni meter una imagen propia de icono; un gráfico con su rol (`role="img"` y `aria-label`) sí se permite. El favicon y el logo de la cabecera siguen siendo los usuales.
- **Footer obligatorio**: todas las webs llevan `<footer>` con el texto exacto `© Todos los derechos reservados <span data-year>2026</span> - JeironPro`, con el año actualizado siempre desde JavaScript con `getFullYear` (en un script de la página o del módulo JS).
- **Skeleton**: la página declara un skeleton de carga (`data-esqueleto-carga`) que se quita al terminar de cargar.

Cada web tiene el texto justo: no repite la misma idea en varias secciones ni añade párrafos decorativos que no aporten.

## Cambiar una web

- **HTML, CSS o JS**: haz el cambio en la carpeta de la web. Si cambia el CSS o el JS, la captura queda desfasada y `capturas:check` pide regenerarla:

  ```sh
  npm run data:screenshots -- --force web-<slug>
  ```

- **Maqueta**: `maquetacion:check` mide la caja de cada elemento a 390 px y a 1280 px y falla si algo se mueve más de 1 px respecto a `main`. Un cambio de color o de texto no lo mueve; uno de márgenes, tamaños o estructura sí. Es a propósito: evita que una web se rompa sin que nadie lo vea. Si el cambio es intencionado (por ejemplo, arreglar un desbordamiento), declara la maqueta nueva con `npm run maquetacion:declarar -- web-<slug>`: escribe `assets/maquetacion/<web>.json` con la huella de sus ficheros y el commit base. El check acepta el movimiento solo si esa huella coincide, y el fichero deja de aplicarse cuando el cambio entra en `main`.
- **Una web nueva en un PR**: si no existe en la rama base, el check avisa y no la compara.
- **Varias webs**: si tocas una pieza compartida, cambia solo lo necesario y regenera las capturas de todas las webs afectadas.

## Reglas del código

`npm run audit:rules -- --fail` revisa el HTML, el CSS y el JS versionados. Lo que no se permite:

| Regla                     | Qué evita                                                      |
| ------------------------- | -------------------------------------------------------------- |
| `html-lang`               | Un documento sin `<html lang>`.                                |
| `html-charset`            | Un documento sin `<meta charset>`.                             |
| `html-viewport`           | Un documento sin `<meta name="viewport">`.                     |
| `html-title`              | Un documento sin `<title>`.                                    |
| `html-img-alt`            | Un `<img>` sin `alt` (vacío si es decorativa).                 |
| `html-control-label`      | Un campo sin `label` ni `aria-label`.                          |
| `html-div-interactivo`    | Un `div` o `span` con manejador en vez de un botón nativo.     |
| `css-important`           | `!important`.                                                  |
| `css-media-max`           | `max-width` en media queries: el CSS es mobile-first.          |
| `css-hex-suelto`          | Un color hex fuera de `:root`: usa un token.                   |
| `css-cero-sin-unidad`     | Un `0` sin unidad dentro de `calc()`: el navegador lo ignora.  |
| `css-reinicio-incompleto` | Un reinicio de `box-sizing` que no cubre las etiquetas usadas. |
| `js-innerhtml`            | `innerHTML`, `outerHTML` o `insertAdjacentHTML`.               |
| `js-var`                  | `var`: usa `const` o `let`.                                    |
| `js-igualdad`             | `==` y `!=`: usa `===` y `!==`.                                |
| `js-then`                 | Cadenas `.then()`: usa `async`/`await`.                        |
| `js-require`              | `require()`: usa `import`.                                     |

Las dependencias de terceros y el CSS generado (Tailwind, bundles, salidas de Sphinx) quedan fuera de la auditoría.

## Checks antes del PR

Todos deben pasar en local antes de abrir el PR. CI vuelve a pasarlos.

| Comando                         | Qué comprueba                                                                                                                                 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run audit:rules -- --fail` | Las reglas de la tabla anterior. Sale con código 1 si hay algún hallazgo.                                                                     |
| `npm run estandares:check`      | Favicon propio usado como logo de cabecera, Material Symbols, footer obligatorio con año dinámico y skeleton en las 79 webs y el índice raíz. |
| `npm run capturas:check`        | Que cada captura existe, no está vacía y no está desfasada respecto al HTML, el CSS y el JS locales.                                          |
| `npm run maquetacion:check`     | Que la caja de cada elemento a 390 px y 1280 px no se mueve más de 1 px respecto a `main`.                                                    |
| `npm run desborde:check`        | Que ninguna web saca barra horizontal ni tiene cajas fuera de la pantalla a 320, 390, 768 y 1280 px.                                          |
| `npm run diseno:check`          | Que ninguna pareja de webs del catálogo comparte esqueleto de página, clases ni fuentes.                                                      |
| `npm run maquetacion:declarar`  | Declara en `assets/maquetacion/` la maqueta nueva de las webs con un cambio intencionado.                                                     |
| `npm run humo:navegador`        | Que cada web carga en Chrome con sus scripts, sin errores de consola, excepciones, promesas rechazadas ni peticiones locales con 404.         |
| `npm test`                      | Integridad de datos, esquema del catálogo, generador y un humo por web en jsdom.                                                              |
| `npm run lint`                  | ESLint sobre el HTML, el CSS y el JS propios.                                                                                                 |
| `npm run format:check`          | Prettier sobre todo el repositorio.                                                                                                           |

```sh
npm run audit:rules -- --fail &&
npm run estandares:check &&
npm run capturas:check &&
npm run maquetacion:check &&
npm run desborde:check &&
npm run diseno:check &&
npm run humo:navegador &&
npm test &&
npm run lint &&
npm run format:check
```

Si algo falla:

- **Formato**: `npm run format` y vuelve a pasar `format:check`.
- **Capturas desfasadas**: `npm run data:screenshots -- --force web-<slug>`.
- **Maqueta movida**: revisa el cambio. Si no es intencionado, corrige el CSS. Si lo es, declara la maqueta nueva con `npm run maquetacion:declarar -- web-<slug>` y commitea `assets/maquetacion/*.json`: el check acepta el movimiento, pero solo mientras la huella de la web coincida, y deja de aplicarlo cuando el cambio entra en `main`.
- **Desbordamiento horizontal**: la web saca barra a lo ancho o una caja se sale por la derecha a 320 px (casi siempre). Corrige el CSS: `min-width: 0` en el hijo flexible, `minmax(min(<rem>, 100%), 1fr)` en la rejilla, `flex-wrap: wrap` en la fila de botones y `overflow-x: auto` en lo que deba desplazarse. Si la maqueta se mueve, declara la nueva con `npm run maquetacion:declarar -- web-<slug>` y regenera la captura.
- **Diseño repetido**: `npm run diseno:check` señala las dos webs (o el sub-catálogo y el índice raíz) y sus tres medidas. Cambia el esqueleto, las clases o las fuentes de una de ellas; no basta con tocar textos, colores o el icono.
- **Estándar incumplido**: `npm run estandares:check` indica la web y qué falta (favicon, logo de cabecera que no es el favicon, Material Symbols, footer obligatorio con año dinámico o skeleton).
- **404**: falta un fichero local, normalmente un CSS, una imagen o un script mal referenciado.

CI también pasa `npm run links:check`, `npm run accesibilidad:check` y comprueba que `assets/projects.json` está sincronizado con `projects.yml`. Conviene lanzarlos si tocas enlaces, colores, textos o el catálogo.

Para revisar todas las webs a la vez, `npm run auditoria:informe` regenera
`audit.html` en la raíz: el informe de las 132 entradas (catálogo y subcatálogos)
con el mismo diseño del catálogo. CI pasa `npm run auditoria:informe:check`, que
falla si la página versionada no coincide con la que se genera.

## Flujo del PR

1. Crea una rama desde `main`: `git switch -c <tema>`.
2. Haz el cambio y pasa los checks en local.
3. Abre el PR y espera a que los checks de CI estén en verde. `main` está protegida: no se fusiona nada en rojo.
4. Fusiona con squash y borra la rama. El título del PR es el mensaje del commit.
