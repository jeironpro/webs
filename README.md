# webs

Monorepo que agrupa las webs estáticas de jeironpro. En la raíz vive un **catálogo** que indexa los 82 proyectos; cada proyecto ocupa su propio subdirectorio (`web-*`) y se sirve de forma independiente como página estática. Cinco de ellas son además **sub-catálogos**: hubs con su propio índice de subproyectos (el catálogo raíz las distingue con el filtro y la insignia "Sub-catálogo").

## Estado actual

- **82 webs** y **5 sub-catálogos** publicados como sitios estáticos, sin paso de build por web.
- **107 capturas** mantenidas en el repositorio: 82 del catálogo raíz, 5 de dashboards y 20 de juegos.
- **135 entradas** en el informe de auditoría (`audit.html`): 81 webs del catálogo y 53 de los subcatálogos. Las 130 páginas pasan accesibilidad y consola, y las 135 entradas pasan las reglas de HTML, CSS y JS, sin hallazgos.
- **634 pruebas** automatizadas y comprobaciones de formato, lint, enlaces internos, datos y capturas.
- Once workflows: `ci`, `enlaces`, `capturas`, `maquetacion`, `desborde`, `diseno`, `humo-navegador`, `accesibilidad`, `auditoria`, `gta-parches` y `deploy`; este último publica el sitio en GitHub Pages excluyendo dependencias, perfiles de navegador y el ZIP grande de Git LFS.

## Catálogo

El catálogo es vanilla HTML, CSS y JavaScript (sin frameworks), con diseño definido en [docs/style-guide.md](docs/style-guide.md):

- Tarjetas por proyecto con captura, categoría, stack y estado.
- Filtros por categoría y búsqueda por título, descripción, etiquetas o stack.
- Iconos Material Symbols, sin emojis; accesible y con `prefers-reduced-motion`.
- Botón **Auditoría** en la cabecera que abre [`audit.html`](./audit.html), el
  informe de las 134 entradas con el mismo diseño del catálogo.

Abre `index.html` de la raíz (o despliega el repositorio en GitHub Pages: el catálogo queda en `https://jeironpro.github.io/webs/` y cada web en su subruta `./<id>/`).

| Proyecto                                                        | Título                         | Categoría       | Stack                        |
| --------------------------------------------------------------- | ------------------------------ | --------------- | ---------------------------- |
| [web-algoritmos](./web-algoritmos/)                             | Algoritmos de repaso           | Educación       | html, css, javascript        |
| [web-apis](./web-apis/)                                         | Apis _(sub-catálogo)_          | Referencia      | html, css, javascript        |
| [web-biblia](./web-biblia/)                                     | Biblia                         | Educación       | html, css, javascript        |
| [web-calculadora](./web-calculadora/)                           | Calculadora                    | Utilidades      | html, css, javascript        |
| [web-calculadora-edad](./web-calculadora-edad/)                 | Calculadora de edad            | Utilidades      | html, css, javascript        |
| [web-calendario](./web-calendario/)                             | Calendario                     | Utilidades      | html, css, javascript        |
| [web-calificaciones-escolares](./web-calificaciones-escolares/) | Calificaciones escolares       | Educación       | html, css, javascript        |
| [web-chuleta-css](./web-chuleta-css/)                           | Chuleta CSS                    | Referencia      | html, css, javascript        |
| [web-clima](./web-clima/)                                       | Clima                          | Utilidades      | html, css, javascript        |
| [web-codecs](./web-codecs/)                                     | Codificador Base64, URL y HTML | Utilidades      | html, css, javascript        |
| [web-codelang-quiz](./web-codelang-quiz/)                       | Codelang Quiz                  | Educación       | html, css, javascript        |
| [web-codi-wiki](./web-codi-wiki/)                               | Codi Wiki                      | Referencia      | html, css, javascript        |
| [web-codigos-http](./web-codigos-http/)                         | Codigos HTTP                   | Referencia      | html, css, javascript        |
| [web-codingbat-solutions](./web-codingbat-solutions/)           | CodingBat solutions            | Educación       | html, css, javascript        |
| [web-color-picker](./web-color-picker/)                         | Color Picker                   | Utilidades      | html, css, javascript, svg   |
| [web-contador-palabras](./web-contador-palabras/)               | Contador de palabras           | Utilidades      | html, css, javascript        |
| [web-continguts-daw](./web-continguts-daw/)                     | Continguts DAW                 | Curricular      | html, css, javascript        |
| [web-contraste-wcag](./web-contraste-wcag/)                     | Comprobador de contraste       | Utilidades      | html, css, javascript        |
| [web-conversor-universal](./web-conversor-universal/)           | Conversor universal            | Utilidades      | html, css, javascript        |
| [web-convertidor-moneda](./web-convertidor-moneda/)             | Convertidor de moneda          | Utilidades      | html, css, javascript        |
| [web-csv](./web-csv/)                                           | Visor CSV                      | Utilidades      | html, css, javascript        |
| [web-curso-dcs](./web-curso-dcs/)                               | Curso DCS                      | Curricular      | html, css, javascript        |
| [web-curso-git](./web-curso-git/)                               | Curso de Git                   | Educación       | html, css, javascript        |
| [web-curso-sql](./web-curso-sql/)                               | Curso de SQL                   | Educación       | html, css, javascript        |
| [web-curso-teclado](./web-curso-teclado/)                       | Curso de teclado               | Educación       | html, css, javascript        |
| [web-cursos-cpnl](./web-cursos-cpnl/)                           | Cursos CPNL                    | Curricular      | html, css, javascript        |
| [web-dados](./web-dados/)                                       | Dados                          | Entretenimiento | html, css, javascript        |
| [web-dashboards](./web-dashboards/)                             | Dashboards _(sub-catálogo)_    | Productividad   | html, css, javascript        |
| [web-daw](./web-daw/)                                           | Portal DAW _(sub-catálogo)_    | Curricular      | html, css, javascript        |
| [web-dicresoft](./web-dicresoft/)                               | DiCreSoft                      | Referencia      | html, css, javascript        |
| [web-diff](./web-diff/)                                         | Comparador de texto            | Utilidades      | html, css, javascript        |
| [web-diseno-sistemas](./web-diseno-sistemas/)                   | A Escala                       | Educación       | html, css, javascript        |
| [web-ejercicios-pyja](./web-ejercicios-pyja/)                   | Ejercicios PyJa                | Educación       | html, css, javascript        |
| [web-exerciness](./web-exerciness/)                             | Exerciness                     | Productividad   | html, css, javascript        |
| [web-figuras-controvertidas](./web-figuras-controvertidas/)     | Figuras controvertidas         | Referencia      | html, css, javascript        |
| [web-flashcards](./web-flashcards/)                             | Tarjetas de repaso             | Utilidades      | html, css, javascript        |
| [web-frontend](./web-frontend/)                                 | Frontend _(sub-catálogo)_      | Referencia      | html, css, javascript        |
| [web-generador-clave-secreta](./web-generador-clave-secreta/)   | Generador de clave secreta     | Generadores     | html, css, javascript        |
| [web-generador-codigo-qr](./web-generador-codigo-qr/)           | Generador de QR                | Generadores     | html, css, javascript        |
| [web-generador-contrasena](./web-generador-contrasena/)         | Generador de contrasenas       | Generadores     | html, css, javascript        |
| [web-generador-crucigramas](./web-generador-crucigramas/)       | Generador de crucigramas       | Generadores     | html, css, javascript        |
| [web-generador-cv](./web-generador-cv/)                         | Generador CV                   | Productividad   | html, css, javascript        |
| [web-generador-favicon](./web-generador-favicon/)               | Generador de favicon           | Generadores     | html, css, javascript        |
| [web-gestiona-presupuesto](./web-gestiona-presupuesto/)         | Gestiona presupuesto           | Productividad   | html, css, javascript        |
| [web-guia-gta-vi](./web-guia-gta-vi/)                           | Guía GTA VI                    | Entretenimiento | html, css, javascript        |
| [web-habitos](./web-habitos/)                                   | Hábitos                        | Productividad   | html, css, javascript        |
| [web-hashes-contrasenas](./web-hashes-contrasenas/)             | Hashes y contraseñas           | Utilidades      | html, css, javascript        |
| [web-histlombia](./web-histlombia/)                             | HISTLOMBIA                     | Referencia      | html, css, javascript        |
| [web-http](./web-http/)                                         | Cliente HTTP                   | Utilidades      | html, css, javascript        |
| [web-instruccion-login-google](./web-instruccion-login-google/) | Login con Google               | Educación       | html, css, javascript        |
| [web-javarcises](./web-javarcises/)                             | Javarcises                     | Educación       | html, css, javascript        |
| [web-json-yaml](./web-json-yaml/)                               | Formateador JSON y YAML        | Utilidades      | html, css, javascript        |
| [web-juegos](./web-juegos/)                                     | Juegos _(sub-catálogo)_        | Entretenimiento | html, css, javascript, three |
| [web-lector-archivo](./web-lector-archivo/)                     | Lector de archivos             | Utilidades      | html, css, javascript        |
| [web-lexaro](./web-lexaro/)                                     | Lexaro                         | Productividad   | html, css, javascript, svg   |
| [web-mandala](./web-mandala/)                                   | Mandala                        | Entretenimiento | html, css, javascript, svg   |
| [web-marcadores](./web-marcadores/)                             | Marcadores                     | Utilidades      | html, css, javascript        |
| [web-markdown](./web-markdown/)                                 | Editor de Markdown             | Utilidades      | html, css, javascript        |
| [web-mecanografia](./web-mecanografia/)                         | Test de mecanografia           | Educación       | html, css, javascript        |
| [web-narcopedia](./web-narcopedia/)                             | Narcopedia                     | Entretenimiento | html, css, javascript        |
| [web-naruto](./web-naruto/)                                     | Naruto                         | Entretenimiento | html, css, javascript        |
| [web-oracle-academy-dpsql](./web-oracle-academy-dpsql/)         | Oracle Academy DPSQL           | Curricular      | html, css, javascript        |
| [web-paises-visitados](./web-paises-visitados/)                 | Paises visitados               | Entretenimiento | html, css, javascript, svg   |
| [web-plan-examenes](./web-plan-examenes/)                       | Plan de examenes               | Curricular      | html, css, javascript        |
| [web-pokemon](./web-pokemon/)                                   | Pokemon                        | Entretenimiento | html, css, javascript        |
| [web-pomodoro](./web-pomodoro/)                                 | Pomodoro                       | Productividad   | html, css, javascript        |
| [web-porcentaje-anual](./web-porcentaje-anual/)                 | Porcentaje anual               | Utilidades      | html, css, javascript        |
| [web-programmer-day](./web-programmer-day/)                     | Programmer Day                 | Entretenimiento | html, css, javascript, three |
| [web-pythoncises](./web-pythoncises/)                           | Pythoncises                    | Educación       | html, css, javascript        |
| [web-query-lab](./web-query-lab/)                               | Query Lab                      | Educación       | html, css, javascript        |
| [web-redimensiona-imagen](./web-redimensiona-imagen/)           | Redimensiona imagen            | Utilidades      | html, css, javascript        |
| [web-refprog](./web-refprog/)                                   | RefProg                        | Referencia      | html, css, javascript, svg   |
| [web-regex-tester](./web-regex-tester/)                         | Probador de regex              | Utilidades      | html, css, javascript        |
| [web-reloj](./web-reloj/)                                       | Reloj                          | Entretenimiento | html, css, javascript, three |
| [web-reproductor-musica](./web-reproductor-musica/)             | Reproductor de musica          | Entretenimiento | html, css, javascript        |
| [web-ruleta](./web-ruleta/)                                     | Ruleta                         | Entretenimiento | html, css, javascript, svg   |
| [web-sql](./web-sql/)                                           | Taller SQL                     | Utilidades      | html, css, javascript        |
| [web-tests-daw](./web-tests-daw/)                               | Tests DAW                      | Curricular      | html, css, javascript        |
| [web-the-professor](./web-the-professor/)                       | The Professor                  | Educación       | html, css, javascript        |
| [web-timestamp](./web-timestamp/)                               | Conversor de marcas de tiempo  | Utilidades      | html, css, javascript        |
| [web-trigonometria](./web-trigonometria/)                       | Círculo trigonométrico         | Educación       | html, css, javascript, svg   |
| [web-votacion](./web-votacion/)                                 | La Papeleta                    | Entretenimiento | html, css, javascript        |

Las 5 webs marcadas _(sub-catálogo)_ son hubs con catálogo propio: `web-apis` (5 APIs Python descargables), `web-dashboards` (5 dashboards), `web-daw` (7 sub-webs de DAW1 y DAW2), `web-frontend` (16 componentes) y `web-juegos` (20 juegos). Se filtran con el botón "Sub-catálogo" del catálogo raíz.

## Datos del catálogo

La fuente de verdad es `projects.yml` en la raíz. Los artefactos se regeneran con comandos npm:

- `npm run auditoria:informe:check` genera la página y falla si no coincide con la versionada; el workflow `auditoria` lo pasa en cada PR.
- `npm run auditoria:informe` regenera [`audit.html`](./audit.html): abre cada página con Chrome headless, aplica los checks del repositorio y escribe la tabla de las 134 entradas (catálogo y subcatálogos).
- `npm run data:build` valida el esquema y genera `assets/projects.json` (datos ordenados que consume el catálogo).
- `npm run data:screenshots` captura las 81 webs en `assets/screenshots/*.webp` (Chrome headless sobre un servidor local); con ids detrás (`npm run data:screenshots -- web-apis`) regenera solo esas.
- `npm run capturas:check` falla si una captura está desfasada (incluidos cambios en sus CSS/JS locales), falta o está vacía, usando el manifiesto y las fechas de git; el workflow `capturas` lo trata como bloqueante.
- `npm run maquetacion:check` mide la caja de cada elemento a 390 px y a 1280 px en las 81 webs, en la rama y en el commit base a la vez, y falla si algo se mueve más de 1 px. Las dos medidas se hacen en la misma máquina, así que las fuentes no alteran el resultado; bloquea los recursos externos, para las animaciones y fija el azar y el reloj antes de medir. Cada arranque del navegador mide 6 webs en paralelo, así que la pasada completa tarda alrededor de un minuto en local. Con ids detrás (`npm run maquetacion:check -- web-csv`) mide solo esas webs. Si el cambio de maqueta es intencionado, `npm run maquetacion:declarar -- web-csv` escribe `assets/maquetacion/web-csv.json` con la huella de la web y el commit base: el check acepta el movimiento solo si la huella coincide y el base es el mismo. El workflow `maquetacion` lo trata como bloqueante.
- `npm run desborde:check` mide las 81 webs a 320, 390, 768 y 1280 px en Chrome headless y falla si la página saca **barra horizontal** o si una **caja se sale por la derecha**. No marca las cajas que viven dentro de un contenedor con scroll propio (el `pre` de código, una tabla ancha) ni los menús que esperan fuera de la pantalla a que se pulse un botón. Con ids detrás (`npm run desborde:check -- web-csv`) mide solo esas webs. El workflow `desborde` lo trata como bloqueante.
- `npm run diseno:check` compara las 81 webs del catálogo por **esqueleto de página**, **clases** y **fuentes** y falla si dos comparten diseño. El puntaje pesa un 50 % el esqueleto de etiquetas (con la primera clase de los elementos estructurales), un 30 % las clases del HTML y del JS y un 20 % las familias de Google Fonts; falla a partir de 0,70, o antes si el esqueleto llega a 0,90 o las clases a 0,75. No arranca Chrome y tarda menos de un segundo. Con ids detrás (`npm run diseno:check -- web-csv`) compara solo esas webs. El workflow `diseno` lo trata como bloqueante.
- `npm run estandares:check` revisa los estándares comunes de las 81 webs y del índice raíz: favicon propio enlazado y existente y usado también como logo cuando la cabecera muestra un logo, Material Symbols de Google Fonts, footer obligatorio con el aviso exacto «© Todos los derechos reservados … - JeironPro» y año dinámico desde JavaScript, y skeleton. Con ids detrás (`npm run estandares:check -- web-csv`) revisa solo esas webs. CI lo pasa como paso del workflow `ci`.
- `npm test` valida integridad de datos, esquema y generador, y ejecuta un test de humo por web: que carga en jsdom, que tiene `<main>`, `<h1>` y título, y que no suelta errores de consola.
- `npm run humo:navegador` carga las 81 webs en Chrome headless con sus scripts reales (jsdom no ejecuta los ficheros externos) y falla si la consola da errores, si una excepción se escapa, si una promesa queda rechazada o si una petición al propio servidor devuelve 404 (un CSS, una imagen o un script que falta; así se ve un CSS ausente, porque Chrome no avisa de eso en el `<link>`). Bloquea los hosts externos: las fuentes y los CDN de fuera no cuentan. Con ids detrás (`npm run humo:navegador -- web-csv`) prueba solo esas webs. El workflow `humo-navegador` lo trata como bloqueante.
- `npm run accesibilidad:check` carga las 129 webs con página (81 del catálogo y 48 de los subcatálogos) en Chrome headless y falla si una página no tiene **un solo `h1`** (sin contar los que van dentro de contenido renderizado marcado con `data-documento`, como la vista previa de Markdown, que trae su propia estructura), si una **imagen no tiene `alt`**, si un **control no tiene nombre accesible** (etiqueta, `aria-label`, texto o `title`) o si el **texto no llega al contraste mínimo**: 4.5:1, y 3:1 en texto grande (desde 24 px, o 18.66 px en negrita). Mide el color de texto y el fondo reales de las hojas de estilo, subiendo por los padres hasta un fondo opaco; si detrás hay una imagen o un degradado, no lo cuenta. Bloquea los hosts externos y las APIs 3D (WebGL y WebGPU): la revisión es del DOM y los estilos, así que una máquina sin GPU no se cuelga dibujando en software, y las webs con Three.js muestran su aviso de respaldo. Agrupa el aviso por clase, así que 300 tarjetas iguales son un solo hallazgo. Con ids detrás (`npm run accesibilidad:check -- web-csv`) revisa solo esas webs. El workflow `accesibilidad` lo trata como bloqueante.

## Añadir una nueva web

1. **Crea la carpeta** en la raíz con el identificador `web-<slug>` (`web-*` es el prefijo convenido; solo minúsculas y guiones). La web tiene que tener **diseño y estructura propios**: no puede repetir el esqueleto, la paleta ni la tipografía de otra web del catálogo ni el índice raíz (ver [Una web, un diseño](CONTRIBUTING.md#una-web-un-diseño)). Además necesita un **favicon propio** que se use también como **logo** cuando la cabecera muestre logo, **Material Symbols** de Google Fonts, **skeleton** de carga y un **footer obligatorio** con el texto exacto **«© Todos los derechos reservados <año> - JeironPro»** y el año puesto desde JS (`npm run estandares:check`).

2. **Deja la web lista para servir**. Todo se publica tal cual desde su subdirectorio, sin compilación en CI:

   - HTML/CSS/JS plano: `index.html` y sus assets en `web-<slug>/`, con rutas relativas.
   - Subproyectos de un hub: el HTML, CSS, JS y assets ya compilados viven en su carpeta; no se usan `index.src.html` ni builds por web.
   - Dependencias de terceros: se vendorizan dentro de la web (Three.js, jsPDF, etc.) y se referencian con rutas relativas.

   GitHub Pages no reescribe rutas internas: si una web necesita navegación propia, debe resolverla con archivos reales o con su propio fallback.

3. **Añade la entrada en `projects.yml`** respetando el orden alfabético por `id` y el esquema de las webs existentes:

   | Campo         | Regla                                                                                                                                       |
   | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
   | `id`          | Igual al nombre de la carpeta (`web-<slug>`).                                                                                               |
   | `titulo`      | Título visible en el catálogo.                                                                                                              |
   | `descripcion` | Entre 10 y 240 caracteres, descriptiva y sin acentos.                                                                                       |
   | `motivo`      | Frase de 20 a 200 caracteres que justifica la web en el catálogo; no repite la descripción. Los cinco filtros están en la sección anterior. |
   | `url`         | El subpath relativo `./<id>/`.                                                                                                              |
   | `repo`        | Enlace a la carpeta en `main` del monorepo.                                                                                                 |
   | `screenshot`  | Ruta de la captura en `assets/screenshots/<id>.webp`.                                                                                       |
   | `stack`       | Raíces permitidas: html, css, javascript, typescript, react, vite, tailwind, gsap, three, svg, python, sphinx, myst.                        |
   | `categorias`  | Una o más de: utilidades, generadores, educacion, entretenimiento, productividad, referencia, curricular.                                   |
   | `tags`        | Lista de etiquetas en minúsculas y espacios (sin acentos ni guiones).                                                                       |
   | `estado`      | `live`, `pendiente` o `externo`.                                                                                                            |
   | `subcatalogo` | Booleano opcional (`true` solo si la web es un hub con sub-catálogo propio).                                                                |
   | `destacado`   | Booleano (`true` solo para piezas destacadas).                                                                                              |

4. **Regenera datos y capturas**, y verifica que todo cuadra:

   ```sh
   npm run data:screenshots -- --force  # regenera las 81 capturas del catálogo
   npm run data:screenshots -- web-apis # regenera solo una
   npm run capturas:check               # falla si hay capturas desfasadas o ausentes
   npm run data:build
   npm test
   ```

   Comprueba además que la web responde en su subruta con un servidor local (`python3 -m http.server` sobre la raíz del monorepo) y que el catálogo la muestra.

5. **Confirma y publica**: todo se commitea en `main`; el workflow de CI valida formato, lint, auditoría de reglas, tests y la sincronización de datos, y el workflow de `deploy` copia el repositorio y despliega el sitio a GitHub Pages. La web queda visible en `https://jeironpro.github.io/webs/<id>/`. Si la carpeta no tiene su entrada en `projects.yml`, las validaciones fallan: el dataset y las carpetas locales deben estar en sintonía.

### Criterio para sumar otra web

El catálogo crece por valor, no por número. Antes de crear la carpeta, la web propuesta debe pasar los cinco filtros:

1. **Uso repetido**: la usarías más de una vez, tú o alguien que la necesite.
2. **Mejor aquí que fuera**: no hay una herramienta pública que ya lo resuelva mejor.
3. **No duplica**: no repite lo que ya hace otra web del catálogo con otro acabado.
4. **Se mantiene sola**: no depende de una API con clave, de un servicio de pago ni de un build en CI.
5. **Cabe en el catálogo**: tiene una categoría clara y se explica en el título y en una línea de descripción.

El orden también cuenta: antes de sumar otra web a una categoría con más de 15, añade una a las que tienen menos de 7. Así el catálogo se equilibra y no se llena solo de utilidades.

## Desarrollo

Requisito: Node 24 (ver `.nvmrc`).

```sh
npm install
npm run data:build
npm test
npm run lint
npm run format:check
npm run audit:rules -- --fail
npm run links:check
npm run capturas:check
npm run maquetacion:check
npm run desborde:check
npm run diseno:check
npm run estandares:check
npm run humo:navegador
npm run accesibilidad:check
```

`pre-commit` se instala con `pre-commit install`; todas las webs `web-*` se lintan y formatean. Solo quedan fuera las dependencias de terceros en `vendor/` y los binarios de `assets/`.

Todas las webs son estáticas: no hay `yarn dev` ni build por app. Para probar una web, sirve la raíz con `python3 -m http.server` y abre `http://127.0.0.1:8000/<id>/`; el despliegue copia el árbol a GitHub Pages en cada push a `main` (`.github/workflows/deploy.yml`), excluyendo `node_modules`/`dist`, perfiles `.rea` y el instalador `datamodeler_*.zip`. Ese ZIP pesa más de 300 MB y se sirve con Git LFS: el deploy solo publica un puntero, así que el catálogo enlaza la descarga real mediante `media.githubusercontent.com`.

## Licencia

Este proyecto está bajo la licencia **MIT**.
Consulta el archivo [LICENSE](LICENSE) para más detalles.
