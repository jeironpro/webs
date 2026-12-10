# Guía GTA VI · Leónida al 100%

Guía no oficial de Grand Theft Auto VI en español. Reúne la historia de Jason y Lucía sin spoilers, los personajes confirmados, las seis regiones de Leónida sobre el mapa oficial, los sistemas de juego, las 15 cadenas de misiones secundarias, los finales documentados, el panel de progreso completo, una checklist de 100%, las notas de actualización del juego y las ediciones anunciadas.

> **En construcción.** Las secciones **Finales** y **Progreso** siguen en revisión. Rockstar no ha publicado un número de finales y los recuentos de la comunidad van de cuatro a nueve, con foros que citan hasta dieciséis, así que la guía documenta solo las ramas que puede contrastar y marca el resto como pendiente. Los recuentos y los textos de las fichas de Progreso también pueden cambiar mientras se revisan.

## Qué incluye

- **Vistas por sección:** las 20 vistas de la guía (portada y 19 secciones) se abren por separado al pulsar el menú, con paginador anterior/siguiente para recorrerlas sin una página de 88.000 píxeles. Las URL siguen funcionando con `#seccion`.
- **Mapa interactivo de Leónida:** el mapa completo a pantalla completa con más de 4.700 ubicaciones sobre teselas reales del estado (niveles 0 a 4), barra lateral de 310 px con buscador, categorías plegables con casillas, contadores e iconos reales por categoría, zoom continuo con rueda, pellizco o botones, arrastre, ficha flotante de cada punto, marca de visitado y pantalla completa. Los controles funcionan también con teclado (flechas, `+`, `-` y `0`).
- **Misiones:** una sola sección con cuatro pestañas (Principales, Secundarias, Opcionales y Extraños y locos). Cada pestaña abre un selector de cinco pósteres verticales con el arte oficial del resumen de historia de cada capítulo, y solo se despliega el capítulo elegido; el resto queda a un clic. La elección queda en la URL (`#principales-cap-3`), así que cada capítulo se puede enlazar y abrir directamente. Incluye las 109 misiones principales, las 21 fichas opcionales (las dos pruebas de Billy y 19 encargos de historia o de Lucía), las 15 cadenas secundarias con sus 46 misiones y los 23 encargos de Extraños y locos con sus 34 misiones, todos con inicio, pasos y recompensa. Los encargos que agrupan varias misiones (Papa Audacity, Cal Hampton, Jose Bermudez y Pilot Pete) se despliegan con una casilla por misión; la ficha de Randy detalla los 19 coches de su lista con ubicaciones exactas o alternativas. Cada misión principal se puede marcar como completada y el progreso queda guardado.
- **Decisiones y simulador de final:** las 35 misiones con decisiones documentadas ofrecen opciones seleccionables que se guardan en el navegador. Un simulador cruza esa selección con la confianza, el perfil criminal y el dinero para anticipar cuál de los cinco finales documentados te espera, con los tres controles de Exit marcados uno a uno.
- **Fichas de personajes:** Jason, Lucía y el resto del reparto confirmado, con su papel en la historia y sus relaciones.
- **Las seis regiones:** Vice City, los Keys, Grassrivers, Port Gellhorn, Ambrosia y Kalaga, con su ambientación y actividad.
- **Ubicaciones:** el mapa a sangre con barra lateral, buscador, capas con progreso, ficha con el lugar real en el que se inspira cada punto y progreso de visitados.
- **Sistemas y mundo:** actividades, economías, personalización, fauna y detalles confirmados.
- **Los finales:** las cinco ramas verificadas, con sus requisitos, la escena completa, qué deja cada una y cómo verlas todas, junto al mapa de recuentos que circulan (de cuatro a nueve; en foros, dieciséis). El censo de finales y las variantes del epílogo quedan marcados como no confirmados.
- **Progreso:** las 12 categorías del panel del juego (vehículos, armas, animales, equipo, colecciones, actividades, contactos, bandas, robos, desafíos, historia y trucos) en 1.454 fichas navegables, con apartados y listas de trucos. Recuentos en revisión.
- **Trucos:** los 61 códigos del juego con su efecto, el reto que los desbloquea y la secuencia de cruceta, en dos subsecciones del menú lateral (PS5 y Xbox Series X|S) que cambian los botones del teléfono. Filtros por categoría (jugador, combate, vehículos, entorno y filtros de pantalla), botón para copiar cada combinación y la consola elegida se recuerda al recargar (`gta6-leonida-trucos-platform-v1`).
- **Trofeos:** los 55 trofeos de PS5 y Xbox Series X|S con su rango y su descripción, filtros por platino, oro, plata y bronce, y 28 fichas ocultas que se destapan a mano. Cada tarjeta se marca y se guarda en el navegador, y al conseguirlo se dispara una celebración a pantalla completa con rayos, destellos y partículas; el anillo de progreso, el contador y las fichas ocultas también se animan con GSAP. Las fichas destapadas siguen destapadas al cambiar de filtro.
- **Checklist de 100%:** los 35 requisitos se despliegan en acordeones con consejo y ubicaciones; cuando la guía tiene datos, añaden sublistas reales de elementos marcables (capítulos, clases de vehículo, tipos de arma, tiendas, galerías, tarjetas, etc.). El progreso se guarda en el navegador, con reinicio y contador por bloques.
- **Actualizaciones:** el historial de notas de parche de GTA VI desde el lanzamiento, versión a versión, con fecha, resumen y lista de cambios.
- **Consentimiento y borrado:** un banner explica qué guarda `localStorage` (checklist, misiones y decisiones del simulador, trofeos marcados, consola elegida en Trucos y lugares visitados del mapa), con aceptar, eliminar todo y un botón «Datos y privacidad» dentro del panel lateral. Eliminar los datos desactiva el guardado y borra todas esas marcas, trofeos y la consola elegida sin vuelta atrás.
- **Ediciones y recepción:** lo anunciado por Rockstar y el estado de las plataformas.

## Cómo abrirla

Para leerla no necesita build. Desde la raíz del monorepo:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# → http://127.0.0.1:8000/web-guia-gta-vi/
```

Los catálogos se cargan con `fetch`, así que hay que abrir la guía por HTTP: con `file://` el navegador bloquea los JSON.

El contenido editorial (portada, cifras, ticker y 13 secciones) vive en `data/gta-vi/contenido.json`. `index.html` conserva el HTML generado para no perder SEO ni el funcionamiento sin JavaScript; después de editar el JSON, regenéralo con:

```sh
npm run gta:contenido        # reescribe index.html y lo formatea
npm run gta:contenido:check  # comprueba que no hay desincronización
```

## Estructura

```text
web-guia-gta-vi/
├── assets/              # arte oficial, mapa de Leónida y portadas propias
│   ├── mapa/            # teselas del mapa por nivel e índice de teselas
│   ├── progreso/        # una portada por categoría de Progreso
│   └── finales/         # una portada por rama de Finales
├── css/styles.css       # sistema visual, mapa, campaña y responsive
├── data/gta-vi/         # catálogos en JSON
│   ├── parches.json     # notas de actualización del juego
│   ├── campana.json     # 111 misiones, sus decisiones y el simulador de final
│   ├── checklist.json   # requisitos del 100%
│   ├── contenido.json   # portada, cifras, ticker y 13 secciones editoriales
│   ├── oculto.json      # 42 secretos, armas, vehículos, lugares, garajes y colecciones ocultas
│   ├── ubicaciones.json # más de 4.700 ubicaciones del mapa por capas
│   ├── progreso.json    # 12 categorías y 1.454 fichas
│   ├── progreso-legacy-ids.json # ids antiguos de misión para migrar el progreso guardado
│   ├── secundarias.json # 15 cadenas, 46 misiones, 19 encargos opcionales y 23 de Extraños
│   ├── trucos.json      # 61 trucos por categoría y plataforma
│   └── trofeos.json     # 55 trofeos con rango, descripción y estado de oculto
├── index.html           # estructura y HTML generado desde contenido.json
├── js/data.js           # carga común de los catálogos JSON
├── js/main.js           # navegación, misiones, simulador y checklist
├── js/mapa.js           # visor de teselas, capas y ficha de ubicaciones
├── js/oculto.js         # secretos y filtros de Oculto
├── js/progress.js       # navegador de tarjetas de Progreso
├── js/progress-data.js  # progreso.json y contador de fichas
├── js/trucos.js         # trucos por consola, filtros y secuencias
├── js/trofeos.js        # trofeos marcables y animaciones GSAP
└── assets/vendor/       # GSAP 3.13 y ScrollTrigger (licencia estándar de GreenSock)
```

## Criterios técnicos

- HTML, CSS y JavaScript vanilla. La única dependencia de ejecución es GSAP + ScrollTrigger, incluida en `assets/vendor/` para animar los trofeos; el resto no usa librerías.
- Sin `!important`; los colores viven en tokens de `:root` y las media queries usan rangos (`width <= …`) como el resto del monorepo.
- Texto en español, navegación por teclado, enlaces de salto y respeto por `prefers-reduced-motion`.
- El progreso de la checklist, las misiones, las decisiones del simulador, los trofeos marcados, la consola elegida en Trucos y los lugares visitados del mapa se guarda en `localStorage` del navegador.
- Los datos de misiones, checklist, mapa, secundarias, oculto, progreso, trucos, trofeos, parches y el contenido editorial viven en `data/gta-vi/*.json`; el HTML y el CSS no duplican catálogos.
- Los iconos (privacidad y controles del mapa) usan Material Symbols Rounded (Google Icons).
- Tipografía: Anton para titulares y Jost para el texto, el mismo par que usa GTA6 Land.

## Mapa de Leónida

El visor pinta teselas reales del mapa (niveles 0 a 4, de 1.024 a 16.384 px de lado) y coloca encima las ubicaciones del catálogo de GTADB: calles, edificios, comercios, transporte, servicios y naturaleza. Los puntos propios de la guía (Vice City, los Keys, Port Gellhorn, Ambrosia, Kalaga, etc.) forman la capa «Puntos de la guía» y se colocan en el centro de su zona.

```sh
npm run gta:mapa             # regenera ubicaciones.json e indice.json
node scripts/gta-mapa.mjs --tiles  # vuelve a descargar las teselas
```

Fuente: [rolux/gtadb.org](https://github.com/rolux/gtadb.org), con teselas del mapa YANIS V18 y catálogo de ubicaciones bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los datos se filtran, agrupan, traducen y ordenan; las teselas se copian sin modificar. GTADB no patrocina esta guía.

## Notas de actualización

La sección **Actualizaciones** lee `data/gta-vi/parches.json`: una entrada por fecha, de la más reciente a la primera, con `version`, `fecha`, `tipo`, `titulo`, `resumen`, `url` y `secciones`. Cada sección tiene un `titulo` y un array de `puntos` con el texto oficial.

```json
{
  "version": "930.087.001",
  "fecha": "2026-12-08",
  "tipo": "Title Update",
  "titulo": "GTAVI Title Update 930.087.001 · 8 de diciembre",
  "resumen": "Una línea con el alcance del parche.",
  "url": "https://support.rockstargames.com/...",
  "idioma": "en",
  "secciones": [{ "titulo": "Correcciones principales", "puntos": [{ "texto": "Primer cambio." }] }]
}
```

El workflow `gta-parches` revisa cada seis horas la página oficial de notas de parche. Si Rockstar publica una fecha nueva, añade la entrada a `parches.json` con las viñetas originales, actualiza la fecha de «última actualización» del sitio y hace commit. Para probarlo en local: `npm run gta:parches -- --dry-run`.

## Créditos

Guía de fans sin relación con Rockstar Games. Grand Theft Auto, GTA VI y el arte oficial pertenecen a Rockstar Games. Las fuentes y fechas se citan en la propia guía. El mapa y su catálogo de ubicaciones provienen de [GTADB](https://github.com/rolux/gtadb.org) bajo CC BY 4.0, con los cambios indicados en la sección del mapa.
