# Libro de estilo — HISTLOMBIA

Guía visual del archivo documental **HISTLOMBIA**. Todo valor de color, tipografía y espaciado
definido aquí vive como custom property en `css/styles.css` (`:root`).

## 1. Concepto

Archivo periodístico de investigación con estética de **expediente y prensa antigua**:
fondo de noche (tinta), papel envejecido para los textos, acentos de la bandera de Colombia
semi-quemada (amarillo, azul, rojo) y brasas naranjas para el movimiento y las llamadas a la acción.
El tono es sobrio y documental: no glorifica a los victimarios; ordena hechos, cifras y fuentes.

## 2. Paleta de colores

| Token                    | Valor                       | Uso previsto                                             |
| ------------------------ | --------------------------- | -------------------------------------------------------- |
| `--color-ink`            | `#0b0c0e`                   | Fondo principal (noche).                                 |
| `--color-ink-soft`       | `#14161b`                   | Superficies y tarjetas sobre fondo oscuro.               |
| `--color-ink-raised`     | `#1d2027`                   | Elementos elevados, bordes de tarjetas.                  |
| `--color-paper`          | `#efe6d3`                   | Texto principal sobre oscuro y fondo de secciones papel. |
| `--color-paper-dark`     | `#d8c9ad`                   | Papel secundario, texto sobre papel.                     |
| `--color-ink-on-paper`   | `#1a1713`                   | Texto principal sobre secciones de papel.                |
| `--color-muted`          | `#9a9384`                   | Texto secundario sobre oscuro.                           |
| `--color-muted-on-paper` | `#5d5245`                   | Texto secundario sobre papel.                            |
| `--color-flag-yellow`    | `#fcd116`                   | Acento primario, cifras, antetítulos.                    |
| `--color-flag-blue`      | `#1f4bb8`                   | Acento secundario, etiquetas de contexto.                |
| `--color-flag-red`       | `#ce1126`                   | Énfasis, categorías de violencia, alertas.               |
| `--color-ember`          | `#ff7a2f`                   | Brasas: hovers, focos, líneas activas.                   |
| `--color-ember-soft`     | `#ffc15a`                   | Brillos y destellos de la bandera quemada.               |
| `--color-success`        | `#4f9b74`                   | Estados correctos (mensajes del sistema).                |
| `--color-warning`        | `#e0a526`                   | Advertencias (aviso de contenido).                       |
| `--color-danger`         | `#e0483d`                   | Errores.                                                 |
| `--color-line`           | `rgba(239, 230, 211, 0.14)` | Divisores sobre oscuro.                                  |
| `--color-line-paper`     | `rgba(26, 23, 19, 0.18)`    | Divisores sobre papel.                                   |

Las categorías de la cronología usan un color semántico propio: escobar → amarillo, popeye → azul,
violencia → rojo, estado → papel, contexto → verde, organizaciones → amarillo, memoria → brasa.

## 3. Tipografía

| Rol              | Familia                    | Uso                                           |
| ---------------- | -------------------------- | --------------------------------------------- |
| `--font-display` | Playfair Display (700/900) | Titulares, cifras editoriales, citas grandes. |
| `--font-label`   | Oswald (400/500/600)       | Antetítulos, botones, etiquetas, navegación.  |
| `--font-body`    | Lora (400/500 + itálica)   | Cuerpo de texto y entradillas.                |
| `--font-stamp`   | Special Elite (400)        | Sellos de archivo, folios y notas de margen.  |

Las fuentes se cargan desde Google Fonts con `display=swap`; si no hay red se usan las pilas de
respaldo del sistema (`Georgia`, `Arial Narrow`, `Courier New`).

Escala (fluida con `clamp()`):

| Token         | Tamaño                        | Uso                 |
| ------------- | ----------------------------- | ------------------- |
| `--text-xs`   | `0.75rem`                     | Metadatos, folios.  |
| `--text-sm`   | `0.875rem`                    | Etiquetas, notas.   |
| `--text-base` | `1rem` — `1.125rem`           | Cuerpo.             |
| `--text-lg`   | `1.125rem` — `1.25rem`        | Entradillas.        |
| `--text-xl`   | `clamp(1.5rem, 3vw, 2.25rem)` | Subtítulos.         |
| `--text-2xl`  | `clamp(2rem, 5vw, 3.5rem)`    | Títulos de sección. |
| `--text-hero` | `clamp(3.25rem, 14vw, 11rem)` | Marca HISTLOMBIA.   |

## 4. Espaciado, grilla y breakpoints

- Espaciado base de 4 px: `--space-1` (0.25rem) … `--space-20` (5rem).
- Contenedor: `--container-max: 76rem` con padding lateral fluido `--container-pad`.
- Secciones: `padding-block: var(--section-pad)` con `clamp(4rem, 10vw, 8rem)`.
- Enfoque **mobile-first**: los estilos base son para móvil; las media queries usan `min-width`.
- Breakpoints: `--bp-sm: 640px`, `--bp-md: 900px`, `--bp-lg: 1200px`.

## 5. Componentes base

- **Botón primario** (`.button--primary`): fondo brasa, texto tinta, Oswald mayúsculas, hover con
  desplazamiento de brasa y foco visible (`outline` amarillo). Estados: default, hover, focus-visible,
  disabled (opacidad reducida, sin puntero).
- **Botón secundario** (`.button--ghost`): borde papel translúcido, texto papel, hover borde brasa.
- **Chips de filtro** (`.chip`): botón con `aria-pressed`; activo en amarillo con texto tinta.
- **Tarjetas** (`.card`): superficie `--color-ink-soft`, borde `--color-line`, radio `--radius-md`,
  hover con elevación ligera; variante `.card--paper` para secciones claras.
- **Citas** (`.quote`): comilla grande, texto display itálico, fuente en `.quote__source`.
- **Línea de tiempo** (`.timeline__item`): nodo de color por categoría, año en Oswald, contenido en Lora.
- **Galería / láminas** (`.plate`): marcos tipo archivo con pie de foto y apertura en `dialog` (lightbox).

## 6. Iconografía

- Librería estándar: **Material Symbols Rounded** (Google Fonts), cargada vía `@import` en el CSS.
- Uso: `<span class="icon" aria-hidden="true">nombre_del_icono</span>`.
- No se usan emojis en la interfaz, el HTML, el CSS ni el JavaScript.
- Los iconos decorativos llevan `aria-hidden="true"`; los botones que solo tienen icono llevan
  `aria-label`.

## 7. Movimiento y accesibilidad

- Parallax suave por capas con `transform: translate3d` aplicado con `requestAnimationFrame`.
- Aparición al hacer scroll con `IntersectionObserver` (clase `.is-visible`).
- Contadores animados una sola vez al entrar en pantalla.
- Todo el movimiento se desactiva con `prefers-reduced-motion: reduce`.
- Contraste mínimo AA: texto papel sobre tinta, texto tinta sobre papel y tinta sobre amarillo/brasa.
- Foco visible en todos los interactivos; enlace «Saltar al contenido» al inicio del documento.
