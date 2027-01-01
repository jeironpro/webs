# Proyectos de `webs`

Monorepositorio con **81 webs** y **5 sub-catálogos** (53 subwebs en total), publicadas en GitHub Pages:
<https://jeironpro.github.io/webs/>. El catálogo de la portada se genera desde `projects.yml`.

Todas son HTML/CSS/JS estático y se publican tal cual. `web-generador-cv` y
`web-programmer-day` incluyen sus dependencias de PDF y 3D vendorizadas, y
`web-reloj` conserva el bundle de Three.js, así que el despliegue no compila
ninguna web.

## Estado actual

- **80 webs** en la raíz y **5 sub-catálogos**: `web-apis`, `web-dashboards`, `web-daw`, `web-frontend` y `web-juegos`.
- **53 subwebs**: 5 APIs, 5 dashboards, 7 subportales DAW, 16 componentes de frontend y 20 juegos.
- **134 entradas** en el informe de auditoría (`audit.html`): las 81 webs del catálogo y las 53 de los subcatálogos; las 129 páginas pasan accesibilidad y consola, y las 134 entradas pasan las reglas de HTML, CSS y JS sin hallazgos.
- **629 pruebas** automatizadas en `tests/`.
- **11 workflows** en `.github/workflows/`: `ci`, `enlaces`, `capturas`, `maquetacion`, `desborde`, `diseno`, `humo-navegador`, `accesibilidad`, `auditoria`, `gta-parches` y `deploy`.

## Cómo se publica

- El workflow `.github/workflows/deploy.yml` corre en cada push a `main`.
- Ensambla el sitio con todo el repositorio, sin pasos de compilación por web.
- Cada web queda servida en `https://jeironpro.github.io/webs/<id>/`.

## Convenciones

- Cada web vive en `web-<slug>/` con su `index.html`, estilos, scripts y `README.md`.
- Los metadatos (título, descripción, categoría, captura, estado, sub-catálogo) se declaran en `projects.yml`;
  `npm run data:build` regenera `assets/projects.json`.
- Cada web tiene su propia captura en `assets/screenshots/<id>.webp`; las subwebs de dashboards y juegos guardan las suyas dentro de su hub.
- `npm run links:check` valida los enlaces internos contra los ficheros versionados.
- `npm run diseno:check` impide que dos webs compartan esqueleto, clases o fuentes.
- `npm run estandares:check` revisa favicon propio, Material Symbols, footer con año dinámico y skeleton.
- `npm run capturas:check`, `npm run maquetacion:check`, `npm run desborde:check`, `npm run humo:navegador` y `npm run accesibilidad:check` cubren capturas, maqueta, desbordamiento, consola y accesibilidad.
- `npm run auditoria:informe` regenera `audit.html` y `npm run auditoria:informe:check` comprueba que está al día.

## Webs raíz (81)

| Web                                                                                            | Título                         | Categoría       |
| ---------------------------------------------------------------------------------------------- | ------------------------------ | --------------- |
| [web-algoritmos](https://jeironpro.github.io/webs/web-algoritmos/)                             | Algoritmos de repaso           | Educacion       |
| [web-apis](https://jeironpro.github.io/webs/web-apis/)                                         | Apis _(sub-catálogo)_          | Referencia      |
| [web-biblia](https://jeironpro.github.io/webs/web-biblia/)                                     | Biblia                         | Educacion       |
| [web-calculadora](https://jeironpro.github.io/webs/web-calculadora/)                           | Calculadora                    | Utilidades      |
| [web-calculadora-edad](https://jeironpro.github.io/webs/web-calculadora-edad/)                 | Calculadora de edad            | Utilidades      |
| [web-calendario](https://jeironpro.github.io/webs/web-calendario/)                             | Calendario                     | Utilidades      |
| [web-calificaciones-escolares](https://jeironpro.github.io/webs/web-calificaciones-escolares/) | Calificaciones escolares       | Educacion       |
| [web-clima](https://jeironpro.github.io/webs/web-clima/)                                       | Clima                          | Utilidades      |
| [web-codecs](https://jeironpro.github.io/webs/web-codecs/)                                     | Codificador Base64, URL y HTML | Utilidades      |
| [web-codelang-quiz](https://jeironpro.github.io/webs/web-codelang-quiz/)                       | Codelang Quiz                  | Educacion       |
| [web-chuleta-css](https://jeironpro.github.io/webs/web-chuleta-css/)                           | Chuleta CSS                    | Referencia      |
| [web-codigos-http](https://jeironpro.github.io/webs/web-codigos-http/)                         | Codigos HTTP                   | Referencia      |
| [web-codingbat-solutions](https://jeironpro.github.io/webs/web-codingbat-solutions/)           | CodingBat solutions            | Educacion       |
| [web-codi-wiki](https://jeironpro.github.io/webs/web-codi-wiki/)                               | Codi Wiki                      | Referencia      |
| [web-color-picker](https://jeironpro.github.io/webs/web-color-picker/)                         | Color Picker                   | Utilidades      |
| [web-contador-palabras](https://jeironpro.github.io/webs/web-contador-palabras/)               | Contador de palabras           | Utilidades      |
| [web-contraste-wcag](https://jeironpro.github.io/webs/web-contraste-wcag/)                     | Comprobador de contraste       | Utilidades      |
| [web-continguts-daw](https://jeironpro.github.io/webs/web-continguts-daw/)                     | Continguts DAW                 | Curricular      |
| [web-conversor-universal](https://jeironpro.github.io/webs/web-conversor-universal/)           | Conversor universal            | Utilidades      |
| [web-convertidor-moneda](https://jeironpro.github.io/webs/web-convertidor-moneda/)             | Convertidor de moneda          | Utilidades      |
| [web-curso-dcs](https://jeironpro.github.io/webs/web-curso-dcs/)                               | Curso DCS                      | Curricular      |
| [web-curso-git](https://jeironpro.github.io/webs/web-curso-git/)                               | Curso de Git                   | Educacion       |
| [web-curso-teclado](https://jeironpro.github.io/webs/web-curso-teclado/)                       | Curso de teclado               | Educacion       |
| [web-cursos-cpnl](https://jeironpro.github.io/webs/web-cursos-cpnl/)                           | Cursos CPNL                    | Curricular      |
| [web-dashboards](https://jeironpro.github.io/webs/web-dashboards/)                             | Dashboards _(sub-catálogo)_    | Productividad   |
| [web-curso-sql](https://jeironpro.github.io/webs/web-curso-sql/)                               | Curso de SQL                   | Educacion       |
| [web-sql](https://jeironpro.github.io/webs/web-sql/)                                           | Taller SQL                     | Utilidades      |
| [web-dados](https://jeironpro.github.io/webs/web-dados/)                                       | Dados                          | Entretenimiento |
| [web-daw](https://jeironpro.github.io/webs/web-daw/)                                           | Portal DAW _(sub-catálogo)_    | Curricular      |
| [web-diff](https://jeironpro.github.io/webs/web-diff/)                                         | Comparador de texto            | Utilidades      |
| [web-diseno-sistemas](https://jeironpro.github.io/webs/web-diseno-sistemas/)                   | A Escala                       | Educacion       |
| [web-ejercicios-pyja](https://jeironpro.github.io/webs/web-ejercicios-pyja/)                   | Ejercicios PyJa                | Educacion       |
| [web-exerciness](https://jeironpro.github.io/webs/web-exerciness/)                             | Exerciness                     | Productividad   |
| [web-figuras-controvertidas](https://jeironpro.github.io/webs/web-figuras-controvertidas/)     | Figuras controvertidas         | Referencia      |
| [web-flashcards](https://jeironpro.github.io/webs/web-flashcards/)                             | Tarjetas de repaso             | Utilidades      |
| [web-frontend](https://jeironpro.github.io/webs/web-frontend/)                                 | Frontend _(sub-catálogo)_      | Referencia      |
| [web-generador-clave-secreta](https://jeironpro.github.io/webs/web-generador-clave-secreta/)   | Generador de clave secreta     | Generadores     |
| [web-generador-codigo-qr](https://jeironpro.github.io/webs/web-generador-codigo-qr/)           | Generador de QR                | Generadores     |
| [web-generador-contrasena](https://jeironpro.github.io/webs/web-generador-contrasena/)         | Generador de contrasenas       | Generadores     |
| [web-generador-crucigramas](https://jeironpro.github.io/webs/web-generador-crucigramas/)       | Generador de crucigramas       | Generadores     |
| [web-generador-cv](https://jeironpro.github.io/webs/web-generador-cv/)                         | Generador CV                   | Productividad   |
| [web-generador-favicon](https://jeironpro.github.io/webs/web-generador-favicon/)               | Generador de favicon           | Generadores     |
| [web-gestiona-presupuesto](https://jeironpro.github.io/webs/web-gestiona-presupuesto/)         | Gestiona presupuesto           | Productividad   |
| [web-guia-gta-vi](https://jeironpro.github.io/webs/web-guia-gta-vi/)                           | Guía GTA VI                    | Entretenimiento |
| [web-habitos](https://jeironpro.github.io/webs/web-habitos/)                                   | Hábitos                        | Productividad   |
| [web-hashes-contrasenas](https://jeironpro.github.io/webs/web-hashes-contrasenas/)             | Hashes y contraseñas           | Utilidades      |
| [web-histlombia](https://jeironpro.github.io/webs/web-histlombia/)                             | HISTLOMBIA                     | Referencia      |
| [web-http](https://jeironpro.github.io/webs/web-http/)                                         | Cliente HTTP                   | Utilidades      |
| [web-instruccion-login-google](https://jeironpro.github.io/webs/web-instruccion-login-google/) | Login con Google               | Educacion       |
| [web-javarcises](https://jeironpro.github.io/webs/web-javarcises/)                             | Javarcises                     | Educacion       |
| [web-json-yaml](https://jeironpro.github.io/webs/web-json-yaml/)                               | Formateador JSON y YAML        | Utilidades      |
| [web-juegos](https://jeironpro.github.io/webs/web-juegos/)                                     | Juegos _(sub-catálogo)_        | Entretenimiento |
| [web-lector-archivo](https://jeironpro.github.io/webs/web-lector-archivo/)                     | Lector de archivos             | Utilidades      |
| [web-csv](https://jeironpro.github.io/webs/web-csv/)                                           | Visor CSV                      | Utilidades      |
| [web-lexaro](https://jeironpro.github.io/webs/web-lexaro/)                                     | Lexaro                         | Productividad   |
| [web-mandala](https://jeironpro.github.io/webs/web-mandala/)                                   | Mandala                        | Entretenimiento |
| [web-marcadores](https://jeironpro.github.io/webs/web-marcadores/)                             | Marcadores                     | Utilidades      |
| [web-markdown](https://jeironpro.github.io/webs/web-markdown/)                                 | Editor de Markdown             | Utilidades      |
| [web-mecanografia](https://jeironpro.github.io/webs/web-mecanografia/)                         | Test de mecanografia           | Educacion       |
| [web-narcopedia](https://jeironpro.github.io/webs/web-narcopedia/)                             | Narcopedia                     | Entretenimiento |
| [web-naruto](https://jeironpro.github.io/webs/web-naruto/)                                     | Naruto                         | Entretenimiento |
| [web-oracle-academy-dpsql](https://jeironpro.github.io/webs/web-oracle-academy-dpsql/)         | Oracle Academy DPSQL           | Curricular      |
| [web-paises-visitados](https://jeironpro.github.io/webs/web-paises-visitados/)                 | Paises visitados               | Entretenimiento |
| [web-plan-examenes](https://jeironpro.github.io/webs/web-plan-examenes/)                       | Plan de examenes               | Curricular      |
| [web-pokemon](https://jeironpro.github.io/webs/web-pokemon/)                                   | Pokemon                        | Entretenimiento |
| [web-pomodoro](https://jeironpro.github.io/webs/web-pomodoro/)                                 | Pomodoro                       | Productividad   |
| [web-porcentaje-anual](https://jeironpro.github.io/webs/web-porcentaje-anual/)                 | Porcentaje anual               | Utilidades      |
| [web-programmer-day](https://jeironpro.github.io/webs/web-programmer-day/)                     | Programmer Day                 | Entretenimiento |
| [web-pythoncises](https://jeironpro.github.io/webs/web-pythoncises/)                           | Pythoncises                    | Educacion       |
| [web-query-lab](https://jeironpro.github.io/webs/web-query-lab/)                               | Query Lab                      | Educacion       |
| [web-redimensiona-imagen](https://jeironpro.github.io/webs/web-redimensiona-imagen/)           | Redimensiona imagen            | Utilidades      |
| [web-refprog](https://jeironpro.github.io/webs/web-refprog/)                                   | RefProg                        | Referencia      |
| [web-regex-tester](https://jeironpro.github.io/webs/web-regex-tester/)                         | Probador de regex              | Utilidades      |
| [web-reloj](https://jeironpro.github.io/webs/web-reloj/)                                       | Reloj                          | Entretenimiento |
| [web-reproductor-musica](https://jeironpro.github.io/webs/web-reproductor-musica/)             | Reproductor de musica          | Entretenimiento |
| [web-ruleta](https://jeironpro.github.io/webs/web-ruleta/)                                     | Ruleta                         | Entretenimiento |
| [web-tests-daw](https://jeironpro.github.io/webs/web-tests-daw/)                               | Tests DAW                      | Curricular      |
| [web-the-professor](https://jeironpro.github.io/webs/web-the-professor/)                       | The Professor                  | Educacion       |
| [web-timestamp](https://jeironpro.github.io/webs/web-timestamp/)                               | Conversor de marcas de tiempo  | Utilidades      |
| [web-trigonometria](https://jeironpro.github.io/webs/web-trigonometria/)                       | Círculo trigonométrico         | Educacion       |
| [web-votacion](https://jeironpro.github.io/webs/web-votacion/)                                 | La Papeleta                    | Entretenimiento |

Las 5 webs marcadas _(sub-catálogo)_ son hubs con catálogo propio: `web-apis` (5 APIs Python descargables), `web-dashboards` (5 dashboards), `web-daw` (7 subwebs de DAW1 y DAW2), `web-frontend` (16 componentes) y `web-juegos` (20 juegos).

## Subwebs (53)

### APIs · `web-apis/` (5)

APIs REST en Python con FastAPI y Flask, cada una en su carpeta con código y documentación; el hub permite descargar cada API en un ZIP.

| Subweb                         | Carpeta                                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| api-biblia                     | [web-apis/catalog/api-biblia](https://github.com/jeironpro/webs/tree/main/web-apis/catalog/api-biblia)                                         |
| api-correo-smtp-flask          | [web-apis/catalog/api-correo-smtp-flask](https://github.com/jeironpro/webs/tree/main/web-apis/catalog/api-correo-smtp-flask)                   |
| api-juego-preguntas-respuestas | [web-apis/catalog/api-juego-preguntas-respuestas](https://github.com/jeironpro/webs/tree/main/web-apis/catalog/api-juego-preguntas-respuestas) |
| api-naruto                     | [web-apis/catalog/api-naruto](https://github.com/jeironpro/webs/tree/main/web-apis/catalog/api-naruto)                                         |
| api-pokemon                    | [web-apis/catalog/api-pokemon](https://github.com/jeironpro/webs/tree/main/web-apis/catalog/api-pokemon)                                       |

### Dashboards · `web-dashboards/` (5)

Paneles de administración, todos en HTML/CSS/JS vanilla.

| Subweb                                                                                                          | Título                                    |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| [dashboard-administrador](https://jeironpro.github.io/webs/web-dashboards/dashboard-administrador/)             | Nexo · Consola de administración          |
| [dashboard-financiero](https://jeironpro.github.io/webs/web-dashboards/dashboard-financiero/)                   | Suma · Finanzas al día                    |
| [dashboard-monitoreo](https://jeironpro.github.io/webs/web-dashboards/dashboard-monitoreo/)                     | Vigía · Observabilidad de infraestructura |
| [dashboard-operativo-analitico](https://jeironpro.github.io/webs/web-dashboards/dashboard-operativo-analitico/) | Dashboard Operativo · Pulso               |
| [dashboard-soporte](https://jeironpro.github.io/webs/web-dashboards/dashboard-soporte/)                         | Dashboard de soporte                      |

### DAW · `web-daw/` (7)

Subportales curriculares agrupados por curso (`daw1` y `daw2`).

| Subweb                                                                                                     | Título                                                       |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [daw1/web-activitats-ras-daw1](https://jeironpro.github.io/webs/web-daw/daw1/web-activitats-ras-daw1/)     | Activitats Mòduls                                            |
| [daw1/web-calendari-daw1](https://jeironpro.github.io/webs/web-daw/daw1/web-calendari-daw1/)               | Setmanes                                                     |
| [daw1/web-qualificacio-ras-daw1](https://jeironpro.github.io/webs/web-daw/daw1/web-qualificacio-ras-daw1/) | RA's Mòduls DAW 1                                            |
| [daw2/web-activitats-ras-daw2](https://jeironpro.github.io/webs/web-daw/daw2/web-activitats-ras-daw2/)     | Activitats Mòduls DAW2                                       |
| [daw2/web-calendari-daw2](https://jeironpro.github.io/webs/web-daw/daw2/web-calendari-daw2/)               | CALENDARI DAW 2                                              |
| [daw2/web-horari-daw2](https://jeironpro.github.io/webs/web-daw/daw2/web-horari-daw2/)                     | Horari DAW 2                                                 |
| [daw2/web-qualificacio-ras-daw2](https://jeironpro.github.io/webs/web-daw/daw2/web-qualificacio-ras-daw2/) | Qualificació RA's DAW 2 \| Desenvolupament d'Aplicacions Web |

### Frontend · `web-frontend/` (16)

Componentes y páginas de ejemplo en HTML/CSS/JS vanilla, disponibles también como ZIP descargable.

| Subweb                                                                                                                  | Título                       |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| [catalog/calificacion-estrellas](https://jeironpro.github.io/webs/web-frontend/catalog/calificacion-estrellas/)         | Calificación de estrellas    |
| [catalog/drop-down](https://jeironpro.github.io/webs/web-frontend/catalog/drop-down/)                                   | DropDown                     |
| [catalog/error-http-403](https://jeironpro.github.io/webs/web-frontend/catalog/error-http-403/)                         | Error 403                    |
| [catalog/error-http-404](https://jeironpro.github.io/webs/web-frontend/catalog/error-http-404/)                         | 404 - Página no encontrada   |
| [catalog/error-http-405](https://jeironpro.github.io/webs/web-frontend/catalog/error-http-405/)                         | Error 405                    |
| [catalog/footer](https://jeironpro.github.io/webs/web-frontend/catalog/footer/)                                         | Footer                       |
| [catalog/gestor-archivos-demo](https://jeironpro.github.io/webs/web-frontend/catalog/gestor-archivos-demo/)             | Gestor de archivos           |
| [catalog/inicio-sesion-registro](https://jeironpro.github.io/webs/web-frontend/catalog/inicio-sesion-registro/)         | Login Form                   |
| [catalog/inicio-sesion-verificacion](https://jeironpro.github.io/webs/web-frontend/catalog/inicio-sesion-verificacion/) | Inicio de sesión con Captcha |
| [catalog/lista-tareas](https://jeironpro.github.io/webs/web-frontend/catalog/lista-tareas/)                             | Lista de tareas              |
| [catalog/menu-acordeon](https://jeironpro.github.io/webs/web-frontend/catalog/menu-acordeon/)                           | Acordeón                     |
| [catalog/modal](https://jeironpro.github.io/webs/web-frontend/catalog/modal/)                                           | Modal                        |
| [catalog/modo-claro-oscuro](https://jeironpro.github.io/webs/web-frontend/catalog/modo-claro-oscuro/)                   | Light / Dark Mode            |
| [catalog/pagina-responsive](https://jeironpro.github.io/webs/web-frontend/catalog/pagina-responsive/)                   | Página responsive            |
| [catalog/panel-control](https://jeironpro.github.io/webs/web-frontend/catalog/panel-control/)                           | Panel de control             |
| [catalog/side-bar](https://jeironpro.github.io/webs/web-frontend/catalog/side-bar/)                                     | Side Bar                     |

### Juegos · `web-juegos/` (20)

Juegos de navegador servidos como estáticos desde su propia carpeta.

| Subweb                                                                                    | Título                                  |
| ----------------------------------------------------------------------------------------- | --------------------------------------- |
| [juego-4-rayas](https://jeironpro.github.io/webs/web-juegos/juego-4-rayas/)               | 4 en Raya                               |
| [juego-7-letras](https://jeironpro.github.io/webs/web-juegos/juego-7-letras/)             | 7 Letras · colmena de palabras          |
| [juego-adivina-numero](https://jeironpro.github.io/webs/web-juegos/juego-adivina-numero/) | Adivina el número · Juego de adivinanza |
| [juego-ajedrez](https://jeironpro.github.io/webs/web-juegos/juego-ajedrez/)               | Ajedrez                                 |
| [juego-carreras](https://jeironpro.github.io/webs/web-juegos/juego-carreras/)             | Circuito Neón                           |
| [juego-damas](https://jeironpro.github.io/webs/web-juegos/juego-damas/)                   | Damas                                   |
| [juego-farsante](https://jeironpro.github.io/webs/web-juegos/juego-farsante/)             | Farsante · uno no sabe la palabra       |
| [juego-memoriza-carta](https://jeironpro.github.io/webs/web-juegos/juego-memoriza-carta/) | Memoriza la carta · mesa de parejas     |
| [juego-palabra-oculta](https://jeironpro.github.io/webs/web-juegos/juego-palabra-oculta/) | Palabra oculta · cinco letras           |
| [juego-patches](https://jeironpro.github.io/webs/web-juegos/juego-patches/)               | Patches · composición                   |
| [juego-puntos-cajas](https://jeironpro.github.io/webs/web-juegos/juego-puntos-cajas/)     | Puntos y Cajas                          |
| [juego-queens](https://jeironpro.github.io/webs/web-juegos/juego-queens/)                 | Queens · hoja de puzle                  |
| [juego-serpiente](https://jeironpro.github.io/webs/web-juegos/juego-serpiente/)           | Serpiente · arcade de bolsillo          |
| [juego-sopa-letras](https://jeironpro.github.io/webs/web-juegos/juego-sopa-letras/)       | Sopa de letras · cuaderno de palabras   |
| [juego-sudoku](https://jeironpro.github.io/webs/web-juegos/juego-sudoku/)                 | Sudoku · cuaderno de lógica             |
| [juego-tango](https://jeironpro.github.io/webs/web-juegos/juego-tango/)                   | Tango · sol y luna                      |
| [juego-tic-tac-toe](https://jeironpro.github.io/webs/web-juegos/juego-tic-tac-toe/)       | Tres en raya · duelo de mesa            |
| [juego-wend](https://jeironpro.github.io/webs/web-juegos/juego-wend/)                     | Wend · la red de palabras               |
| [juego-yatzy](https://jeironpro.github.io/webs/web-juegos/juego-yatzy/)                   | Yatzy                                   |
| [juego-zip](https://jeironpro.github.io/webs/web-juegos/juego-zip/)                       | Zip · un solo camino                    |

## Estructura

```text
webs/
├── index.html              # catálogo raíz
├── audit.html              # informe de auditoría generado
├── projects.yml            # fuente de verdad de las webs
├── assets/                 # projects.json, capturas y maquetación declarada
├── css/ · js/              # estilos y scripts de la portada
├── docs/                   # guía de estilo del catálogo
├── scripts/                # datos, capturas, auditoría y checks
├── tests/                  # pruebas del catálogo y de cada web
├── web-*/                  # una carpeta por web; los hubs tienen subwebs dentro
└── .github/workflows/      # ci, deploy, enlaces, capturas, maquetación, desborde, diseño, humo, accesibilidad, auditoría y gta-parches
```

## Mantenimiento

1. Añadir o editar la web en `projects.yml`.
2. Ejecutar `npm run data:build` y `npm run links:check`.
3. Pasar los checks de [CONTRIBUTING.md](CONTRIBUTING.md#checks-antes-del-pr).
4. Abrir un PR contra `main`; al fusionar, el deploy publica el sitio.
