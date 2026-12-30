import { PROPIEDADES } from "./datos.js";
import { VISTAS } from "./vistas.js";

const grupos = document.getElementById("grupos");
const buscador = document.getElementById("buscador");
const cuenta = document.getElementById("cuenta");
const aviso = document.getElementById("aviso");
const sinResultados = document.getElementById("sin-resultados");
const modalVista = document.getElementById("modal-vista");
const modalTitulo = document.getElementById("modal-vista-titulo");
const modalCuerpo = document.getElementById("modal-vista-cuerpo");
const modalCerrar = modalVista.querySelector("[data-cerrar-vista]");

const ESTILO_BASE = `
html {
    font-size: 62.5%;
    color-scheme: light;
}
body {
    margin: 0;
    padding: 10px;
    background: #f8fafc;
    color: #1e293b;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 1.5rem;
    line-height: 1.4;
}
`;

const fichas = [];
const secciones = [];

function crearMarco(dato, vista) {
    const marco = document.createElement("iframe");
    marco.className = "css-modal__vista";
    marco.title = `Vista previa de ${dato.propiedad}`;
    marco.setAttribute("sandbox", "allow-scripts");
    if (vista.alto) marco.style.height = vista.alto;
    marco.srcdoc = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<style>${ESTILO_BASE}${vista.contexto ?? ""}</style>
<style>${dato.ejemplo}</style>
</head>
<body>${vista.html}</body>
</html>`;
    return marco;
}

function abrirVista(indice) {
    const dato = PROPIEDADES[indice];
    const vista = VISTAS[dato.propiedad] ?? { html: "" };
    modalTitulo.textContent = dato.propiedad;
    modalCuerpo.replaceChildren(crearMarco(dato, vista));
    modalVista.showModal();
    modalCerrar.focus();
}

function cerrarVista() {
    if (modalVista.open) modalVista.close();
}

modalCerrar.addEventListener("click", cerrarVista);

modalVista.addEventListener("click", (evento) => {
    if (evento.target === modalVista) cerrarVista();
});

modalVista.addEventListener("close", () => {
    if (!modalVista.open) modalCuerpo.replaceChildren();
});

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

    const botonVista = document.createElement("button");
    botonVista.type = "button";
    botonVista.className = "css-vista";
    botonVista.dataset.vista = String(indice);
    botonVista.textContent = "Vista previa";
    botonVista.setAttribute("aria-label", `Ver la vista previa de ${dato.propiedad}`);

    bloque.append(pre, boton);
    ficha.append(nombre, texto, botonVista, bloque);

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
    const botonVista = evento.target.closest("button[data-vista]");
    if (botonVista) {
        abrirVista(Number(botonVista.dataset.vista));
        return;
    }
    const boton = evento.target.closest("button[data-indice]");
    if (boton) copiar(Number(boton.dataset.indice), boton);
});

buscador.addEventListener("input", filtrar);

document.querySelectorAll("[data-year]").forEach((nodo) => {
    nodo.textContent = String(new Date().getFullYear());
});

pintar();
filtrar();
