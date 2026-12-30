/**
 * Demos HTML para la vista previa de cada ficha. `html` es el marcado que se
 * pinta dentro del iframe, `contexto` añade estilos y variables que el ejemplo
 * necesita para verse y `alto` ajusta la altura del marco.
 */
export const VISTAS = {
    "grid-template-columns": {
        html: `<div class="rejilla"><div>Uno</div><div>Dos</div><div>Tres</div><div>Cuatro</div></div>`,
        contexto: `.rejilla > div {
    padding: 1.25rem;
    border: 1px solid #93c5fd;
    border-radius: 0.75rem;
    background: #dbeafe;
    text-align: center;
}`,
    },
    "grid-template-areas": {
        html: `<div class="pagina"><div class="cabecera">Cabecera</div><div class="menu">Menú</div><div class="contenido">Contenido</div></div>`,
        contexto: `.cabecera {
    grid-area: cabecera;
}
.menu {
    grid-area: menu;
}
.pagina > div {
    padding: 1.25rem;
    border-radius: 0.75rem;
    text-align: center;
}
.cabecera {
    background: #fde68a;
}
.menu {
    background: #bbf7d0;
}
.contenido {
    background: #bfdbfe;
}`,
    },
    subgrid: {
        html: `<div class="tarjetas"><article class="tarjeta"><strong>Ana</strong><span>Diseño</span><em>Madrid</em></article><article class="tarjeta"><strong>Luis</strong><span>Frontend</span><em>Lima</em></article><article class="tarjeta"><strong>Marta</strong><span>Datos</span><em>Bogotá</em></article></div>`,
        contexto: `.tarjetas {
    gap: 1rem;
}
.tarjeta {
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: #e0e7ff;
    text-align: center;
}
.tarjeta strong {
    font-size: 1.6rem;
}
.tarjeta span,
.tarjeta em {
    color: #475569;
    font-style: normal;
}`,
    },
    "aspect-ratio": {
        html: `<div class="miniatura">16 : 9</div>`,
        contexto: `.miniatura {
    display: grid;
    place-items: center;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #60a5fa, #a78bfa);
    color: #ffffff;
    font-weight: 700;
}`,
    },
    inset: {
        html: `<div class="fondo">Contenido de la página</div><div class="velo"></div>`,
        contexto: `.fondo {
    display: grid;
    place-items: center;
    height: 9rem;
    border-radius: 0.75rem;
    background: #fde68a;
    color: #78350f;
    font-weight: 600;
}
.velo::after {
    content: "Capa fija a pantalla completa";
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: #ffffff;
    font-weight: 700;
}`,
    },
    "position: sticky": {
        html: `<div class="pagina-sticky"><aside class="indice">Índice</aside><div class="texto"><p>Párrafo uno con texto suficiente para llenar varias líneas de la columna.</p><p>Párrafo dos con texto suficiente para llenar varias líneas de la columna.</p><p>Párrafo tres con texto suficiente para llenar varias líneas de la columna.</p><p>Párrafo cuatro con texto suficiente para llenar varias líneas de la columna.</p><p>Párrafo cinco con texto suficiente para llenar varias líneas de la columna.</p><p>Párrafo seis con texto suficiente para llenar varias líneas de la columna.</p></div></div>`,
        contexto: `.pagina-sticky {
    display: grid;
    grid-template-columns: 10rem 1fr;
    gap: 1.25rem;
}
.indice {
    padding: 1rem;
    border-radius: 0.75rem;
    background: #fef08a;
    font-weight: 700;
    text-align: center;
}
.texto p {
    margin: 0 0 1rem;
    color: #475569;
}`,
        alto: "13rem",
    },
    "padding-inline": {
        html: `<div class="tarjeta">Contenido con relleno lateral</div>`,
        contexto: `.tarjeta {
    background: #dbeafe;
    border: 1px dashed #3b82f6;
}`,
    },
    "scroll-snap-type": {
        html: `<ul class="carrusel"><li>Diapositiva 1</li><li>Diapositiva 2</li><li>Diapositiva 3</li><li>Diapositiva 4</li></ul>`,
        contexto: `.carrusel {
    margin: 0;
    padding: 0;
    list-style: none;
    gap: 1.25rem;
}
.carrusel > li {
    flex: 0 0 75%;
    display: grid;
    place-items: center;
    height: 8rem;
    border-radius: 0.75rem;
    background: #ddd6fe;
    font-weight: 600;
}`,
    },
    "container-type": {
        html: `<div class="panel"><div class="ficha"><span class="bloque">Bloque A</span><span class="bloque">Bloque B</span></div></div>`,
        contexto: `.panel {
    border-radius: 0.75rem;
    background: #f1f5f9;
}
.ficha {
    display: grid;
    gap: 1rem;
    padding: 0.75rem;
}
.bloque {
    padding: 1.25rem;
    border-radius: 0.5rem;
    background: #bbf7d0;
    text-align: center;
    font-weight: 600;
}`,
    },
    "text-wrap: balance": {
        html: `<h1>Dominar el arte de las hojas de estilo modernas</h1>`,
        contexto: `h1 {
    max-width: 11em;
    margin: 0;
    font-size: 1.9rem;
    line-height: 1.15;
    letter-spacing: -0.02em;
}`,
    },
    "clamp()": {
        html: `<h1>Un titular que crece con el ancho</h1>`,
        contexto: `h1 {
    margin: 0;
    line-height: 1.1;
    letter-spacing: -0.02em;
}`,
    },
    "font-variant-numeric": {
        html: `<table><tbody><tr><td>1 111,00</td><td>2 222,00</td></tr><tr><td>7 777,00</td><td>1 111,00</td></tr><tr><td>4 444,00</td><td>9 999,00</td></tr></tbody></table>`,
        contexto: `table {
    width: 100%;
    border-collapse: collapse;
    font-family: ui-monospace, monospace;
    font-size: 1.7rem;
}
td {
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid #cbd5e1;
    text-align: right;
}`,
    },
    "accent-color": {
        html: `<div class="controles"><label><input type="checkbox" checked /> Aceptar los términos</label><input type="range" value="65" aria-label="Volumen" /></div>`,
        contexto: `.controles {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}
input[type="checkbox"] {
    width: 1.8rem;
    height: 1.8rem;
}
input[type="range"] {
    width: 100%;
}`,
    },
    "text-underline-offset": {
        html: `<p>Visita la <a href="#">guía de estilos</a> para ver el resultado.</p>`,
        contexto: `p {
    margin: 0;
}
a {
    color: #1d4ed8;
    font-weight: 600;
}`,
    },
    "oklch()": {
        html: `<div class="muestra"><div class="verde">Verde</div><div class="claro">Verde claro</div></div>`,
        contexto: `.muestra {
    display: flex;
    gap: 1rem;
}
.muestra > div {
    flex: 1;
    display: grid;
    place-items: center;
    height: 6rem;
    border-radius: 0.75rem;
    font-weight: 600;
}
.verde {
    background: var(--verde);
    color: #ffffff;
}
.claro {
    background: var(--verde-claro);
    color: #14532d;
}`,
    },
    "color-mix()": {
        html: `<div class="aviso">Aviso con mezcla de color</div>`,
        contexto: `:root {
    --verde: oklch(0.55 0.14 150);
}
.aviso {
    padding: 1.5rem;
    border: 1px solid color-mix(in oklab, var(--verde) 45%, white);
    border-radius: 0.75rem;
    color: #14532d;
    font-weight: 600;
}`,
    },
    "light-dark()": {
        html: `<p>El fondo y el texto cambian con el tema del sistema.</p>`,
        contexto: `body {
    color: light-dark(rgb(15 23 42), rgb(241 245 249));
}
p {
    margin: 0;
}`,
    },
    "backdrop-filter": {
        html: `<div class="fondo">Color y texto detrás de la capa</div><div class="cabecera">Cabecera translúcida</div>`,
        contexto: `.fondo {
    display: grid;
    place-items: center;
    height: 8rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #38bdf8, #a78bfa, #f472b6);
    color: #0f172a;
    font-weight: 700;
}
.cabecera {
    position: relative;
    margin: -2.5rem 1rem 0;
    padding: 1.25rem;
    border: 1px solid #e2e8f0;
    border-radius: 0.75rem;
    text-align: center;
    font-weight: 600;
    color: #0f172a;
}`,
    },
    "mask-image": {
        html: `<div class="fundido">Este bloque se desvanece por la parte inferior gracias a la máscara.</div>`,
        contexto: `.fundido {
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: #fee2e2;
    color: #7f1d1d;
}`,
    },
    filter: {
        html: `<div class="comparacion"><div class="foto">Con filtro</div><div class="original">Sin filtro</div></div>`,
        contexto: `.comparacion {
    display: flex;
    gap: 1rem;
}
.comparacion > div {
    flex: 1;
    display: grid;
    place-items: center;
    height: 6rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #f97316, #22c55e, #3b82f6);
    color: #ffffff;
    font-weight: 700;
}`,
    },
    ":has()": {
        html: `<div class="tarjeta"><img alt="Miniatura" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='50'%3E%3Crect width='120' height='50' fill='%2360a5fa'/%3E%3C/svg%3E" /></div><label><input type="checkbox" checked /> Opción marcada</label>`,
        contexto: `.tarjeta {
    padding-top: 2.5rem;
    border-radius: 0.75rem;
    background: #e0f2fe;
}
.tarjeta img {
    display: block;
    width: 100%;
    height: 5rem;
    border-radius: 0.5rem;
    object-fit: cover;
}
label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 1.25rem;
}`,
    },
    ":focus-visible": {
        html: `<div class="foco"><input type="text" value="Campo enfocado" aria-label="Campo enfocado" autofocus /><a href="#">Enlace</a></div><script>document.querySelector(".foco input").focus();</script>`,
        contexto: `.foco {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
}
input,
a {
    padding: 0.75rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 0.5rem;
    background: #ffffff;
    color: #0f172a;
    font: inherit;
    text-decoration: none;
}`,
    },
    ":is()": {
        html: `<h1>Elegir bien los selectores</h1><h2>agrupa y simplifica</h2><h3>y equilibra las líneas</h3>`,
        contexto: `h1,
h2,
h3 {
    margin: 0 0 0.6rem;
    max-width: 11em;
    line-height: 1.15;
}
h1 {
    font-size: 1.9rem;
}
h2 {
    font-size: 1.6rem;
}
h3 {
    font-size: 1.4rem;
}`,
    },
    "scrollbar-gutter": {
        html: `<div class="lista"><div class="bloque">Bloque 1</div><div class="bloque">Bloque 2</div><div class="bloque">Bloque 3</div><div class="bloque">Bloque 4</div><div class="bloque">Bloque 5</div><div class="bloque">Bloque 6</div></div>`,
        contexto: `.lista {
    display: grid;
    gap: 0.75rem;
}
.bloque {
    padding: 1.25rem;
    border-radius: 0.75rem;
    background: #e0e7ff;
    font-weight: 600;
}`,
        alto: "12rem",
    },
    "@layer": {
        html: `<h1>Título sin margen</h1><p>Las capas ordenan la cascada.</p>`,
        contexto: `h1 {
    font-size: 1.9rem;
    line-height: 1.1;
    color: #14532d;
}
p {
    margin: 0.75rem 0 0;
    color: #475569;
}`,
    },
    "@property": {
        html: `<div class="rueda">Giro</div>`,
        contexto: `.rueda {
    display: grid;
    place-items: center;
    width: 6rem;
    height: 6rem;
    border-radius: 50%;
    background: conic-gradient(#34d399, #60a5fa, #f472b6, #34d399);
    color: #ffffff;
    font-weight: 700;
    animation: girar 2.5s linear infinite;
}
@keyframes girar {
    to {
        --giro: 360deg;
        transform: rotate(var(--giro));
    }
}
@media (prefers-reduced-motion: reduce) {
    .rueda {
        animation: none;
    }
}`,
    },
    "content-visibility": {
        html: `<div class="seccion"><h2>Sección 1</h2><p>Contenido que el navegador puede saltar si no está en pantalla.</p></div><div class="seccion"><h2>Sección 2</h2><p>Contenido que el navegador puede saltar si no está en pantalla.</p></div><div class="seccion"><h2>Sección 3</h2><p>Contenido que el navegador puede saltar si no está en pantalla.</p></div><div class="seccion"><h2>Sección 4</h2><p>Contenido que el navegador puede saltar si no está en pantalla.</p></div>`,
        contexto: `.seccion {
    padding: 1.25rem;
    border: 1px solid #e2e8f0;
    border-radius: 0.75rem;
    background: #f8fafc;
    margin-bottom: 1rem;
}
.seccion h2 {
    margin: 0 0 0.4rem;
    font-size: 1.6rem;
}
.seccion p {
    margin: 0;
    color: #475569;
}`,
        alto: "12rem",
    },
    "view-transition-name": {
        html: `<div class="tarjeta__foto">Foto lista para la transición</div><p class="nota">El navegador puede animar este bloque al cambiar de vista.</p>`,
        contexto: `.tarjeta__foto {
    display: grid;
    place-items: center;
    height: 6rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #f59e0b, #ec4899);
    color: #ffffff;
    font-weight: 700;
    text-align: center;
}
.nota {
    margin: 0.75rem 0 0;
    color: #475569;
}`,
    },
};
