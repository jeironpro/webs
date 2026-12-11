# The Professor

Curso de backend de nivel empresarial, publicado como sitio estático: 59
lecciones bilingües (español e inglés) con teoría, ejercicios, soluciones y un
proyecto real. El progreso de cada lección se guarda en el navegador.

## Características

- 59 lecciones en 13 módulos, en español (`/`) y en inglés (`/en/`).
- Cada lección tiene tres documentos: teoría, ejercicios y soluciones.
- Buscador local sobre el contenido de las 59 lecciones y sus tres documentos.
- Progreso con `localStorage`: botón para marcar una lección como completada y
  marcador «X de 59» con barra en el índice del curso.
- Tema claro y oscuro con conmutador en la cabecera; la elección también se
  guarda en el navegador.
- Aviso de almacenamiento antes de escribir nada, con opción de retirar el
  consentimiento y borrar los datos.
- Sin servidor y sin paso de build: HTML, CSS y JS servidos tal cual.

## Estructura

- `index.html` — portada con el índice del curso y el buscador.
- `lessons/<slug>/` — tres carpetas por lección, una por documento.
- `en/` — la misma estructura en inglés.
- `curriculum/`, `readme/`, `memory/`, `docs/` — documentos del curso.
- `css/` — `tokens.css` (variables), `main.css` (componentes), `progreso.css`
  (panel de progreso) y `consent.css` (aviso de almacenamiento).
- `js/` — `main.js` (tema, animaciones, buscador), `progreso.js` y
  `progreso-datos.js` (progreso), `consent.js` (aviso de almacenamiento).
- `assets/` — fuentes, iconos y logos.

## Progreso

`progreso-datos.js` concentra las funciones puras (`leerProgreso`,
`alternarLeccion`, `calcularAvance`). `progreso.js` las usa para pintar el panel
del índice y el botón de cada lección. La lista de lecciones completadas vive en
`localStorage` bajo la clave `the-professor:progreso`, y solo se escribe cuando
el usuario acepta el aviso de almacenamiento.

## Origen

Los HTML se generaron con el build estático del proyecto original
(`site/tools/build_static.py`) y aquí se sirven con rutas relativas, para que la
web funcione dentro del catálogo y desde cualquier profundidad.
