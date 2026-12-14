/**
 * Propiedades de CSS moderno con un ejemplo corto cada una. El orden de la
 * lista es el orden en que se muestran los grupos en la página.
 */
export const PROPIEDADES = [
    {
        grupo: "Estructura",
        propiedad: "grid-template-columns",
        descripcion: "Reparte el ancho en columnas y deja que el navegador decida cuántas caben.",
        ejemplo: `.rejilla {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 1rem;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "grid-template-areas",
        descripcion: "Dibuja el diseño con nombres y coloca cada bloque por su zona.",
        ejemplo: `.pagina {
    display: grid;
    grid-template-areas:
        "cabecera cabecera"
        "menu     contenido";
    grid-template-columns: 14rem 1fr;
}

.contenido {
    grid-area: contenido;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "subgrid",
        descripcion:
            "Una rejilla hija usa las pistas del padre y alinea sus filas con las vecinas.",
        ejemplo: `.tarjetas {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
}

.tarjeta {
    display: grid;
    grid-row: span 3;
    grid-template-rows: subgrid;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "aspect-ratio",
        descripcion: "Fija la proporción de una caja sin trucos de relleno.",
        ejemplo: `.miniatura {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "inset",
        descripcion: "Atajo para top, right, bottom y left de un elemento posicionado.",
        ejemplo: `.velo {
    position: fixed;
    inset: 0;
    background: rgb(15 23 42 / 60%);
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "position: sticky",
        descripcion: "El bloque se queda pegado mientras dura su contenedor.",
        ejemplo: `.indice {
    position: sticky;
    top: 1rem;
    align-self: start;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "padding-inline",
        descripcion: "Relleno lógico: izquierda y derecha en escritura horizontal.",
        ejemplo: `.tarjeta {
    padding-inline: clamp(1rem, 4vw, 2rem);
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "scroll-snap-type",
        descripcion: "Un carrusel que se para solo en cada diapositiva.",
        ejemplo: `.carrusel {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
}

.carrusel > li {
    scroll-snap-align: center;
}`,
    },
    {
        grupo: "Estructura",
        propiedad: "container-type",
        descripcion: "Consulta el ancho del contenedor, no el de la ventana.",
        ejemplo: `.panel {
    container-type: inline-size;
}

@container (min-width: 30rem) {
    .ficha {
        display: flex;
        gap: 1rem;
    }
}`,
    },
    {
        grupo: "Texto",
        propiedad: "text-wrap: balance",
        descripcion: "Reparte las líneas de un titular para que no quede una palabra sola.",
        ejemplo: `h1 {
    text-wrap: balance;
}`,
    },
    {
        grupo: "Texto",
        propiedad: "clamp()",
        descripcion: "Un tamaño que crece con el ancho, con un mínimo y un máximo.",
        ejemplo: `h1 {
    font-size: clamp(1.8rem, 5vw, 3rem);
}`,
    },
    {
        grupo: "Texto",
        propiedad: "font-variant-numeric",
        descripcion: "Números de ancho fijo, para que las tablas no bailen al cambiar.",
        ejemplo: `td {
    font-variant-numeric: tabular-nums;
}`,
    },
    {
        grupo: "Texto",
        propiedad: "accent-color",
        descripcion: "Colorea casillas, radios y barras nativas con una sola línea.",
        ejemplo: `input[type="checkbox"],
input[type="range"] {
    accent-color: rgb(21 128 61);
}`,
    },
    {
        grupo: "Texto",
        propiedad: "text-underline-offset",
        descripcion: "Separa el subrayado del texto para que se lea mejor.",
        ejemplo: `a {
    text-underline-offset: 0.2em;
}`,
    },
    {
        grupo: "Color",
        propiedad: "oklch()",
        descripcion: "Color por luminosidad, croma y tono: fácil de aclarar u oscurecer.",
        ejemplo: `:root {
    --verde: oklch(0.55 0.14 150);
    --verde-claro: oklch(0.85 0.06 150);
}`,
    },
    {
        grupo: "Color",
        propiedad: "color-mix()",
        descripcion: "Mezcla dos colores sin calcular los valores a mano.",
        ejemplo: `.aviso {
    background: color-mix(in oklab, var(--verde) 15%, white);
}`,
    },
    {
        grupo: "Color",
        propiedad: "light-dark()",
        descripcion: "Un token que cambia solo entre tema claro y oscuro.",
        ejemplo: `:root {
    color-scheme: light dark;
}

body {
    background: light-dark(rgb(255 255 255), rgb(15 23 42));
}`,
    },
    {
        grupo: "Color",
        propiedad: "backdrop-filter",
        descripcion: "Desenfoca lo que hay detrás de una capa translúcida.",
        ejemplo: `.cabecera {
    background: rgb(255 255 255 / 70%);
    backdrop-filter: blur(0.75rem);
}`,
    },
    {
        grupo: "Color",
        propiedad: "mask-image",
        descripcion: "Recorta un bloque con una imagen o un degradado.",
        ejemplo: `.fundido {
    mask-image: linear-gradient(to bottom, black 70%, transparent);
}`,
    },
    {
        grupo: "Color",
        propiedad: "filter",
        descripcion: "Cambia brillo, contraste o saturación de una imagen.",
        ejemplo: `.foto {
    filter: grayscale(1) contrast(1.1);
}`,
    },
    {
        grupo: "Interacción",
        propiedad: ":has()",
        descripcion: "Estiliza el padre según lo que contiene.",
        ejemplo: `.tarjeta:has(img) {
    padding-top: 0;
}

label:has(input:checked) {
    font-weight: 600;
}`,
    },
    {
        grupo: "Interacción",
        propiedad: ":focus-visible",
        descripcion: "Muestra el foco solo cuando se navega con teclado.",
        ejemplo: `:focus-visible {
    outline: 3px solid rgb(21 128 61);
    outline-offset: 3px;
}`,
    },
    {
        grupo: "Interacción",
        propiedad: ":is()",
        descripcion: "Agrupa selectores y usa la especificidad del más alto.",
        ejemplo: `:is(h1, h2, h3) {
    text-wrap: balance;
}`,
    },
    {
        grupo: "Interacción",
        propiedad: "scrollbar-gutter",
        descripcion: "Reserva el hueco de la barra y evita saltos al cambiar de página.",
        ejemplo: `html {
    scrollbar-gutter: stable;
}`,
    },
    {
        grupo: "Rendimiento",
        propiedad: "@layer",
        descripcion: "Ordena la cascada aunque cambie el orden de los ficheros.",
        ejemplo: `@layer base, componentes, utilidades;

@layer base {
    h1 {
        margin: 0;
    }
}`,
    },
    {
        grupo: "Rendimiento",
        propiedad: "@property",
        descripcion: "Declara un token con tipo y valor inicial, y así se puede animar.",
        ejemplo: `@property --giro {
    syntax: "<angle>";
    inherits: false;
    initial-value: 0deg;
}`,
    },
    {
        grupo: "Rendimiento",
        propiedad: "content-visibility",
        descripcion: "Salta el dibujado de lo que está fuera de pantalla.",
        ejemplo: `.seccion {
    content-visibility: auto;
    contain-intrinsic-size: 30rem;
}`,
    },
    {
        grupo: "Rendimiento",
        propiedad: "view-transition-name",
        descripcion: "Da nombre a un bloque para animarlo con la View Transitions API.",
        ejemplo: `.tarjeta__foto {
    view-transition-name: foto;
}`,
    },
];
