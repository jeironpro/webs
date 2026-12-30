import { ANCHO_FILA, filasDe } from "./teclados.js";

const NS = "http://www.w3.org/2000/svg";

const UNIDAD = 46;

const HUECO = 5;

const ALTO = 46;

const SEPARACION = 5;

const NUDILLO = 262;

const PALMA_ARRIBA = 240;
const PALMA_ABAJO = 422;

export const LIENZO_ALTO = 430;

const FILA_GUIA = ALTO * 2 + SEPARACION * 2 + ALTO / 2;

const DEDOS = [
    { id: "i-menique", posicion: 0, ancho: 27, desnivel: 24 },
    { id: "i-anular", posicion: 1, ancho: 29, desnivel: 10 },
    { id: "i-medio", posicion: 2, ancho: 30, desnivel: -10 },
    { id: "i-indice", posicion: 3, ancho: 30, desnivel: -2 },
    { id: "d-indice", posicion: 6, ancho: 30, desnivel: -2 },
    { id: "d-medio", posicion: 7, ancho: 30, desnivel: -10 },
    { id: "d-anular", posicion: 8, ancho: 29, desnivel: 10 },
    { id: "d-menique", posicion: 9, ancho: 27, desnivel: 24 },
];

const crear = (etiqueta, atributos) => {
    const elemento = document.createElementNS(NS, etiqueta);
    if (atributos) {
        Object.entries(atributos).forEach(([clave, valor]) => {
            if (valor === undefined || valor === null) return;
            elemento.setAttribute(clave, String(valor));
        });
    }
    return elemento;
};

const grados = (radianes) => (radianes * 180) / Math.PI;
const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

function geometria(filas) {
    return filas.map((fila, indiceFila) => {
        let columna = 0;
        const y = indiceFila * (ALTO + SEPARACION);
        return fila.map((tecla) => {
            const x = columna * UNIDAD + HUECO / 2;
            const ancho = tecla.ancho * UNIDAD - HUECO;
            const resultado = {
                ...tecla,
                x,
                y,
                anchoPx: ancho,
                cx: columna * UNIDAD + (tecla.ancho * UNIDAD) / 2,
                cy: y + ALTO / 2,
            };
            columna += tecla.ancho;
            return resultado;
        });
    });
}

function silueta(x0, x1) {
    const ancho = x1 - x0;
    const cintura = Math.min(30, ancho * 0.17);
    return (
        `M ${x0 + 26} ${PALMA_ARRIBA} H ${x1 - 26} A 26 26 0 0 1 ${x1} ${PALMA_ARRIBA + 26} ` +
        `V ${PALMA_ARRIBA + 78} L ${x1 - cintura} ${PALMA_ARRIBA + 102} V ${PALMA_ABAJO - 22} ` +
        `A 22 22 0 0 1 ${x1 - cintura - 22} ${PALMA_ABAJO} H ${x0 + cintura + 22} ` +
        `A 22 22 0 0 1 ${x0 + cintura} ${PALMA_ABAJO - 22} V ${PALMA_ARRIBA + 102} ` +
        `L ${x0} ${PALMA_ARRIBA + 78} V ${PALMA_ARRIBA + 26} ` +
        `A 26 26 0 0 1 ${x0 + 26} ${PALMA_ARRIBA} Z`
    );
}

export function crearTeclado(svg, teclado) {
    const filas = geometria(filasDe(teclado));
    const clavePorCaracter = new Map();
    const teclasPorCaracter = new Map();
    const dedos = new Map();

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", `0 0 ${ANCHO_FILA * UNIDAD} ${LIENZO_ALTO}`);

    const capaTeclas = crear("g", { class: "teclado__teclas" });
    const capaManos = crear("g", { class: "teclado__manos" });
    const capaLetras = crear("g", { class: "teclado__letras" });
    svg.append(capaTeclas, capaManos, capaLetras);

    filas.forEach((fila) => {
        fila.forEach((tecla) => {
            const grupo = crear("g", {
                class: "tecla",
                "data-tecla": tecla.base ?? tecla.codigo,
            });
            grupo.append(
                crear("rect", {
                    class: "tecla__tapa",
                    x: tecla.x,
                    y: tecla.y,
                    width: tecla.anchoPx,
                    height: ALTO,
                    rx: 8,
                })
            );

            const etiqueta = tecla.etiqueta ?? tecla.base?.toUpperCase() ?? "";
            if (etiqueta) {
                const texto = crear("text", {
                    class: "tecla__letra",
                    x: tecla.cx,
                    y: tecla.cy + 6,
                    "text-anchor": "middle",
                });
                if (etiqueta.length > 1) texto.classList.add("tecla__letra--larga");
                texto.textContent = etiqueta;
                tecla.texto = texto;
                capaLetras.append(texto);
            }

            if (tecla.base !== undefined) {
                clavePorCaracter.set(tecla.base, tecla);
                teclasPorCaracter.set(tecla.base, grupo);
                if (tecla.mayus) {
                    clavePorCaracter.set(tecla.mayus, tecla);
                    teclasPorCaracter.set(tecla.mayus, grupo);
                }
            }

            tecla.grupo = grupo;
            capaTeclas.append(grupo);
        });
    });

    const filaGuia = filas[2];
    const inicioGuia = filaGuia.findIndex((tecla) => tecla.base !== undefined);

    const dibujarDedo = (capa, id, x, y, largo, ancho, reposo) => {
        const eje = crear("g", {
            class: "dedo",
            "data-dedo": id,
            transform: `translate(${x} ${y}) rotate(${reposo.toFixed(2)})`,
        });
        const cuerpo = crear("g", { class: "dedo__cuerpo" });
        cuerpo.append(
            crear("rect", {
                class: "dedo__hueso",
                x: -ancho / 2,
                y: -largo,
                width: ancho,
                height: largo,
                rx: ancho / 2,
            })
        );
        eje.append(cuerpo);
        capa.append(eje);
        dedos.set(id, { elemento: cuerpo, x, y, largo, reposo });
    };

    const casas = new Map();
    DEDOS.forEach((dedo) => {
        const teclaCasa = filaGuia[inicioGuia + dedo.posicion];
        if (!teclaCasa) return;
        const y = NUDILLO + dedo.desnivel;
        casas.set(dedo.id, teclaCasa.cx);
        dibujarDedo(capaManos, dedo.id, teclaCasa.cx, y, y - FILA_GUIA, dedo.ancho, 0);
    });

    const espacio = filas[4].find((tecla) => tecla.base === " ");
    const izq = DEDOS.filter((dedo) => dedo.id.startsWith("i-")).map((dedo) => casas.get(dedo.id));
    const der = DEDOS.filter((dedo) => dedo.id.startsWith("d-")).map((dedo) => casas.get(dedo.id));

    if (espacio && izq.length && der.length) {
        const x0 = Math.min(...izq) - 34;
        const x1 = Math.max(...izq) + 34;
        const x2 = Math.min(...der) - 34;
        const x3 = Math.max(...der) + 34;
        const pulgares = [
            { id: "i-pulgar", base: { x: x1 - 12, y: 304 }, punta: { x: espacio.cx - 46, y: 231 } },
            { id: "d-pulgar", base: { x: x2 + 12, y: 304 }, punta: { x: espacio.cx + 46, y: 231 } },
        ];
        pulgares.forEach((pulgar) => {
            const dx = pulgar.punta.x - pulgar.base.x;
            const dy = pulgar.punta.y - pulgar.base.y;
            dibujarDedo(
                capaManos,
                pulgar.id,
                pulgar.base.x,
                pulgar.base.y,
                Math.hypot(dx, dy),
                34,
                grados(Math.atan2(dx, -dy))
            );
        });

        [silueta(x0, x1), silueta(x2, x3)].forEach((d) => {
            capaManos.append(crear("path", { class: "mano__silueta", d }));
        });
    }

    const sueltas = new Map();

    function pulsar(caracter) {
        const tecla = clavePorCaracter.get(caracter);
        if (!tecla) return false;
        const dedo = dedos.get(tecla.dedo);
        tecla.grupo.classList.add("is-pulsada");
        tecla.texto?.classList.add("is-pulsada");

        if (dedo) {
            const dx = tecla.cx - dedo.x;
            const dy = tecla.cy - dedo.y;
            const direccion = grados(Math.atan2(dx, -dy));
            const distancia = Math.hypot(dx, dy);
            dedo.elemento.style.setProperty("--giro", `${(direccion - dedo.reposo).toFixed(2)}deg`);
            dedo.elemento.style.setProperty(
                "--avance",
                `${limitar(distancia - dedo.largo, -12, 26).toFixed(1)}px`
            );
            dedo.elemento.classList.add("is-pulsado");
            clearTimeout(sueltas.get(tecla.dedo));
            sueltas.set(
                tecla.dedo,
                setTimeout(() => {
                    dedo.elemento.classList.remove("is-pulsado");
                }, 130)
            );
        }

        clearTimeout(sueltas.get(tecla.base));
        sueltas.set(
            tecla.base,
            setTimeout(() => {
                tecla.grupo.classList.remove("is-pulsada");
                tecla.texto?.classList.remove("is-pulsada");
            }, 120)
        );
        return true;
    }

    function marcarSiguiente(caracter) {
        svg.querySelectorAll(".tecla.is-siguiente").forEach((nodo) => {
            nodo.classList.remove("is-siguiente");
        });
        const tecla = clavePorCaracter.get(caracter);
        if (tecla) tecla.grupo.classList.add("is-siguiente");
        return Boolean(tecla);
    }

    function limpiar() {
        svg.querySelectorAll(".tecla.is-siguiente").forEach((nodo) => {
            nodo.classList.remove("is-siguiente");
        });
    }

    function soltarTodo() {
        svg.querySelectorAll(".tecla.is-pulsada").forEach((nodo) => {
            nodo.classList.remove("is-pulsada");
        });
        svg.querySelectorAll(".tecla__letra.is-pulsada").forEach((nodo) => {
            nodo.classList.remove("is-pulsada");
        });
        dedos.forEach((dedo) => dedo.elemento.classList.remove("is-pulsado"));
    }

    return {
        pulsar,
        marcarSiguiente,
        limpiar,
        soltarTodo,
        tiene: (caracter) => clavePorCaracter.has(caracter),
    };
}
