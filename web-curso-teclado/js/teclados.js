/**
 * Catálogo de teclados.
 *
 * Hay dos cosas distintas que la gente llama «teclado»:
 *  - la forma física: ANSI (Enter de una fila), ISO (Enter alto y una tecla
 *    extra junto al Shift izquierdo), JIS (japonés) y ABNT2 (brasileño);
 *  - la distribución de las letras: QWERTY, QWERTZ, AZERTY, ЙЦУКЕН, Dvorak...
 *
 * Cada entrada combina las dos y describe sus filas con dos cadenas por fila:
 * la primera sin Shift y la segunda con Shift. De ahí salen las teclas, el
 * dibujo y la lista de caracteres que ese teclado puede escribir.
 */

/** Formas físicas y su rasgo distintivo. */
export const FISICOS = {
    ansi: {
        nombre: "ANSI",
        teclas: 104,
        nota: "Enter de una fila. Shift izquierdo largo y la tecla \\ encima del Enter.",
    },
    iso: {
        nombre: "ISO",
        teclas: 105,
        nota: "Enter alto de dos filas y una tecla extra junto al Shift izquierdo.",
    },
    jis: {
        nombre: "JIS",
        teclas: 109,
        nota: "Japonés: espacio corto, teclas 変換 y 無変換, y ¥ en la fila de números.",
    },
    abnt2: {
        nombre: "ABNT2",
        teclas: 107,
        nota: "Brasileño: Ç a la derecha de la L y una tecla extra antes del Shift derecho.",
    },
};

/**
 * Teclados disponibles. `filas` lleva cuatro pares [sin Shift, con Shift]:
 * números, superior, guía e inferior. `extra` es la tecla que solo existe en
 * ISO, ABNT2 y JIS, con su lado.
 */
export const TECLADOS = [
    {
        id: "es",
        nombre: "Español (España)",
        grupo: "Español",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["º1234567890'¡", 'ª!"·$%&/()=?¿'],
            superior: ["qwertyuiop`+", "QWERTYUIOP^*"],
            guia: ["asdfghjklñ´", "ASDFGHJKLÑ¨"],
            inferior: ["zxcvbnm,.-", "ZXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
            compuestos: "áéíóúüÁÉÍÓÚÜ",
        },
    },
    {
        id: "latam",
        nombre: "Español (Latinoamérica)",
        grupo: "Español",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["|1234567890'¿", '°!"#$%&/()=?¡'],
            superior: ["qwertyuiop´+", "QWERTYUIOP¨*"],
            guia: ["asdfghjklñ{", "ASDFGHJKLÑ["],
            inferior: ["zxcvbnm,.-", "ZXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
            compuestos: "áéíóúüãõâêôàÁÉÍÓÚÜÃÕÂÊÔÀ",
        },
    },
    {
        id: "us",
        nombre: "Inglés (EE. UU.)",
        grupo: "Inglés",
        distribucion: "QWERTY",
        fisico: "ansi",
        filas: {
            numeros: ["`1234567890-=", "~!@#$%^&*()_+"],
            superior: ["qwertyuiop[]\\", "QWERTYUIOP{}|"],
            guia: ["asdfghjkl;'", 'ASDFGHJKL:"'],
            inferior: ["zxcvbnm,./", "ZXCVBNM<>?"],
        },
    },
    {
        id: "uk",
        nombre: "Inglés (Reino Unido)",
        grupo: "Inglés",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["`1234567890-=", '¬!"£$%^&*()_+'],
            superior: ["qwertyuiop[]#", "QWERTYUIOP{}~"],
            guia: ["asdfghjkl;'", "ASDFGHJKL:@"],
            inferior: ["zxcvbnm,./", "ZXCVBNM<>?"],
            extra: ["\\", "|", "izquierda"],
        },
    },
    {
        id: "de",
        nombre: "Alemán",
        grupo: "Alemán",
        distribucion: "QWERTZ",
        fisico: "iso",
        filas: {
            numeros: ["1234567890ß´", '!"§$%&/()=?`'],
            superior: ["qwertzuiopü+", "QWERTZUIOPÜ*"],
            guia: ["asdfghjklöä#", "ASDFGHJKLÖÄ'"],
            inferior: ["yxcvbnm,.-", "YXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
        },
    },
    {
        id: "fr",
        nombre: "Francés",
        grupo: "Francés",
        distribucion: "AZERTY",
        fisico: "iso",
        filas: {
            numeros: ["&é\"'(-è_çà", "1234567890°+"],
            superior: ["azertyuiop^$", "AZERTYUIOP¨£"],
            guia: ["qsdfghjklmù", "QSDFGHJKLM%"],
            inferior: ["wxcvbn,;:", "WXCVBN?./"],
            extra: ["<", ">", "izquierda"],
        },
    },
    {
        id: "it",
        nombre: "Italiano",
        grupo: "Italiano",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["\\1234567890'ì", '|!"£$%&/()=?^'],
            superior: ["qwertyuiopè+", "QWERTYUIOPé*"],
            guia: ["asdfghjklòà", "ASDFGHJKLç°"],
            inferior: ["zxcvbnm,.-", "ZXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
        },
    },
    {
        id: "pt",
        nombre: "Portugués",
        grupo: "Portugués",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["\\1234567890'«", '|!"#$%&/()=?»'],
            superior: ["qwertyuiop+´", "QWERTYUIOP*`"],
            guia: ["asdfghjklç~", "ASDFGHJKLÇ^"],
            inferior: ["zxcvbnm,.-", "ZXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
            compuestos: "áéíóúüãõâêôàÁÉÍÓÚÜÃÕÂÊÔÀ",
        },
    },
    {
        id: "br",
        nombre: "Portugués (Brasil)",
        grupo: "Portugués",
        distribucion: "QWERTY",
        fisico: "abnt2",
        filas: {
            numeros: ["1234567890-'", "!@#$%¨&*()-+"],
            superior: ["qwertyuiop´[", "QWERTYUIOP`{"],
            guia: ["asdfghjklç~]", "ASDFGHJKLÇ^}"],
            inferior: ["zxcvbnm,.;", "ZXCVBNM<>:"],
            extra: ["/", "?", "derecha"],
            compuestos: "áéíóúüãõâêôàÁÉÍÓÚÜÃÕÂÊÔÀ",
        },
    },
    {
        id: "nordic",
        nombre: "Nórdico (Suecia y Finlandia)",
        grupo: "Nórdico",
        distribucion: "QWERTY",
        fisico: "iso",
        filas: {
            numeros: ["1234567890+´", '!"#$%&/()=?`'],
            superior: ["qwertyuiopå¨", "QWERTYUIOPÅ^"],
            guia: ["asdfghjklöä'", "ASDFGHJKLÖÄ*"],
            inferior: ["zxcvbnm,.-", "ZXCVBNM;:_"],
            extra: ["<", ">", "izquierda"],
        },
    },
    {
        id: "jp",
        nombre: "Japonés (romaji)",
        grupo: "Japonés",
        distribucion: "QWERTY",
        fisico: "jis",
        filas: {
            numeros: ["1234567890-^", "!\"#$%&'()~="],
            superior: ["qwertyuiop@[", "QWERTYUIOP`{"],
            guia: ["asdfghjkl;:", "ASDFGHJKL+*"],
            inferior: ["zxcvbnm,./", "ZXCVBNM<>?"],
            ultima: [
                { codigo: "ControlLeft", etiqueta: "Ctrl", ancho: 1.25 },
                { codigo: "AltLeft", etiqueta: "Alt", ancho: 1.25 },
                { codigo: "Muhenkan", etiqueta: "無変換", ancho: 1.5 },
                { base: " ", etiqueta: "espacio", ancho: 5 },
                { codigo: "Henkan", etiqueta: "変換", ancho: 1.5 },
                { codigo: "KanaMode", etiqueta: "かな", ancho: 1.5 },
                { codigo: "AltRight", etiqueta: "Alt", ancho: 1.25 },
                { codigo: "ControlRight", etiqueta: "Ctrl", ancho: 1.25 },
            ],
        },
    },
    {
        id: "dvorak",
        nombre: "Dvorak",
        grupo: "Alternativas",
        distribucion: "Dvorak",
        fisico: "ansi",
        filas: {
            numeros: ["`1234567890[]", "~!@#$%^&*(){}"],
            superior: ["',.pyfgcrl/=", '"<>.PYFGCRL?+'],
            guia: ["aoeuidhtns-", "AOEUIDHTNS_"],
            inferior: [";qjkxbmwvz", ":QJKXBMWVZ"],
        },
    },
    {
        id: "colemak",
        nombre: "Colemak",
        grupo: "Alternativas",
        distribucion: "Colemak",
        fisico: "ansi",
        filas: {
            numeros: ["`1234567890-=", "~!@#$%^&*()_+"],
            superior: ["qwfpgjluy;[]", "QWFPGJLUY:{}"],
            guia: ["arstdhneio'", 'ARSTDHNEIO"'],
            inferior: ["zxcvbkm,./", "ZXCVBKM<>?"],
        },
    },
];

/** Ancho total de una fila, en unidades de tecla. */
export const ANCHO_FILA = 15;

/** Dedo de cada posición, de meñique izquierdo a meñique derecho. */
const DEDOS = {
    /* La fila de números empieza con dos teclas del meñique izquierdo
     * (º y 1, o ` y 1): el resto va un dedo a la derecha. */
    numeros: [
        "i-menique",
        "i-menique",
        "i-anular",
        "i-medio",
        "i-indice",
        "i-indice",
        "d-indice",
        "d-indice",
        "d-medio",
        "d-anular",
        "d-menique",
        "d-menique",
        "d-menique",
    ],
    superior: [
        "i-menique",
        "i-anular",
        "i-medio",
        "i-indice",
        "i-indice",
        "d-indice",
        "d-indice",
        "d-medio",
        "d-anular",
        "d-menique",
        "d-menique",
        "d-menique",
        "d-menique",
    ],
    guia: [
        "i-menique",
        "i-anular",
        "i-medio",
        "i-indice",
        "i-indice",
        "d-indice",
        "d-indice",
        "d-medio",
        "d-anular",
        "d-menique",
        "d-menique",
    ],
    inferior: [
        "i-menique",
        "i-anular",
        "i-medio",
        "i-indice",
        "i-indice",
        "d-indice",
        "d-indice",
        "d-medio",
        "d-anular",
        "d-menique",
        "d-menique",
    ],
};

/** Convierte un par de cadenas en teclas con letra y dedo. */
function letras(fila, nombreFila) {
    const [base, mayus] = fila;
    return [...base].map((caracter, posicion) => ({
        base: caracter,
        mayus: [...(mayus ?? "")][posicion] ?? caracter.toUpperCase(),
        ancho: 1,
        dedo: DEDOS[nombreFila][posicion] ?? "d-menique",
    }));
}

/** Reparte el ancho que sobra en una tecla de la derecha. */
function relleno(teclas, usado, etiqueta, codigo, minimo = 1) {
    const ancho = ANCHO_FILA - usado;
    if (ancho < minimo) return teclas;
    return [...teclas, { codigo, etiqueta, ancho }];
}

/**
 * Filas completas de un teclado: teclas con su ancho y su dedo.
 * Devuelve un arreglo de filas; cada fila es un arreglo de teclas.
 */
export function filasDe(teclado) {
    const { filas, fisico } = teclado;
    const numeros = letras(filas.numeros, "numeros");
    const superior = letras(filas.superior, "superior");
    const guia = letras(filas.guia, "guia");
    const inferior = letras(filas.inferior, "inferior");

    const filaNumeros = relleno(numeros, numeros.length, "⌫", "Backspace", 1.5);

    const filaSuperior = relleno(
        [{ codigo: "Tab", etiqueta: "Tab", ancho: 1.5 }, ...superior],
        1.5 + superior.length,
        "⏎",
        "Enter",
        1.25
    );

    const filaGuia = relleno(
        [{ codigo: "CapsLock", etiqueta: "Bloq", ancho: 1.75 }, ...guia],
        1.75 + guia.length,
        "⏎",
        "Enter",
        1.25
    );

    const anchoShift = fisico === "ansi" ? 2.25 : 1.25;
    const teclasInferiores = [{ codigo: "ShiftLeft", etiqueta: "⇧", ancho: anchoShift }];
    let usado = anchoShift;
    if (filas.extra && filas.extra[2] === "izquierda") {
        teclasInferiores.push({
            base: filas.extra[0],
            mayus: filas.extra[1],
            ancho: 1,
            dedo: "i-menique",
        });
        usado += 1;
    }
    teclasInferiores.push(...inferior);
    usado += inferior.length;
    if (filas.extra && filas.extra[2] === "derecha") {
        teclasInferiores.push({
            base: filas.extra[0],
            mayus: filas.extra[1],
            ancho: 1,
            dedo: "d-menique",
        });
        usado += 1;
    }
    const filaInferior = relleno(
        teclasInferiores,
        usado,
        "⇧",
        "ShiftRight",
        filas.extra && filas.extra[2] === "derecha" ? 1 : 1.25
    );

    const ultima = (
        filas.ultima ?? [
            { codigo: "ControlLeft", etiqueta: "Ctrl", ancho: 1.25 },
            { codigo: "AltLeft", etiqueta: "Alt", ancho: 1.25 },
            { base: " ", etiqueta: "espacio", ancho: 9 },
            { codigo: "AltRight", etiqueta: "Alt", ancho: 1.25 },
            { codigo: "ControlRight", etiqueta: "Ctrl", ancho: 1.25 },
        ]
    ).map((tecla) => (tecla.base === " " ? { ...tecla, dedo: "i-pulgar" } : tecla));

    return [filaNumeros, filaSuperior, filaGuia, filaInferior, ultima];
}

/** Todos los caracteres que el teclado puede escribir. */
export function caracteresDe(teclado) {
    const conjunto = new Set([" "]);
    Object.values(teclado.filas).forEach((fila) => {
        if (!Array.isArray(fila) || typeof fila[0] !== "string") return;
        const [base, mayus] = fila;
        [...base, ...(mayus ?? "")].forEach((caracter) => conjunto.add(caracter));
    });
    [...(teclado.filas.compuestos ?? "")].forEach((caracter) => conjunto.add(caracter));
    return conjunto;
}

/** Devuelve el teclado por id, o el español si no existe. */
export function tecladoPorId(id) {
    return TECLADOS.find((teclado) => teclado.id === id) ?? TECLADOS[0];
}

/** Caracteres de un texto que el teclado no puede escribir. */
export function faltaEnTeclado(texto, teclado) {
    const disponibles = caracteresDe(teclado);
    const faltan = new Set();
    [...texto].forEach((caracter) => {
        if (!disponibles.has(caracter)) faltan.add(caracter);
    });
    return [...faltan];
}
