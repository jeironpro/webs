const CLAVE_ALMACEN = "plan-examenes.v1";

const MODULOS = [
    { codigo: "PROG", nombre: "Programación" },
    { codigo: "BBDD", nombre: "Bases de datos" },
    { codigo: "EDS", nombre: "Entornos de desarrollo" },
    { codigo: "LMSGI", nombre: "Lenguajes de marcas" },
    { codigo: "SI", nombre: "Sistemas informáticos" },
    { codigo: "AD", nombre: "Acceso a datos" },
    { codigo: "DI", nombre: "Desarrollo de interfaces" },
    { codigo: "PMDM", nombre: "Multimedia y móviles" },
    { codigo: "PSP", nombre: "Servicios y procesos" },
    { codigo: "SGE", nombre: "Gestión empresarial" },
    { codigo: "DWE", nombre: "Despliegue de aplicaciones" },
    { codigo: "FOL", nombre: "Formación y orientación" },
    { codigo: "EIE", nombre: "Empresa e iniciativa" },
];

const TIPOS = {
    examen: "Examen",
    entrega: "Entrega",
    practica: "Práctica",
};

const formulario = document.getElementById("formulario-nueva");
const campoTitulo = document.getElementById("campo-titulo");
const campoModulo = document.getElementById("campo-modulo");
const campoTipo = document.getElementById("campo-tipo");
const campoFecha = document.getElementById("campo-fecha");
const filtroModulo = document.getElementById("filtro-modulo");
const mensaje = document.getElementById("estado");
const vacio = document.getElementById("vacio");
const listaPendientes = document.getElementById("pendientes");
const listaHechas = document.getElementById("hechas");
const tituloHechas = document.getElementById("hechas-titulo");
const notaLleno = document.querySelector(".plan-hechas__nota");
const siguienteTexto = document.getElementById("siguiente-texto");
const siguienteCuenta = document.getElementById("siguiente-cuenta");

let pruebas = cargar();

function cargar() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_ALMACEN));
        if (!datos || !Array.isArray(datos.pruebas)) return [];
        return datos.pruebas
            .filter(
                (prueba) =>
                    prueba && typeof prueba.titulo === "string" && typeof prueba.fecha === "string"
            )
            .map((prueba) => ({
                id: typeof prueba.id === "string" ? prueba.id : nuevoId(),
                titulo: prueba.titulo,
                modulo: moduloDe(prueba.modulo).codigo,
                tipo: Object.keys(TIPOS).includes(prueba.tipo) ? prueba.tipo : "examen",
                fecha: prueba.fecha,
                hecha: prueba.hecha === true,
            }));
    } catch {
        return [];
    }
}

function guardar() {
    try {
        localStorage.setItem(CLAVE_ALMACEN, JSON.stringify({ version: 1, pruebas }));
    } catch {
        /* sin espacio o sin permiso: se sigue usando en memoria */
    }
}

function nuevoId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `p-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function moduloDe(codigo) {
    return MODULOS.find((modulo) => modulo.codigo === codigo) ?? MODULOS[0];
}

function fechaDeHoy() {
    const hoy = new Date();
    return Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
}

function partes(fecha) {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    return { anio, mes, dia };
}

function instante(fecha) {
    const { anio, mes, dia } = partes(fecha);
    return Date.UTC(anio, mes - 1, dia);
}

function diasHasta(fecha) {
    return Math.round((instante(fecha) - fechaDeHoy()) / 86400000);
}

function textoCuenta(fecha, hecha) {
    if (hecha) return "hecha";
    const dias = diasHasta(fecha);
    if (dias === 0) return "hoy";
    if (dias === 1) return "mañana";
    if (dias > 1) return `en ${dias} días`;
    if (dias === -1) return "ayer";
    return `hace ${Math.abs(dias)} días`;
}

function textoFecha(fecha) {
    const { anio, mes, dia } = partes(fecha);
    return new Date(Date.UTC(anio, mes - 1, dia)).toLocaleDateString("es-ES", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function textoFechaCorta(fecha) {
    const { anio, mes, dia } = partes(fecha);
    return new Date(Date.UTC(anio, mes - 1, dia)).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
    });
}

function ordenar(lista) {
    return [...lista].sort(
        (a, b) => a.fecha.localeCompare(b.fecha) || a.titulo.localeCompare(b.titulo, "es")
    );
}

function construirPrueba(prueba) {
    const elemento = document.createElement("li");
    elemento.className = "plan-prueba";
    elemento.dataset.id = prueba.id;

    const dias = diasHasta(prueba.fecha);
    if (prueba.hecha) {
        elemento.classList.add("plan-prueba--hecha");
    } else if (dias < 0) {
        elemento.classList.add("plan-prueba--pasada");
    } else if (dias <= 3) {
        elemento.classList.add("plan-prueba--urgente");
    }

    const cuerpo = document.createElement("div");
    cuerpo.className = "plan-prueba__cuerpo";

    const titulo = document.createElement("h3");
    titulo.className = "plan-prueba__titulo";
    titulo.textContent = prueba.titulo;

    const meta = document.createElement("p");
    meta.className = "plan-prueba__meta";

    const modulo = moduloDe(prueba.modulo);
    const chipModulo = document.createElement("span");
    chipModulo.className = "plan-chip";
    chipModulo.textContent = modulo.codigo;
    chipModulo.title = modulo.nombre;

    const chipTipo = document.createElement("span");
    chipTipo.className = "plan-chip plan-chip--tipo";
    chipTipo.textContent = TIPOS[prueba.tipo];

    const fecha = document.createElement("time");
    fecha.className = "plan-prueba__fecha";
    fecha.dateTime = prueba.fecha;
    fecha.textContent = textoFecha(prueba.fecha);

    meta.append(chipModulo, chipTipo, fecha);
    cuerpo.append(titulo, meta);

    const cuenta = document.createElement("span");
    cuenta.className = "plan-cuenta";
    cuenta.textContent = textoCuenta(prueba.fecha, prueba.hecha);
    if (prueba.hecha) cuenta.classList.add("plan-cuenta--hecha");
    else if (dias <= 3) cuenta.classList.add("plan-cuenta--urgente");

    const acciones = document.createElement("div");
    acciones.className = "plan-prueba__acciones";

    const marcar = document.createElement("button");
    marcar.className = "plan-btn plan-btn--ghost";
    marcar.type = "button";
    marcar.dataset.accion = "marcar";
    marcar.textContent = prueba.hecha ? "Deshacer" : "Hecha";
    marcar.setAttribute(
        "aria-label",
        `${prueba.hecha ? "Deshacer" : "Marcar como hecha"}: ${prueba.titulo}`
    );

    const borrar = document.createElement("button");
    borrar.className = "plan-btn plan-btn--ghost";
    borrar.type = "button";
    borrar.dataset.accion = "borrar";
    borrar.textContent = "Borrar";
    borrar.setAttribute("aria-label", `Borrar ${prueba.titulo}`);

    acciones.append(marcar, borrar);
    elemento.append(cuerpo, cuenta, acciones);
    return elemento;
}

function render() {
    const filtro = filtroModulo.value;
    const visibles = pruebas.filter((prueba) => !filtro || prueba.modulo === filtro);
    const pendientes = ordenar(visibles.filter((prueba) => !prueba.hecha));
    const hechas = ordenar(visibles.filter((prueba) => prueba.hecha)).reverse();

    listaPendientes.replaceChildren(...pendientes.map(construirPrueba));
    listaHechas.replaceChildren(...hechas.map(construirPrueba));

    vacio.hidden = pendientes.length > 0;
    if (pendientes.length === 0) {
        const texto = vacio.querySelector(".plan-vacio__texto");
        texto.textContent = filtro
            ? "No hay pruebas pendientes en este módulo."
            : "No hay pruebas pendientes. Añade la primera con el formulario.";
    }

    tituloHechas.textContent = `Hechas (${hechas.length})`;
    notaLleno.hidden = hechas.length > 0;

    const siguientes = ordenar(pruebas.filter((prueba) => !prueba.hecha));
    if (siguientes.length === 0) {
        siguienteTexto.textContent = "Todavía no hay pruebas pendientes.";
        siguienteCuenta.textContent = "";
        return;
    }
    const proxima = siguientes[0];
    const modulo = moduloDe(proxima.modulo);
    siguienteTexto.textContent = `${proxima.titulo} · ${modulo.nombre} · ${textoFechaCorta(
        proxima.fecha
    )}`;
    siguienteCuenta.textContent = textoCuenta(proxima.fecha, false);
}

function avisar(texto, error = false) {
    mensaje.textContent = texto;
    mensaje.classList.toggle("plan-estado--error", error);
}

function anadir(evento) {
    evento.preventDefault();
    const titulo = campoTitulo.value.trim().replace(/\s+/g, " ");
    const fecha = campoFecha.value;

    if (titulo.length < 3) {
        avisar("Escribe un título de al menos 3 letras.", true);
        campoTitulo.focus();
        return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(instante(fecha))) {
        avisar("Elige una fecha válida.", true);
        campoFecha.focus();
        return;
    }

    const prueba = {
        id: nuevoId(),
        titulo,
        modulo: campoModulo.value,
        tipo: campoTipo.value,
        fecha,
        hecha: false,
    };
    pruebas.push(prueba);
    guardar();

    campoTitulo.value = "";
    campoFecha.value = "";
    render();
    avisar(`«${titulo}» añadida al ${textoFechaCorta(fecha)}.`);
    campoTitulo.focus();
}

function cambiarEstado(id) {
    const prueba = pruebas.find((item) => item.id === id);
    if (!prueba) return;
    prueba.hecha = !prueba.hecha;
    guardar();
    render();
    avisar(
        prueba.hecha
            ? `«${prueba.titulo}» marcada como hecha.`
            : `«${prueba.titulo}» pendiente otra vez.`
    );
}

function borrar(id) {
    const prueba = pruebas.find((item) => item.id === id);
    if (!prueba) return;
    if (!window.confirm(`¿Borrar «${prueba.titulo}» del plan?`)) return;
    pruebas = pruebas.filter((item) => item.id !== id);
    guardar();
    render();
    avisar(`«${prueba.titulo}» borrada.`);
}

function accionar(evento) {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;
    const elemento = boton.closest(".plan-prueba");
    if (!elemento) return;
    if (boton.dataset.accion === "marcar") cambiarEstado(elemento.dataset.id);
    else borrar(elemento.dataset.id);
}

function rellenarModulos() {
    MODULOS.forEach((modulo) => {
        const opcion = document.createElement("option");
        opcion.value = modulo.codigo;
        opcion.textContent = `${modulo.codigo} · ${modulo.nombre}`;
        campoModulo.append(opcion);

        const opcionFiltro = document.createElement("option");
        opcionFiltro.value = modulo.codigo;
        opcionFiltro.textContent = modulo.nombre;
        filtroModulo.append(opcionFiltro);
    });

    const todos = document.createElement("option");
    todos.value = "";
    todos.textContent = "Todos los módulos";
    filtroModulo.prepend(todos);
    filtroModulo.value = "";
}

function prepararFecha() {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 7);
    campoFecha.value = fecha.toISOString().slice(0, 10);
}

document.querySelectorAll("[data-year]").forEach((nodo) => {
    nodo.textContent = String(new Date().getFullYear());
});

rellenarModulos();
prepararFecha();
formulario.addEventListener("submit", anadir);
listaPendientes.addEventListener("click", accionar);
listaHechas.addEventListener("click", accionar);
filtroModulo.addEventListener("change", render);
render();
