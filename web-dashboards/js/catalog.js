const DOMINIOS = {
    administracion: "Admin",
    finanzas: "Finanzas",
    monitoreo: "Monitoreo",
    analitica: "Analítica",
    soporte: "Soporte",
};

const ESTADOS = {
    live: "en vivo",
    pendiente: "pendiente",
    externo: "externo",
};

const $ = (id) => document.getElementById(id);
const elLista = $("noc-lista");
const elContador = $("noc-contador");
const elDominios = $("noc-dominios");
const elBusqueda = $("noc-cerca");
const elVacio = $("noc-vacio");
const elVacioMensaje = $("noc-vacio-mensaje");
const elDestacados = $("noc-destacados");
const elOrden = $("noc-orden");

const colacion = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

const estado = {
    dashboards: [],
    dominios: [],
    dominio: "todas",
    consulta: "",
    destacados: false,
    orden: "az",
};

function nodo(tag, clase, texto) {
    const elemento = document.createElement(tag);
    if (clase) elemento.setAttribute("class", clase);
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function icono(nombre) {
    const span = nodo("span", "material-symbols-outlined", nombre);
    span.setAttribute("aria-hidden", "true");
    return span;
}

function etiqueta(texto, clase) {
    return nodo("span", `noc-etiqueta ${clase}`.trim(), texto);
}

function construirFila(dashboard, indice) {
    const fila = nodo("li", "noc-fila");
    fila.dataset.dominio = dashboard.categorias[0];

    const numero = nodo("span", "noc-fila__num", String(indice + 1).padStart(2, "0"));

    const media = nodo("a", "noc-fila__media");
    media.href = dashboard.url;
    media.setAttribute("aria-label", `Abrir ${dashboard.titulo}`);
    const imagen = document.createElement("img");
    imagen.src = dashboard.screenshot;
    imagen.alt = "";
    imagen.width = 1280;
    imagen.height = 800;
    imagen.loading = "lazy";
    media.append(imagen);

    const cuerpo = nodo("div", "noc-fila__cuerpo");

    const cabecera = nodo("div", "noc-fila__cabecera");
    const titulo = nodo("h3", "noc-fila__titulo");
    const enlace = nodo("a", "", dashboard.titulo);
    enlace.href = dashboard.url;
    titulo.append(enlace);
    cabecera.append(titulo);

    const estadoClase = dashboard.estado === "live" ? "noc-etiqueta--vivo" : "";
    cabecera.append(etiqueta(ESTADOS[dashboard.estado] ?? dashboard.estado, estadoClase));
    if (dashboard.destacado) {
        cabecera.append(icono("star"));
    }

    const descripcion = nodo("p", "noc-fila__desc", dashboard.descripcion);

    const etiquetas = nodo("div", "noc-etiquetas");
    etiquetas.append(
        etiqueta(
            DOMINIOS[dashboard.categorias[0]] ?? dashboard.categorias[0],
            "noc-etiqueta--dominio"
        )
    );
    dashboard.stack.forEach((stack) => etiquetas.append(etiqueta(stack, "")));

    const acciones = nodo("div", "noc-fila__acciones");
    const abrir = nodo("a", "noc-btn");
    abrir.href = dashboard.url;
    abrir.append("Abrir", icono("arrow_forward"));
    const codigo = nodo("a", "noc-btn noc-btn--fantasma");
    codigo.href = dashboard.repo;
    codigo.setAttribute("rel", "noreferrer");
    codigo.target = "_blank";
    codigo.append(icono("code"), "Código");
    acciones.append(abrir, codigo);

    cuerpo.append(cabecera, descripcion, etiquetas, acciones);
    fila.append(numero, media, cuerpo);
    return fila;
}

function filtrar() {
    const consulta = estado.consulta.trim().toLowerCase();
    return estado.dashboards.filter((dashboard) => {
        if (estado.dominio !== "todas" && !dashboard.categorias.includes(estado.dominio)) {
            return false;
        }
        if (estado.destacados && !dashboard.destacado) return false;
        if (!consulta) return true;
        const texto = `${dashboard.titulo} ${dashboard.descripcion} ${dashboard.tags.join(
            " "
        )} ${dashboard.stack.join(" ")} ${dashboard.id}`.toLowerCase();
        return texto.includes(consulta);
    });
}

function ordenar(lista) {
    const porTitulo = (a, b) => colacion.compare(a.titulo, b.titulo);
    const copia = [...lista];
    if (estado.orden === "za") return copia.sort(porTitulo).reverse();
    if (estado.orden === "destacados") {
        return copia.sort((a, b) => Number(b.destacado) - Number(a.destacado) || porTitulo(a, b));
    }
    return copia.sort(porTitulo);
}

function renderizar() {
    const resultados = ordenar(filtrar());
    elLista.replaceChildren(...resultados.map(construirFila));
    elLista.removeAttribute("data-esqueleto-carga");
    elLista.removeAttribute("aria-busy");

    const total = estado.dashboards.length;
    elContador.textContent =
        resultados.length === total
            ? `${total} paneles`
            : `${resultados.length} de ${total} paneles`;

    const vacio = resultados.length === 0;
    elVacio.hidden = !vacio;
    if (vacio) {
        const motivos = [];
        if (estado.consulta) motivos.push(`«${estado.consulta}»`);
        if (estado.dominio !== "todas") motivos.push(DOMINIOS[estado.dominio] ?? estado.dominio);
        if (estado.destacados) motivos.push("destacados");
        elVacioMensaje.textContent = motivos.length
            ? `Sin paneles para ${motivos.join(" y ")}.`
            : "Sin paneles.";
    }
}

function construirFiltros() {
    const botones = [
        ["todas", "Todos"],
        ...estado.dominios.map((dominio) => [dominio, DOMINIOS[dominio] ?? dominio]),
    ];
    botones.forEach(([valor, texto]) => {
        const boton = nodo("button", "noc-chip", texto);
        boton.type = "button";
        boton.setAttribute("aria-pressed", String(valor === estado.dominio));
        boton.addEventListener("click", () => {
            estado.dominio = valor;
            elDominios
                .querySelectorAll(".noc-chip")
                .forEach((otro) => otro.setAttribute("aria-pressed", String(otro === boton)));
            renderizar();
        });
        elDominios.append(boton);
    });
}

function rellenarMarcador() {
    const datos = {
        total: estado.dashboards.length,
        dominios: estado.dominios.length,
        destacados: estado.dashboards.filter((dashboard) => dashboard.destacado).length,
    };
    document.querySelectorAll("[data-stats]").forEach((elemento) => {
        elemento.textContent = String(datos[elemento.dataset.stats] ?? 0);
    });
}

function actualizarAnio() {
    const anio = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach((elemento) => {
        elemento.textContent = anio;
    });
}

async function iniciar() {
    actualizarAnio();

    elBusqueda.addEventListener("input", () => {
        clearTimeout(estado.temporizador);
        estado.temporizador = setTimeout(() => {
            estado.consulta = elBusqueda.value;
            renderizar();
        }, 150);
    });

    elDestacados.addEventListener("click", () => {
        estado.destacados = !estado.destacados;
        elDestacados.setAttribute("aria-pressed", String(estado.destacados));
        renderizar();
    });

    elOrden.addEventListener("change", () => {
        estado.orden = elOrden.value;
        renderizar();
    });

    $("noc-reset").addEventListener("click", () => {
        estado.consulta = "";
        estado.dominio = "todas";
        estado.destacados = false;
        elBusqueda.value = "";
        elDestacados.setAttribute("aria-pressed", "false");
        elDominios
            .querySelectorAll(".noc-chip")
            .forEach((boton) => boton.setAttribute("aria-pressed", "false"));
        elDominios.querySelector(".noc-chip").setAttribute("aria-pressed", "true");
        renderizar();
    });

    const respuesta = await fetch("./assets/projects.json");
    const datos = await respuesta.json();
    estado.dashboards = datos.dashboards;
    estado.dominios = [...new Set(estado.dashboards.flatMap((d) => d.categorias))];

    construirFiltros();
    rellenarMarcador();
    renderizar();
}

iniciar().catch(() => {
    elLista.replaceChildren();
    elLista.removeAttribute("data-esqueleto-carga");
    elLista.removeAttribute("aria-busy");
    elContador.textContent = "No se pudo cargar la sala.";
});
