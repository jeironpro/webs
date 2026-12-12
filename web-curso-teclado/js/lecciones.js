/**
 * Las 100 lecciones del curso.
 *
 * Diez etapas de diez lecciones. Cada lección solo usa las letras que toca ese
 * paso, y el texto se genera de forma determinista a partir de una semilla, así
 * que siempre es el mismo en todos los navegadores.
 *
 * Los textos evitan tildes y eñes salvo en la lección dedicada, porque no todos
 * los teclados tienen esas teclas. El curso comprueba qué caracteres faltan en
 * el teclado elegido y desactiva lo que no se puede escribir.
 */

/** Etapas del curso, de la fila guía a la velocidad. */
export const ETAPAS = [
    {
        id: "guia",
        titulo: "Fila guía",
        resumen: "Los dedos viven en asdf y jkl;. Todo empieza y termina ahí.",
    },
    {
        id: "superior",
        titulo: "Un piso arriba",
        resumen: "Sube con el dedo más cercano y vuelve enseguida a la fila guía.",
    },
    {
        id: "inferior",
        titulo: "La fila de abajo",
        resumen: "Baja sin mirar: los dedos largos se estiran y el resto no se mueve.",
    },
    {
        id: "tres-filas",
        titulo: "Las tres filas",
        resumen: "Mezcla las tres filas de letras y empieza a escribir palabras.",
    },
    {
        id: "numeros",
        titulo: "Números",
        resumen: "La fila de números se toca con los mismos dedos que la fila guía.",
    },
    {
        id: "mayusculas",
        titulo: "Mayúsculas",
        resumen: "Shift se pulsa con el meñique de la mano contraria a la letra.",
    },
    {
        id: "signos",
        titulo: "Signos y puntuación",
        resumen: "Comas, puntos y símbolos: el texto empieza a parecer texto.",
    },
    {
        id: "palabras",
        titulo: "Palabras largas",
        resumen: "Palabras de cinco letras o más, sin mirar el teclado.",
    },
    {
        id: "frases",
        titulo: "Frases",
        resumen: "Frases cortas: ritmo, mayúsculas y puntuación a la vez.",
    },
    {
        id: "velocidad",
        titulo: "Velocidad",
        resumen: "Frases completas contra el reloj. Aquí se ganan las medallas.",
    },
];

/** Palabras sin tildes ni eñes: valen en cualquier distribución. */
const PALABRAS = [
    "ala",
    "sal",
    "las",
    "asa",
    "falda",
    "sala",
    "daga",
    "gala",
    "hada",
    "falsa",
    "gafas",
    "saga",
    "halla",
    "jaula",
    "cal",
    "cola",
    "casa",
    "mesa",
    "tecla",
    "dedo",
    "ritmo",
    "pulso",
    "texto",
    "linea",
    "letra",
    "curso",
    "orden",
    "mapa",
    "luna",
    "sol",
    "pan",
    "mar",
    "rio",
    "cama",
    "pelo",
    "mano",
    "pie",
    "cielo",
    "tierra",
    "fuego",
    "agua",
    "viento",
    "piedra",
    "madera",
    "papel",
    "libro",
    "hoja",
    "pluma",
    "tinta",
    "nota",
    "clave",
    "puerta",
    "ventana",
    "coche",
    "tren",
    "barco",
    "camino",
    "puente",
    "torre",
    "muro",
    "tejado",
    "verde",
    "rojo",
    "azul",
    "blanco",
    "negro",
    "gris",
    "claro",
    "oscuro",
    "rapido",
    "lento",
    "fuerte",
    "suave",
    "nuevo",
    "viejo",
    "grande",
    "chico",
    "bueno",
    "malo",
    "alto",
    "bajo",
    "ancho",
    "estrecho",
    "largo",
    "corto",
    "prisa",
    "calma",
    "orden",
    "limpieza",
    "trabajo",
    "estudio",
    "clase",
    "escuela",
    "oficina",
    "taller",
    "maquina",
    "motor",
    "rueda",
    "hierro",
    "cobre",
    "plata",
    "bronce",
    "papel",
    "carton",
    "cristal",
    "plastico",
    "madera",
    "piedra",
    "arena",
    "tierra",
    "barro",
    "polvo",
    "humo",
    "aire",
    "frio",
    "calor",
    "noche",
    "manana",
    "tarde",
    "semana",
    "mes",
    "ano",
    "tiempo",
    "hora",
    "minuto",
    "segundo",
    "nunca",
    "siempre",
    "ahora",
    "antes",
    "despues",
    "cerca",
    "lejos",
    "arriba",
    "abajo",
    "delante",
    "detras",
    "dentro",
    "fuera",
    "todo",
    "nada",
    "algo",
    "poco",
    "mucho",
    "mitad",
    "doble",
    "triple",
    "cero",
    "uno",
    "dos",
    "tres",
    "cuatro",
    "cinco",
    "seis",
    "siete",
    "ocho",
    "nueve",
    "diez",
    "veinte",
    "cien",
    "mil",
    "juego",
    "salto",
    "vuelo",
    "carrera",
    "paseo",
    "viaje",
    "vuelta",
    "cambio",
    "orden",
    "lista",
    "grupo",
    "equipo",
    "gente",
    "persona",
    "nombre",
    "numero",
    "codigo",
    "clave",
    "dato",
    "tabla",
    "fila",
    "columna",
    "campo",
    "valor",
    "prueba",
    "error",
    "aviso",
    "mensaje",
    "respuesta",
    "pregunta",
    "duda",
    "idea",
    "plan",
    "meta",
    "logro",
    "premio",
    "medalla",
];

/** Frases sin tildes ni eñes. */
const FRASES = [
    "Cada tecla tiene su dedo y cada dedo tiene su sitio.",
    "No mires el teclado: mira la pantalla y deja que el dedo recuerde.",
    "La prisa es enemiga de la precision; primero el ritmo, luego la velocidad.",
    "Escribe despacio al principio y el tiempo se encarga del resto.",
    "Los dedos vuelven a la fila guia despues de cada tecla.",
    "Una mano quieta escribe mejor que dos manos nerviosas.",
    "El acento no esta en la fuerza, esta en el pulso regular.",
    "Aprende cinco teclas por dia y en dos semanas no miraras abajo.",
    "Si te equivocas, corrige y sigue; el error no rompe la practica.",
    "Practica diez minutos al dia y el progreso llega solo.",
    "La memoria de los dedos es mas rapida que la de los ojos.",
    "Manten la espalda recta y las munecas sueltas sobre la mesa.",
    "Cada leccion repite lo anterior: eso es lo que lo fija.",
    "Antes de correr hay que saber caminar sin tropezar.",
];

/** Generador pseudoaleatorio con semilla (mulberry32). */
function azar(semilla) {
    let estado = semilla | 0;
    return () => {
        estado = (estado + 0x6d2b79f5) | 0;
        let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Palabras del banco que solo usan las letras permitidas. */
function palabrasPosibles(letras) {
    const permitidas = new Set([...letras]);
    return PALABRAS.filter((palabra) => [...palabra].every((letra) => permitidas.has(letra)));
}

/** Frases que solo usan las letras permitidas. */
function frasesPosibles(letras) {
    const permitidas = new Set([...letras]);
    return FRASES.filter((frase) =>
        [...frase.toLowerCase()].every((letra) => permitidas.has(letra) || letra === " ")
    );
}

/** Reparte piezas en una línea de un largo aproximado. */
function componer(piezas, largo, rnd) {
    if (piezas.length === 0) return "";
    const salida = [];
    let total = 0;
    while (total < largo) {
        const pieza = piezas[Math.floor(rnd() * piezas.length)];
        salida.push(pieza);
        total += pieza.length + 1;
    }
    return salida.join(" ").trim();
}

/** Construye el texto de una lección. */
function generarTexto(espec, semilla) {
    const rnd = azar(semilla + 1);
    const letras = espec.letras;

    if (espec.modo === "teclas") {
        /* Grupos rotados: «fj jf ff jj» enseña el par en los dos órdenes. */
        const piezas = [];
        const grupos = espec.grupos ?? 3;
        for (let i = 0; i < 14; i += 1) {
            let grupo = "";
            for (let j = 0; j < grupos; j += 1) {
                grupo += letras[(i + j) % letras.length];
            }
            piezas.push(grupo);
        }
        return piezas.join(" ");
    }

    if (espec.modo === "pares") {
        const piezas = [];
        for (let i = 0; i < 22; i += 1) {
            const a = letras[Math.floor(rnd() * letras.length)];
            const b = letras[Math.floor(rnd() * letras.length)];
            piezas.push(`${a}${b}`);
        }
        return componer(piezas, espec.largo ?? 60, rnd);
    }

    if (espec.modo === "numeros") {
        const piezas = [];
        for (let i = 0; i < 24; i += 1) {
            const largo = 2 + Math.floor(rnd() * 3);
            let numero = "";
            for (let j = 0; j < largo; j += 1) {
                numero += letras[Math.floor(rnd() * letras.length)];
            }
            piezas.push(numero);
        }
        return componer(piezas, espec.largo ?? 55, rnd);
    }

    if (espec.modo === "mayusculas") {
        const disponibles = palabrasPosibles(letras);
        const piezas = disponibles.map((palabra) => palabra[0].toUpperCase() + palabra.slice(1));
        return componer(piezas.length ? piezas : FRASES, espec.largo ?? 60, rnd);
    }

    if (espec.modo === "signos") {
        const disponibles = palabrasPosibles(letras);
        const signos = espec.signos ?? ",.";
        const cierres = { "(": ")", "[": "]", '"': '"', "'": "'" };
        const piezas = disponibles.map((palabra, i) => {
            const signo = signos[i % signos.length];
            return cierres[signo] ? `${signo}${palabra}${cierres[signo]}` : `${palabra}${signo}`;
        });
        return componer(piezas, espec.largo ?? 60, rnd).replace(/ ([,;.:!?])/g, "$1");
    }

    if (espec.modo === "lista") {
        const piezas = espec.letras.split(" ");
        return componer(piezas, espec.largo ?? 50, rnd);
    }

    if (espec.modo === "frases") {
        const disponibles = frasesPosibles(letras);
        const piezas = disponibles.length ? disponibles : FRASES;
        return componer(piezas, espec.largo ?? 80, rnd).replace(/([.!?])\s+/g, "$1 ");
    }

    const disponibles = palabrasPosibles(letras);
    return componer(disponibles.length ? disponibles : PALABRAS, espec.largo ?? 60, rnd);
}

/**
 * Plan de las 100 lecciones: etapa, título, letras permitidas y modo de texto.
 * `teclas` es la pista que se muestra bajo el título.
 */
const PLAN = [
    // 1 · Fila guía
    ["F y J: los índices", "fj", "teclas", "f j"],
    ["D y K: los medios", "dk", "teclas", "d k"],
    ["S y L: los anulares", "sl", "teclas", "s l"],
    ["A y punto y coma", "a;", "teclas", "a ;"],
    ["G y H: el centro", "gh", "teclas", "g h"],
    ["Índices largos", "fghj", "pares", "f g h j"],
    ["Anulares y meñiques", "asl;", "pares", "a s l ;"],
    ["La fila entera", "asdfjkl;", "teclas", "asdf jkl;"],
    ["Ritmo en la fila guía", "asdfjkl;", "pares", "asdf jkl;"],
    ["Primeras palabras", "asdfghjkl", "palabras", "asdf jkl;"],

    // 2 · Fila superior
    ["E e I: los medios arriba", "ei", "teclas", "e i"],
    ["R y U: los índices arriba", "ru", "teclas", "r u"],
    ["T y Y: estirando", "ty", "teclas", "t y"],
    ["Q y P: los meñiques arriba", "qp", "teclas", "q p"],
    ["W y O: anulares arriba", "wo", "teclas", "w o"],
    ["La fila superior completa", "qwertyuiop", "teclas", "q w e r t y u i o p"],
    ["Superior y guía", "qwertyuiopasdfghjkl", "palabras", "todas"],
    ["Pares de arriba", "qwertyuiop", "pares", "todas"],
    ["Palabras cortas", "qwertyuiopasdfghjkl", "palabras", "todas"],
    ["Reto de la etapa", "qwertyuiopasdfghjkl", "palabras", "todas"],

    // 3 · Fila inferior
    ["V y N: índices abajo", "vn", "teclas", "v n"],
    ["C y M: medios abajo", "cm", "teclas", "c m"],
    ["X y coma", "x,", "teclas", "x ,"],
    ["Z y punto", "z.", "teclas", "z ."],
    ["B: el índice que se estira", "bb", "teclas", "b"],
    ["La fila de abajo completa", "zxcvbnm,.-", "teclas", "zxcvbnm"],
    ["Las tres filas", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Pares de abajo", "zxcvbnm,./", "pares", "todas"],
    ["Palabras con B y V", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Reto de la etapa", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],

    // 4 · Tres filas
    ["Palabras de tres letras", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Palabras de cuatro", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Palabras de cinco", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Sin mirar: fila guía", "asdfghjkl", "pares", "asdf jkl;"],
    ["Cambio de mano", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Doble letra", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Texto y ritmo", "qwertyuiopasdfghjklzxcvbnm", "pares", "todas"],
    ["Constancia", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Precisión", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],
    ["Reto de la etapa", "qwertyuiopasdfghjklzxcvbnm", "palabras", "todas"],

    // 5 · Números
    ["1 a 5", "12345", "numeros", "1 2 3 4 5"],
    ["6 a 0", "67890", "numeros", "6 7 8 9 0"],
    ["Pares de números", "0123456789", "numeros", "1 a 0"],
    ["Series", "0123456789", "numeros", "1 a 0"],
    ["Números y letras", "0123456789abcdefgh", "numeros", "1 a 0"],
    ["Códigos cortos", "0123456789", "numeros", "1 a 0"],
    ["Fechas", "0123456789", "numeros", "1 a 0"],
    ["Importes", "0123456789", "numeros", "1 a 0"],
    ["Series largas", "0123456789", "numeros", "1 a 0"],
    ["Reto de la etapa", "0123456789", "numeros", "1 a 0"],

    // 6 · Mayúsculas
    ["Shift con la izquierda", "asdfqwerzxcv", "mayusculas", "Shift + letra"],
    ["Shift con la derecha", "jklñpoiunm", "mayusculas", "Shift + letra"],
    ["Nombres propios", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Siglas", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Inicio de frase", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Mayúscula y punto", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Todo en mayúsculas", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Bloq Mayús"],
    ["Mezcla de alturas", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Nombres y apellidos", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],
    ["Reto de la etapa", "abcdefghijklmnopqrstuvwxyz", "mayusculas", "Shift + letra"],

    // 7 · Signos
    ["La coma", "abcdefghijklmnopqrstuvwxyz", "signos", ",", ", "],
    ["El punto", "abcdefghijklmnopqrstuvwxyz", "signos", ".", ". "],
    ["Punto y coma", "abcdefghijklmnopqrstuvwxyz", "signos", ";", "; "],
    ["Dos puntos", "abcdefghijklmnopqrstuvwxyz", "signos", ":", ": "],
    ["El guion", "abcdefghijklmnopqrstuvwxyz", "signos", "-", "- "],
    ["La barra", "abcdefghijklmnopqrstuvwxyz", "signos", "/", "/ "],
    ["Interrogación y exclamación", "abcdefghijklmnopqrstuvwxyz", "signos", "?!", "? !"],
    ["Comillas y paréntesis", "abcdefghijklmnopqrstuvwxyz", "signos", "()", "( )"],
    [
        "Acentos y eñe",
        "mamá papá café árbol música página niño niña mañana años mamá papel",
        "lista",
        "á é í ó ú ñ",
    ],
    ["Reto de la etapa", "abcdefghijklmnopqrstuvwxyz", "frases", "todas las teclas"],

    // 8 · Palabras largas
    ["Palabras de seis", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Palabras de siete", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Palabras de ocho", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Sin mirar abajo", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Ritmo constante", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Menos errores", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Palabras seguidas", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Manos alternas", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Texto largo", "abcdefghijklmnopqrstuvwxyz", "palabras", "todas"],
    ["Reto de la etapa", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],

    // 9 · Frases
    ["Primera frase", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Frase y punto", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Dos frases", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Ritmo de frase", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Sin pausas", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Con comas", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Frase larga", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Precisión total", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Velocidad media", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Reto de la etapa", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],

    // 10 · Velocidad
    ["Calentamiento", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Sin errores", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Pulso firme", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Manos relajadas", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Frase completa", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Dos frases seguidas", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Contra el reloj", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Récord personal", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Última prueba", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
    ["Examen final", "abcdefghijklmnopqrstuvwxyz", "frases", "todas"],
];

/** Segundos por carácter de cada etapa: el objetivo se aprieta poco a poco. */
const RITMO = [2.4, 2.2, 2.1, 2, 1.9, 1.9, 1.8, 1.7, 1.6, 1.5];

export const LECCIONES = PLAN.map(([titulo, letras, modo, teclas], posicion) => {
    const etapa = Math.floor(posicion / 10);
    const texto = generarTexto({ letras, modo }, posicion + 1);
    return {
        id: `${ETAPAS[etapa].id}-${String((posicion % 10) + 1).padStart(2, "0")}`,
        etapa,
        etapaId: ETAPAS[etapa].id,
        etapaTitulo: ETAPAS[etapa].titulo,
        numero: (posicion % 10) + 1,
        titulo,
        teclas,
        texto,
        objetivo: Math.max(20, Math.round(texto.length * RITMO[etapa])),
    };
});

/** Lecciones de una etapa. */
export function leccionesDeEtapa(etapa) {
    return LECCIONES.filter((leccion) => leccion.etapa === etapa);
}
