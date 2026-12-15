const CLAVE_ALMACEN = "habitos.v1";
const DIAS_MAPA = 84;
const MILISEGUNDOS_DIA = 86400000;

const formulario = document.getElementById("formulario-nuevo");
const campoNombre = document.getElementById("campo-nombre");
const mensaje = document.getElementById("estado");
const lista = document.getElementById("habitos");
const vacio = document.getElementById("vacio");
const resumenHoy = document.getElementById("resumen-hoy");
const fechaHoy = document.getElementById("fecha-hoy");
const barraRelleno = document.getElementById("barra-relleno");

let habitos = cargar();

function clave(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
}

function claveDeHoy() {
    return clave(new Date());
}

function cargar() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_ALMACEN));
        if (!datos || !Array.isArray(datos.habitos)) return [];
        return datos.habitos
            .filter((habito) => habito && typeof habito.nombre === "string")
            .map((habito) => ({
                id: typeof habito.id === "string" ? habito.id : nuevoId(),
                nombre: habito.nombre,
                dias: Array.isArray(habito.dias)
                    ? habito.dias.filter((d) => typeof d === "string")
                    : [],
            }));
    } catch {
        return [];
    }
}

function guardar() {
    try {
        localStorage.setItem(CLAVE_ALMACEN, JSON.stringify({ version: 1, habitos }));
        return true;
    } catch {
        return false;
    }
}

function nuevoId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `h-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function estaHecho(habito, dia) {
    return habito.dias.includes(dia);
}

function contarSeguidos(dias) {
    const marcados = new Set(dias);
    const cursor = new Date();
    if (!marcados.has(clave(cursor))) {
        cursor.setDate(cursor.getDate() - 1);
    }
    let racha = 0;
    while (marcados.has(clave(cursor))) {
        racha += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return racha;
}

function mejorRacha(dias) {
    const ordenados = [...new Set(dias)].sort();
    let mejor = 0;
    let actual = 0;
    let anterior = null;
    ordenados.forEach((dia) => {
        const fecha = new Date(`${dia}T00:00:00Z`);
        const sigue = anterior !== null && fecha.getTime() - anterior === MILISEGUNDOS_DIA;
        actual = sigue ? actual + 1 : 1;
        mejor = Math.max(mejor, actual);
        anterior = fecha.getTime();
    });
    return mejor;
}

function construirMapa(habito) {
    const mapa = document.createElement("div");
    mapa.className = "hab-mapa";
    const marcados = new Set(habito.dias);
    const diaDeHoy = claveDeHoy();
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - (DIAS_MAPA - 1));
    inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));

    for (let i = 0; i < DIAS_MAPA + 7; i += 1) {
        const fecha = new Date(inicio);
        fecha.setDate(inicio.getDate() + i);
        if (fecha > new Date()) break;
        const dia = clave(fecha);
        const hecho = marcados.has(dia);
        const celda = document.createElement("span");
        celda.className = "hab-celda";
        if (hecho) celda.classList.add("hab-celda--hecho");
        if (dia === diaDeHoy) celda.classList.add("hab-celda--hoy");
        celda.title = `${fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long" })}: ${
            hecho ? "hecho" : "sin marcar"
        }`;
        mapa.append(celda);
    }
    return mapa;
}

function construirTarjeta(habito) {
    const elemento = document.createElement("li");
    elemento.className = "hab-registro";

    const cabeza = document.createElement("div");
    cabeza.className = "hab-registro__cabeza";

    const nombre = document.createElement("h3");
    nombre.className = "hab-registro__nombre";
    nombre.textContent = habito.nombre;

    const racha = document.createElement("p");
    racha.className = "hab-registro__racha";
    const numero = document.createElement("strong");
    numero.textContent = String(contarSeguidos(habito.dias));
    racha.append(numero, " días seguidos");

    cabeza.append(nombre, racha);

    const mapa = construirMapa(habito);
    mapa.setAttribute("aria-hidden", "true");

    const detalle = document.createElement("p");
    detalle.className = "hab-registro__detalle";
    detalle.textContent = `Mejor racha: ${mejorRacha(habito.dias)} días · ${habito.dias.length} días marcados`;

    const acciones = document.createElement("div");
    acciones.className = "hab-registro__acciones";

    const hecho = estaHecho(habito, claveDeHoy());
    const botonHecho = document.createElement("button");
    botonHecho.type = "button";
    botonHecho.className = `hab-btn ${hecho ? "hab-btn--hecho" : "hab-btn--pendiente"}`;
    botonHecho.dataset.accion = "alternar";
    botonHecho.dataset.id = habito.id;
    botonHecho.setAttribute("aria-pressed", String(hecho));
    botonHecho.textContent = hecho ? "Hoy: hecho" : "Hoy: pendiente";

    const botonBorrar = document.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.className = "hab-btn hab-btn--borrar";
    botonBorrar.dataset.accion = "borrar";
    botonBorrar.dataset.id = habito.id;
    botonBorrar.textContent = "Borrar";
    botonBorrar.setAttribute("aria-label", `Borrar el hábito ${habito.nombre}`);

    acciones.append(botonHecho, botonBorrar);
    elemento.append(cabeza, mapa, detalle, acciones);
    return elemento;
}

function pintarResumen() {
    const diaDeHoy = claveDeHoy();
    const hechos = habitos.filter((habito) => estaHecho(habito, diaDeHoy)).length;
    const total = habitos.length;

    if (total === 0) {
        resumenHoy.textContent = "Añade un hábito para empezar.";
        barraRelleno.style.inlineSize = "0%";
    } else {
        resumenHoy.textContent = `${hechos} de ${total} ${total === 1 ? "hábito" : "hábitos"} hechos`;
        barraRelleno.style.inlineSize = `${Math.round((hechos / total) * 100)}%`;
    }

    fechaHoy.textContent = new Date().toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
}

function pintar() {
    lista.textContent = "";
    habitos.forEach((habito) => lista.append(construirTarjeta(habito)));
    vacio.hidden = habitos.length > 0;
    pintarResumen();
}

function enfocar(id, accion) {
    const boton = lista.querySelector(`[data-accion="${accion}"][data-id="${id}"]`);
    if (boton) boton.focus();
}

function alternar(id) {
    const habito = habitos.find((item) => item.id === id);
    if (!habito) return;
    const diaDeHoy = claveDeHoy();
    if (estaHecho(habito, diaDeHoy)) {
        habito.dias = habito.dias.filter((dia) => dia !== diaDeHoy);
    } else {
        habito.dias = [...habito.dias, diaDeHoy];
    }
    if (!guardar()) {
        mensaje.textContent =
            "El navegador no deja guardar datos: el cambio se perderá al recargar.";
    } else {
        mensaje.textContent = estaHecho(habito, diaDeHoy)
            ? `«${habito.nombre}» marcado como hecho hoy.`
            : `«${habito.nombre}» desmarcado de hoy.`;
    }
    pintar();
    enfocar(id, "alternar");
}

function borrar(id) {
    const habito = habitos.find((item) => item.id === id);
    if (!habito) return;
    const seguro = window.confirm(`¿Borrar el hábito «${habito.nombre}» y todo su historial?`);
    if (!seguro) return;
    habitos = habitos.filter((item) => item.id !== id);
    guardar();
    mensaje.textContent = `Se borró «${habito.nombre}».`;
    pintar();
    campoNombre.focus();
}

function agregar(nombre) {
    const limpio = nombre.trim().replace(/\s+/g, " ");
    if (limpio.length === 0) {
        mensaje.textContent = "Escribe un nombre para el hábito.";
        campoNombre.focus();
        return;
    }
    const repetido = habitos.some((habito) => habito.nombre.toLowerCase() === limpio.toLowerCase());
    if (repetido) {
        mensaje.textContent = "Ya tienes un hábito con ese nombre.";
        campoNombre.focus();
        return;
    }
    habitos = [...habitos, { id: nuevoId(), nombre: limpio, dias: [] }];
    if (!guardar()) {
        mensaje.textContent =
            "El navegador no deja guardar datos: el hábito se perderá al recargar.";
    } else {
        mensaje.textContent = `«${limpio}» añadido. Marca hoy cuando lo hagas.`;
    }
    campoNombre.value = "";
    pintar();
    campoNombre.focus();
}

lista.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;
    if (boton.dataset.accion === "alternar") {
        alternar(boton.dataset.id);
    } else if (boton.dataset.accion === "borrar") {
        borrar(boton.dataset.id);
    }
});

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    agregar(campoNombre.value);
});

document.querySelectorAll("[data-year]").forEach((nodo) => {
    nodo.textContent = String(new Date().getFullYear());
});

pintar();
