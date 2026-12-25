import { PROPIEDADES } from "./datos.js";

const grupos = document.getElementById("grupos");
const buscador = document.getElementById("buscador");
const cuenta = document.getElementById("cuenta");
const aviso = document.getElementById("aviso");
const sinResultados = document.getElementById("sin-resultados");

const fichas = [];
const secciones = [];

function construirVistaPrevia(dato) {
    const base = `
        * { box-sizing: border-box; }
        body { margin: 0; padding: 12px; background: #ffffff; color: #1f2937; font-family: system-ui, sans-serif; font-size: 13px; line-height: 1.45; }
        .pagina { display: grid; gap: 10px; }
        .pagina__lateral { padding: 8px; background: #f1f5f9; border-radius: 6px; }
        .rejilla { display: grid; gap: 6px; }
        .rejilla > div, .tarjetas > .tarjeta, .carrusel > div { padding: 8px; background: #e2e8f0; border-radius: 6px; }
        .tarjetas { display: flex; flex-wrap: wrap; gap: 8px; }
        .tarjeta { flex: 1 1 100px; padding: 8px; border: 1px solid #d7dee8; border-radius: 8px; background: #ffffff; }
        .tarjeta__foto, .miniatura, .foto { height: 38px; border-radius: 5px; background: linear-gradient(135deg, #cbd5e1, #94a3b8); }
        .miniatura { height: auto; aspect-ratio: 16 / 9; }
        .panel { padding: 10px; border: 1px solid #d7dee8; border-radius: 8px; }
        .aviso { padding: 8px; border-radius: 6px; background: #e0f2fe; color: #075985; }
        .cabecera { padding: 8px 10px; border-radius: 6px; background: #f1f5f9; }
        .indice, .fundido { padding: 8px; border-radius: 6px; background: #f8fafc; border: 1px dashed #cbd5e1; }
        .velo { padding: 8px; border-radius: 6px; background: rgba(15, 23, 42, 0.55); color: #ffffff; }
        .carrusel { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
        .carrusel > div { min-width: 70px; text-align: center; }
        .seccion { display: block; }
        h1 { margin: 0 0 8px; font-size: 20px; }
        table { border-collapse: collapse; width: 100%; }
        td { padding: 6px 8px; border: 1px solid #d7dee8; text-align: right; }
        a { color: #1d4ed8; }
        input[type="checkbox"] { width: 16px; height: 16px; }
    `;
    const demo = `
        <div class="pagina">
            <header class="cabecera"><h1>Vista previa</h1></header>
            <main class="pagina__principal seccion panel">
                <div class="rejilla"><div>Uno</div><div>Dos</div><div>Tres</div></div>
                <div class="tarjetas">
                    <div class="tarjeta"><div class="tarjeta__foto"></div><h2>Tarjeta</h2><p>Texto de ejemplo.</p></div>
                    <div class="tarjeta"><div class="tarjeta__foto"></div><h2>Otra</h2><p>Texto breve.</p></div>
                </div>
                <p class="aviso">Aviso de ejemplo</p>
                <p>Texto normal con <a href="#">un enlace</a>.</p>
                <div class="miniatura"></div>
                <div class="velo">Capa superpuesta</div>
                <div class="indice">Índice</div>
                <div class="carrusel"><div>1</div><div>2</div><div>3</div></div>
                <div class="fundido">Contenido con fundido</div>
                <div class="foto"></div>
                <table><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr></table>
                <label><input type="checkbox" checked /> Aceptar</label>
            </main>
            <aside class="pagina__lateral">Lateral</aside>
        </div>
    `;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8" /><style>${base}</style><style>${dato.ejemplo}</style></head><body>${demo}</body></html>`;
}

function crearFicha(dato, indice) {
    const ficha = document.createElement("article");
    ficha.className = "css-ficha";

    const nombre = document.createElement("h3");
    nombre.className = "css-ficha__nombre";
    const codigoNombre = document.createElement("code");
    codigoNombre.textContent = dato.propiedad;
    nombre.append(codigoNombre);

    const texto = document.createElement("p");
    texto.className = "css-ficha__texto";
    texto.textContent = dato.descripcion;

    const vista = document.createElement("div");
    vista.className = "css-ficha__vista";
    const marco = document.createElement("iframe");
    marco.title = `Vista previa de ${dato.propiedad}`;
    marco.loading = "lazy";
    marco.setAttribute("sandbox", "");
    marco.srcdoc = construirVistaPrevia(dato);
    vista.append(marco);

    const bloque = document.createElement("div");
    bloque.className = "css-ficha__codigo";

    const pre = document.createElement("pre");
    const codigo = document.createElement("code");
    codigo.textContent = dato.ejemplo;
    pre.append(codigo);

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "css-copiar";
    boton.dataset.indice = String(indice);
    boton.textContent = "Copiar";
    boton.setAttribute("aria-label", `Copiar el ejemplo de ${dato.propiedad}`);

    bloque.append(pre, boton);
    ficha.append(nombre, texto, vista, bloque);

    fichas.push({
        elemento: ficha,
        busqueda: `${dato.grupo} ${dato.propiedad} ${dato.descripcion}`.toLowerCase(),
    });
    return ficha;
}

function pintar() {
    const nombres = [...new Set(PROPIEDADES.map((dato) => dato.grupo))];
    nombres.forEach((nombre, posicion) => {
        const seccion = document.createElement("section");
        seccion.className = "css-grupo";
        seccion.setAttribute("aria-labelledby", `grupo-${posicion}`);

        const titulo = document.createElement("h2");
        titulo.className = "css-grupo__titulo";
        titulo.id = `grupo-${posicion}`;
        titulo.textContent = nombre;

        const contenedor = document.createElement("div");
        contenedor.className = "css-fichas";

        PROPIEDADES.forEach((dato, indice) => {
            if (dato.grupo === nombre) contenedor.append(crearFicha(dato, indice));
        });

        seccion.append(titulo, contenedor);
        grupos.append(seccion);
        secciones.push({ elemento: seccion, contenedor });
    });
    actualizarCuenta(PROPIEDADES.length);
}

function actualizarCuenta(visibles) {
    const total = PROPIEDADES.length;
    cuenta.textContent =
        visibles === total ? `${total} propiedades` : `${visibles} de ${total} propiedades`;
}

function filtrar() {
    const termino = buscador.value.trim().toLowerCase();
    let visibles = 0;

    secciones.forEach(({ elemento, contenedor }) => {
        let enSeccion = 0;
        [...contenedor.children].forEach((ficha) => {
            const indice = fichas.findIndex((item) => item.elemento === ficha);
            const coincide = termino === "" || fichas[indice].busqueda.includes(termino);
            ficha.hidden = !coincide;
            if (coincide) enSeccion += 1;
        });
        elemento.hidden = enSeccion === 0;
        visibles += enSeccion;
    });

    sinResultados.hidden = visibles > 0;
    actualizarCuenta(visibles);
}

function copiarConTextarea(texto) {
    const area = document.createElement("textarea");
    area.className = "css-portapapeles";
    area.value = texto;
    document.body.append(area);
    area.select();
    area.setSelectionRange(0, texto.length);
    let copiado = false;
    try {
        copiado = document.execCommand("copy");
    } catch {
        copiado = false;
    }
    area.remove();
    return copiado;
}

async function copiarTexto(texto) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
            await navigator.clipboard.writeText(texto);
            return true;
        } catch {
            return copiarConTextarea(texto);
        }
    }
    return copiarConTextarea(texto);
}

async function copiar(indice, boton) {
    const { propiedad, ejemplo } = PROPIEDADES[indice];
    const copiado = await copiarTexto(ejemplo);
    if (!copiado) {
        aviso.textContent = "El navegador no dejó copiar. Selecciona el código a mano.";
        return;
    }
    boton.textContent = "Copiado";
    boton.dataset.copiado = "si";
    aviso.textContent = `Ejemplo de ${propiedad} copiado.`;
    setTimeout(() => {
        boton.textContent = "Copiar";
        delete boton.dataset.copiado;
    }, 1600);
}

grupos.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-indice]");
    if (boton) copiar(Number(boton.dataset.indice), boton);
});

buscador.addEventListener("input", filtrar);

document.querySelectorAll("[data-year]").forEach((nodo) => {
    nodo.textContent = String(new Date().getFullYear());
});

pintar();
filtrar();
