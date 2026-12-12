import { ETAPAS, LECCIONES, leccionesDeEtapa } from "./lecciones.js";
import { crearTeclado } from "./teclado.js";
import { FISICOS, TECLADOS, faltaEnTeclado, tecladoPorId } from "./teclados.js";
import {
    leerProgreso,
    guardarResultado,
    escribirProgreso,
    porcentajeTiempo,
    formatearTiempo,
    contarMedallas,
    ORDEN_MEDALLAS,
} from "./progreso.js";

const porId = (id) => document.getElementById(id);

const el = {
    lista: porId("lista-lecciones"),
    resumen: porId("resumen-progreso"),
    selector: porId("selector-teclado"),
    detalleTeclado: porId("detalle-teclado"),
    num: porId("num-leccion"),
    titulo: porId("titulo-leccion"),
    pista: porId("pista"),
    tipo: porId("tipo"),
    estado: porId("estado"),
    tiempo: porId("m-tiempo"),
    objetivo: porId("m-objetivo"),
    porcentaje: porId("m-porcentaje"),
    demostrar: porId("demostrar"),
    reiniciar: porId("reiniciar"),
    resultado: porId("resultado"),
    rTitulo: porId("r-titulo"),
    rTiempo: porId("r-tiempo"),
    rObjetivo: porId("r-objetivo"),
    rPorcentaje: porId("r-porcentaje"),
    rNota: porId("r-nota"),
    rMedallas: porId("r-medallas"),
    repetir: porId("repetir"),
    anio: porId("anio"),
};

const svg = porId("teclado");
const NS = "http://www.w3.org/2000/svg";
const NOMBRE_MEDALLA = { bronce: "Bronce", plata: "Plata", oro: "Oro" };
const CLAVE_TECLADO = "diez-dedos:teclado";

/** localStorage si el navegador lo permite; null si no. */
function almacen() {
    try {
        const prueba = "diez-dedos:prueba";
        window.localStorage.setItem(prueba, "1");
        window.localStorage.removeItem(prueba);
        return window.localStorage;
    } catch {
        return null;
    }
}

const almacenamiento = almacen();
let progreso = leerProgreso(almacenamiento);

function tecladoGuardado() {
    try {
        return tecladoPorId(almacenamiento?.getItem(CLAVE_TECLADO) ?? "");
    } catch {
        return tecladoPorId("");
    }
}

let tecladoActual = tecladoGuardado();
let dibujo = crearTeclado(svg, tecladoActual);
let leccion = LECCIONES[0];
let estado = "listo";
let indice = 0;
let errores = 0;
let inicio = 0;
let tramo = 0;
let bucle = 0;
let demo = 0;

/* ------------------------------------------------------------- teclado */

function pintarSelector() {
    el.selector.replaceChildren();
    const grupos = new Map();
    TECLADOS.forEach((teclado) => {
        if (!grupos.has(teclado.grupo)) {
            const grupo = document.createElement("optgroup");
            grupo.label = teclado.grupo;
            grupos.set(teclado.grupo, grupo);
            el.selector.append(grupo);
        }
        const opcion = document.createElement("option");
        opcion.value = teclado.id;
        opcion.textContent = `${teclado.nombre} · ${teclado.distribucion}`;
        if (teclado.id === tecladoActual.id) opcion.selected = true;
        grupos.get(teclado.grupo).append(opcion);
    });
    const fisico = FISICOS[tecladoActual.fisico];
    el.detalleTeclado.textContent = `${fisico.nombre} · ${fisico.teclas} teclas · ${tecladoActual.distribucion}. ${fisico.nota}`;
}

function cambiarTeclado(id) {
    const nuevo = tecladoPorId(id);
    if (nuevo.id === tecladoActual.id) return;
    tecladoActual = nuevo;
    try {
        almacenamiento?.setItem(CLAVE_TECLADO, nuevo.id);
    } catch {
        /* sin almacenamiento: la elección dura la sesión */
    }
    dibujo = crearTeclado(svg, tecladoActual);
    pintarSelector();
    if (faltaEnTeclado(leccion.texto, tecladoActual).length > 0) {
        const disponible = LECCIONES.find((item) => estaDisponible(item));
        cargarLeccion((disponible ?? LECCIONES[0]).id);
        el.estado.textContent = `Tu teclado no escribe todo lo de esa lección. Te llevo a «${leccion.titulo}».`;
    } else {
        cargarLeccion(leccion.id);
    }
    pintarLista();
}

function estaDisponible(item) {
    return faltaEnTeclado(item.texto, tecladoActual).length === 0;
}

/* ---------------------------------------------------------------- lista */

function medallasDe(id) {
    const guardada = progreso.lecciones[id];
    return Array.isArray(guardada?.medallas) ? guardada.medallas : [];
}

function crearBotonLeccion(item) {
    const fila = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "leccion";
    boton.dataset.id = item.id;
    const disponible = estaDisponible(item);

    if (item.id === leccion.id) {
        boton.classList.add("is-activa");
        boton.setAttribute("aria-current", "true");
    }
    if (!disponible) {
        boton.classList.add("is-bloqueada");
        boton.disabled = true;
        const faltan = faltaEnTeclado(item.texto, tecladoActual);
        boton.title = `Tu teclado no escribe: ${faltan.join(" ")}`;
    }

    const numero = document.createElement("span");
    numero.className = "leccion__num";
    numero.textContent = String(item.numero).padStart(2, "0");

    const texto = document.createElement("span");
    texto.className = "leccion__texto";

    const titulo = document.createElement("span");
    titulo.className = "leccion__titulo";
    titulo.textContent = item.titulo;

    const detalle = document.createElement("span");
    detalle.className = "leccion__detalle";
    const mejor = progreso.lecciones[item.id]?.mejor;
    detalle.textContent = disponible
        ? typeof mejor === "number"
            ? `Mejor: ${formatearTiempo(mejor)}`
            : `Objetivo: ${formatearTiempo(item.objetivo * 1000)}`
        : "No disponible en tu teclado";

    texto.append(titulo, detalle);

    const medallas = document.createElement("span");
    medallas.className = "leccion__medallas";
    medallasDe(item.id).forEach((medalla) => {
        const punto = document.createElement("span");
        punto.className = `punto punto--${medalla}`;
        punto.setAttribute("aria-label", NOMBRE_MEDALLA[medalla]);
        medallas.append(punto);
    });

    boton.append(numero, texto, medallas);
    boton.addEventListener("click", () => cargarLeccion(item.id));
    fila.append(boton);
    return fila;
}

function pintarLista() {
    el.lista.replaceChildren();

    ETAPAS.forEach((etapa, posicion) => {
        const bloque = document.createElement("li");
        const detalles = document.createElement("details");
        detalles.className = "etapa";
        if (posicion === leccion.etapa) detalles.open = true;

        const resumen = document.createElement("summary");
        resumen.className = "etapa__resumen";

        const num = document.createElement("span");
        num.className = "etapa__num";
        num.textContent = String(posicion + 1).padStart(2, "0");

        const nombre = document.createElement("span");
        nombre.className = "etapa__nombre";
        nombre.textContent = etapa.titulo;

        const hechas = leccionesDeEtapa(posicion).filter(
            (item) => medallasDe(item.id).length > 0
        ).length;

        const cuenta = document.createElement("span");
        cuenta.className = "etapa__cuenta";
        cuenta.textContent = `${hechas}/10`;

        resumen.append(num, nombre, cuenta);
        detalles.append(resumen);

        const lista = document.createElement("ol");
        lista.className = "etapa__lecciones";
        leccionesDeEtapa(posicion).forEach((item) => lista.append(crearBotonLeccion(item)));
        detalles.append(lista);
        bloque.append(detalles);
        el.lista.append(bloque);
    });

    const cuenta = contarMedallas(progreso);
    const total = ORDEN_MEDALLAS.reduce((suma, medalla) => suma + cuenta[medalla], 0);
    const conMedalla = LECCIONES.filter((item) => medallasDe(item.id).length > 0).length;
    el.resumen.textContent =
        total === 0
            ? `${conMedalla} de ${LECCIONES.length} lecciones con medalla`
            : `${conMedalla}/${LECCIONES.length} · ${cuenta.bronce} bronce · ${cuenta.plata} plata · ${cuenta.oro} oro`;
}

/* ------------------------------------------------------------- lección */

function pintarTexto() {
    el.tipo.replaceChildren();
    const fragmento = document.createDocumentFragment();
    [...leccion.texto].forEach((caracter) => {
        const span = document.createElement("span");
        span.className = "tipo__letra";
        span.textContent = caracter === " " ? "\u00a0" : caracter;
        fragmento.append(span);
    });
    el.tipo.append(fragmento);
    actualizarCursor();
}

function letras() {
    return el.tipo.querySelectorAll(".tipo__letra");
}

function actualizarCursor() {
    const nodos = letras();
    nodos.forEach((nodo, posicion) => {
        nodo.classList.toggle("is-actual", posicion === indice && estado !== "hecho");
    });
    if (estado !== "demo" && estado !== "hecho") {
        dibujo.marcarSiguiente(leccion.texto[indice] ?? "");
    }
}

function pista() {
    el.pista.replaceChildren();
    const etiqueta = document.createElement("span");
    etiqueta.className = "escenario__pista-ojo";
    etiqueta.textContent = leccion.etapaTitulo;
    const detalle = document.createElement("span");
    detalle.textContent = leccion.teclas;
    el.pista.append(etiqueta, detalle);
}

function cargarLeccion(id) {
    const elegida = LECCIONES.find((item) => item.id === id);
    if (!elegida) return;
    dibujo.soltarTodo();
    detenerDemo();
    leccion = elegida;
    estado = "listo";
    indice = 0;
    errores = 0;
    iniciarMarcadores();
    el.num.textContent = `Lección ${leccion.etapa * 10 + leccion.numero} de ${LECCIONES.length}`;
    el.titulo.textContent = leccion.titulo;
    el.estado.textContent = ETAPAS[leccion.etapa].resumen;
    el.objetivo.textContent = formatearTiempo(leccion.objetivo * 1000);
    el.demostrar.textContent = "Ver demostración";
    el.reiniciar.textContent = "Empezar";
    el.resultado.hidden = true;
    pista();
    pintarTexto();
    pintarLista();
}

function iniciarMarcadores() {
    cancelAnimationFrame(bucle);
    el.tiempo.textContent = "0,0 s";
    el.porcentaje.textContent = "—";
}

/* ---------------------------------------------------------------- reloj */

function arrancarReloj() {
    inicio = performance.now();
    cancelAnimationFrame(bucle);
    const paso = () => {
        tramo = performance.now() - inicio;
        el.tiempo.textContent = formatearTiempo(tramo);
        const porcentaje = porcentajeTiempo(tramo, leccion.objetivo);
        el.porcentaje.textContent = porcentaje === null ? "—" : `${porcentaje} %`;
        bucle = requestAnimationFrame(paso);
    };
    bucle = requestAnimationFrame(paso);
}

/* ------------------------------------------------------------ resultado */

function crearEstrella() {
    const estrella = document.createElementNS(NS, "svg");
    estrella.setAttribute("viewBox", "0 0 24 24");
    estrella.setAttribute("class", "medalla__estrella");
    estrella.setAttribute("aria-hidden", "true");
    estrella.setAttribute("focusable", "false");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z");
    path.setAttribute("fill", "currentColor");
    estrella.append(path);
    return estrella;
}

function pintarMedallas(ganadas) {
    el.rMedallas.replaceChildren();
    if (ganadas.length === 0) {
        const vacia = document.createElement("li");
        vacia.className = "medalla medalla--vacia";
        vacia.textContent = "Sin medalla esta vez. Repite para bajar del 160 %.";
        el.rMedallas.append(vacia);
        return;
    }
    ORDEN_MEDALLAS.filter((medalla) => ganadas.includes(medalla)).forEach((medalla) => {
        const item = document.createElement("li");
        item.className = `medalla medalla--${medalla}`;
        const disco = document.createElement("span");
        disco.className = "medalla__disco";
        disco.append(crearEstrella());
        const nombre = document.createElement("span");
        nombre.className = "medalla__nombre";
        nombre.textContent = NOMBRE_MEDALLA[medalla];
        item.append(disco, nombre);
        el.rMedallas.append(item);
    });
}

function nota(porcentaje) {
    if (porcentaje <= 100) return "Has terminado dentro del objetivo. Oro ganado.";
    if (porcentaje <= 125) return "Un poco por encima del objetivo. Te quedas en plata.";
    if (porcentaje <= 160) return "Dentro del margen del bronce. Repite para subir.";
    return "Te has pasado del margen del bronce. Repite la lección con calma.";
}

function terminar() {
    estado = "hecho";
    cancelAnimationFrame(bucle);
    dibujo.soltarTodo();
    dibujo.limpiar();
    const ms = Math.max(1, performance.now() - inicio);
    const porcentaje = porcentajeTiempo(ms, leccion.objetivo);

    el.tiempo.textContent = formatearTiempo(ms);
    el.porcentaje.textContent = porcentaje === null ? "—" : `${porcentaje} %`;
    el.estado.textContent = "Lección completada.";

    const guardado = guardarResultado(progreso, leccion.id, ms, leccion.objetivo);
    progreso = guardado.progreso;
    escribirProgreso(almacenamiento, progreso);

    el.rTitulo.textContent = leccion.titulo;
    el.rTiempo.textContent = formatearTiempo(ms);
    el.rObjetivo.textContent = formatearTiempo(leccion.objetivo * 1000);
    el.rPorcentaje.textContent = porcentaje === null ? "—" : `${porcentaje} %`;
    el.rNota.textContent = `${nota(porcentaje ?? 999)} Tu mejor tiempo: ${formatearTiempo(guardado.leccion.mejor)}.`;
    pintarMedallas(guardado.medallas);
    el.resultado.hidden = false;
    el.resultado.classList.remove("is-visible");
    void el.resultado.offsetWidth;
    el.resultado.classList.add("is-visible");
    el.reiniciar.textContent = "Repetir";

    pintarLista();
    el.resultado.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

/* ---------------------------------------------------------- interacción */

function escribir(caracter) {
    const nodos = letras();
    const esperado = leccion.texto[indice];
    const nodo = nodos[indice];
    if (!nodo) return;

    if (caracter === esperado) {
        nodo.classList.add("is-ok");
        nodo.classList.remove("is-fallo");
        indice += 1;
        dibujo.pulsar(esperado);
        if (indice >= leccion.texto.length) {
            terminar();
            return;
        }
        actualizarCursor();
        el.estado.textContent = `Siguiente: ${leccion.texto[indice] === " " ? "espacio" : leccion.texto[indice]}`;
        return;
    }

    errores += 1;
    nodo.classList.add("is-fallo");
    dibujo.pulsar(caracter);
    el.estado.textContent = `Esa no: toca «${
        esperado === " " ? "espacio" : esperado
    }». Fallos: ${errores}`;
    window.setTimeout(() => nodo.classList.remove("is-fallo"), 320);
}

function empezar() {
    if (estado === "demo") detenerDemo();
    if (estado === "hecho") {
        cargarLeccion(leccion.id);
    }
    if (estado === "listo") {
        estado = "escribiendo";
        indice = 0;
        errores = 0;
        iniciarMarcadores();
        letras().forEach((nodo) => nodo.classList.remove("is-ok", "is-fallo"));
        arrancarReloj();
        actualizarCursor();
        el.estado.textContent = "En marcha. Escribe la primera tecla.";
        el.reiniciar.textContent = "Reiniciar";
    }
}

function reiniciar() {
    detenerDemo();
    cargarLeccion(leccion.id);
}

function detenerDemo() {
    if (demo) {
        clearTimeout(demo);
        demo = 0;
    }
    if (estado === "demo") {
        estado = "listo";
        el.demostrar.textContent = "Ver demostración";
        letras().forEach((nodo) => nodo.classList.remove("is-actual"));
        dibujo.limpiar();
    }
}

function demostrar() {
    if (estado === "demo") {
        detenerDemo();
        el.estado.textContent = "Demostración parada. Pulsa «Empezar» cuando quieras.";
        return;
    }
    if (estado === "escribiendo" || estado === "hecho") {
        cargarLeccion(leccion.id);
    }
    estado = "demo";
    el.demostrar.textContent = "Parar demostración";
    el.estado.textContent = "Demostración: mira qué dedo pulsa cada tecla.";
    const nodos = letras();
    const pausa = Math.min(
        420,
        Math.max(110, ((leccion.objetivo * 1000) / leccion.texto.length) * 0.6)
    );
    let posicion = 0;

    const paso = () => {
        if (posicion >= leccion.texto.length) {
            detenerDemo();
            el.estado.textContent = "Demostración terminada. Ahora te toca.";
            return;
        }
        nodos.forEach((nodo) => nodo.classList.remove("is-actual"));
        nodos[posicion].classList.add("is-actual");
        dibujo.pulsar(leccion.texto[posicion]);
        dibujo.marcarSiguiente(leccion.texto[posicion + 1] ?? "");
        posicion += 1;
        demo = window.setTimeout(paso, pausa);
    };
    paso();
}

function alTeclear(evento) {
    if (evento.metaKey || evento.ctrlKey || evento.altKey) return;
    if (evento.key === " ") evento.preventDefault();
    if (estado === "demo") detenerDemo();
    if (estado === "hecho") return;
    if (evento.key.length !== 1) return;
    if (estado === "listo") empezar();
    escribir(evento.key);
}

/* ------------------------------------------------------------- arranque */

el.selector.addEventListener("change", (evento) => cambiarTeclado(evento.target.value));
el.demostrar.addEventListener("click", demostrar);
el.reiniciar.addEventListener("click", () => {
    if (estado === "listo") empezar();
    else reiniciar();
});
el.repetir.addEventListener("click", reiniciar);
window.addEventListener("keydown", alTeclear);
document.addEventListener("click", (evento) => {
    if (!evento.target.closest("button, a, select, summary")) window.focus();
});

el.anio.textContent = String(new Date().getFullYear());
pintarSelector();
cargarLeccion(leccion.id);
