import { calcularPorcentaje, letraDe, mensajeFinal } from "./puntaje.js";

const TOTAL_MARCAS = 50;

const elementos = {
    numero: document.getElementById("numero"),
    total: document.getElementById("total"),
    pista: document.getElementById("pista"),
    aciertos: document.getElementById("aciertos"),
    fallos: document.getElementById("fallos"),
    progreso: document.getElementById("progreso-texto"),
    reiniciar: document.getElementById("reiniciar"),
    bloquePregunta: document.getElementById("bloque-pregunta"),
    preguntaTexto: document.getElementById("pregunta-texto"),
    opciones: document.getElementById("opciones"),
    aviso: document.getElementById("aviso"),
    siguiente: document.getElementById("siguiente"),
    resultado: document.getElementById("resultado"),
    porcentaje: document.getElementById("porcentaje"),
    resultadoAciertos: document.getElementById("resultado-aciertos"),
    resultadoFallos: document.getElementById("resultado-fallos"),
    resultadoTotal: document.getElementById("resultado-total"),
    resultadoNota: document.getElementById("resultado-nota"),
    repetir: document.getElementById("repetir"),
    anio: document.getElementById("anio"),
};

const estado = {
    preguntas: [],
    indice: 0,
    aciertos: 0,
    fallos: 0,
    respondida: false,
};

const dosCifras = (valor) => String(valor).padStart(2, "0");

const crearElemento = (etiqueta, clase, texto) => {
    const elemento = document.createElement(etiqueta);
    if (clase) {
        elemento.className = clase;
    }
    if (texto) {
        elemento.textContent = texto;
    }
    return elemento;
};

const prepararPista = () => {
    const marcas = Array.from({ length: TOTAL_MARCAS }, () => {
        const marca = document.createElement("li");
        marca.className = "pista__marca";
        marca.dataset.estado = "pendiente";
        return marca;
    });
    elementos.pista.replaceChildren(...marcas);
};

const pintarPista = () => {
    [...elementos.pista.children].forEach((marca, posicion) => {
        if (posicion < estado.indice) {
            marca.dataset.estado = "hecha";
        } else if (posicion === estado.indice) {
            marca.dataset.estado = "actual";
        } else {
            marca.dataset.estado = "pendiente";
        }
    });
};

const actualizarMarcador = () => {
    const total = estado.preguntas.length;
    elementos.numero.textContent = dosCifras(estado.indice + 1);
    elementos.total.textContent = `/ ${total}`;
    elementos.aciertos.textContent = String(estado.aciertos);
    elementos.fallos.textContent = String(estado.fallos);
    elementos.progreso.textContent = `Pregunta ${estado.indice + 1} de ${total} · ${estado.aciertos} aciertos · ${estado.fallos} fallos`;
    pintarPista();
};

const marcarRespuesta = (botones, elegido, correcta) => {
    botones.forEach((boton, posicion) => {
        boton.disabled = true;
        if (posicion === correcta) {
            boton.dataset.estado = "acierto";
            boton.querySelector(".opcion__marca").textContent = "✓";
            boton.setAttribute(
                "aria-label",
                `${letraDe(posicion)}. ${boton.textContent} — respuesta correcta`
            );
        } else if (posicion === elegido) {
            boton.dataset.estado = "fallo";
            boton.querySelector(".opcion__marca").textContent = "✕";
            boton.setAttribute(
                "aria-label",
                `${letraDe(posicion)}. ${boton.textContent} — respuesta incorrecta`
            );
        } else {
            boton.dataset.estado = "apagada";
        }
    });
};

const responder = (elegido) => {
    if (estado.respondida) {
        return;
    }
    const pregunta = estado.preguntas[estado.indice];
    const correcta = pregunta.correcta;
    const botones = [...elementos.opciones.querySelectorAll(".opcion")];

    estado.respondida = true;
    if (elegido === correcta) {
        estado.aciertos += 1;
        elementos.aviso.dataset.tono = "acierto";
        elementos.aviso.textContent = `Acertaste. La opción ${letraDe(correcta)} es la correcta.`;
    } else {
        estado.fallos += 1;
        elementos.aviso.dataset.tono = "fallo";
        elementos.aviso.textContent = `No era esa. La opción ${letraDe(correcta)} es la correcta.`;
    }

    marcarRespuesta(botones, elegido, correcta);
    elementos.siguiente.disabled = false;
    actualizarMarcador();
};

const mostrarPregunta = () => {
    const pregunta = estado.preguntas[estado.indice];
    const total = estado.preguntas.length;

    estado.respondida = false;
    elementos.preguntaTexto.textContent = pregunta.pregunta;
    elementos.aviso.textContent = "";
    delete elementos.aviso.dataset.tono;
    elementos.siguiente.disabled = true;
    elementos.siguiente.textContent = estado.indice === total - 1 ? "Ver resultado" : "Siguiente";

    const botones = pregunta.opciones.map((texto, posicion) => {
        const boton = crearElemento("button", "opcion");
        boton.type = "button";
        boton.dataset.indice = String(posicion);
        boton.append(
            crearElemento("span", "opcion__letra", letraDe(posicion)),
            crearElemento("span", "opcion__texto", texto),
            crearElemento("span", "opcion__marca")
        );
        boton.addEventListener("click", () => responder(posicion));
        return boton;
    });
    elementos.opciones.replaceChildren(...botones);

    actualizarMarcador();
};

const mostrarResultado = () => {
    const total = estado.preguntas.length;
    const porcentaje = calcularPorcentaje(estado.aciertos, total);

    elementos.porcentaje.textContent = `${porcentaje}%`;
    elementos.resultadoAciertos.textContent = String(estado.aciertos);
    elementos.resultadoFallos.textContent = String(estado.fallos);
    elementos.resultadoTotal.textContent = String(total);
    elementos.resultadoNota.textContent = mensajeFinal(porcentaje);
    elementos.progreso.textContent = `Test completado · ${porcentaje}% de aciertos`;

    elementos.bloquePregunta.hidden = true;
    elementos.resultado.hidden = false;
    elementos.repetir.focus();
};

const avanzar = () => {
    if (!estado.respondida) {
        return;
    }
    if (estado.indice < estado.preguntas.length - 1) {
        estado.indice += 1;
        mostrarPregunta();
        return;
    }
    mostrarResultado();
};

const reiniciar = () => {
    estado.indice = 0;
    estado.aciertos = 0;
    estado.fallos = 0;
    estado.respondida = false;
    elementos.resultado.hidden = true;
    elementos.bloquePregunta.hidden = false;
    mostrarPregunta();
    elementos.reiniciar.blur();
};

const cargar = async () => {
    try {
        const respuesta = await fetch("data/preguntas.json");
        if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
        }
        estado.preguntas = await respuesta.json();
        prepararPista();
        mostrarPregunta();
    } catch (error) {
        elementos.preguntaTexto.textContent = "No se pudieron cargar las preguntas.";
        elementos.aviso.textContent =
            "Revisa que data/preguntas.json exista y sirve la web desde un servidor local.";
        console.error("Error cargando el banco de preguntas:", error);
    }
};

elementos.siguiente.addEventListener("click", avanzar);
elementos.reiniciar.addEventListener("click", reiniciar);
elementos.repetir.addEventListener("click", reiniciar);
elementos.anio.textContent = String(new Date().getFullYear());

cargar();
