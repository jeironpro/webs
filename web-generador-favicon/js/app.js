const TAMANOS = [16, 32, 48, 180, 192, 512];
const TAMANOS_ICO = [16, 32, 48];
const TAMANOS_MUESTRA = [16, 32, 48];
const LADO_PREVIA = 512;

const estado = {
    origen: "texto",
    texto: "F",
    fondo: "#1d4ed8",
    tinta: "#ffffff",
    forma: "redondeado",
    imagen: null,
};

const formulario = document.getElementById("formulario");
const grupoTexto = document.getElementById("grupo-texto");
const grupoImagen = document.getElementById("grupo-imagen");
const campoTexto = document.getElementById("campo-texto");
const campoFondo = document.getElementById("campo-fondo");
const campoTinta = document.getElementById("campo-tinta");
const campoArchivo = document.getElementById("campo-archivo");
const campoForma = document.getElementById("campo-forma");
const mensaje = document.getElementById("estado");
const previaGrande = document.getElementById("previa-grande");
const previaTamanos = document.getElementById("previa-tamanos");
const descargas = document.getElementById("descargas");
const descargasVacio = document.getElementById("descargas-vacio");
const botonGenerar = document.getElementById("boton-generar");
const botonCopiar = document.getElementById("boton-copiar");

const enlacesGenerados = [];

const ETIQUETAS = [
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">',
    '<link rel="apple-touch-icon" href="/favicon-180.png">',
    '<link rel="manifest" href="/manifest.json">',
].join("\n");

function leerFormulario() {
    const marcado = formulario.querySelector('input[name="origen"]:checked');
    estado.origen = marcado ? marcado.value : "texto";
    estado.texto = campoTexto.value.slice(0, 3).trim() || "F";
    estado.fondo = campoFondo.value;
    estado.tinta = campoTinta.value;
    estado.forma = campoForma.value;
    grupoTexto.hidden = estado.origen !== "texto";
    grupoImagen.hidden = estado.origen !== "imagen";
}

function trazarForma(ctx, lado) {
    ctx.beginPath();
    if (estado.forma === "circulo") {
        ctx.arc(lado / 2, lado / 2, lado / 2, 0, Math.PI * 2);
    } else if (estado.forma === "redondeado") {
        ctx.roundRect(0, 0, lado, lado, lado * 0.2);
    } else {
        ctx.rect(0, 0, lado, lado);
    }
}

function ajustarFuente(ctx, texto, lado) {
    let tamano = lado * 0.62;
    ctx.font = `700 ${tamano}px "Space Grotesk", system-ui, sans-serif`;
    while (ctx.measureText(texto).width > lado * 0.76 && tamano > lado * 0.18) {
        tamano *= 0.94;
        ctx.font = `700 ${tamano}px "Space Grotesk", system-ui, sans-serif`;
    }
}

function dibujarIcono(ctx, lado) {
    ctx.clearRect(0, 0, lado, lado);
    ctx.save();
    trazarForma(ctx, lado);
    ctx.clip();
    ctx.fillStyle = estado.fondo;
    ctx.fillRect(0, 0, lado, lado);

    if (estado.origen === "imagen" && estado.imagen) {
        const { width, height } = estado.imagen;
        const escala = Math.max(lado / width, lado / height);
        const ancho = width * escala;
        const alto = height * escala;
        ctx.drawImage(estado.imagen, (lado - ancho) / 2, (lado - alto) / 2, ancho, alto);
    } else {
        ctx.fillStyle = estado.tinta;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ajustarFuente(ctx, estado.texto, lado);
        ctx.fillText(estado.texto, lado / 2, lado / 2 + lado * 0.02);
    }

    ctx.restore();
}

function pintarPrevia() {
    dibujarIcono(previaGrande.getContext("2d"), LADO_PREVIA);
    previaTamanos.textContent = "";

    TAMANOS_MUESTRA.forEach((tamano) => {
        const figura = document.createElement("figure");
        figura.className = "previa__muestra";
        const canvas = document.createElement("canvas");
        canvas.width = tamano;
        canvas.height = tamano;
        canvas.style.width = `${tamano * 1.6}px`;
        canvas.style.height = `${tamano * 1.6}px`;
        dibujarIcono(canvas.getContext("2d"), tamano);
        const pie = document.createElement("figcaption");
        pie.textContent = `${tamano}px`;
        figura.append(canvas, pie);
        previaTamanos.append(figura);
    });
}

function pngDe(tamano) {
    const canvas = document.createElement("canvas");
    canvas.width = tamano;
    canvas.height = tamano;
    dibujarIcono(canvas.getContext("2d"), tamano);
    return new Promise((resolver) => canvas.toBlob(resolver, "image/png"));
}

function blobADataUrl(blob) {
    return new Promise((resolver, rechazar) => {
        const lector = new FileReader();
        lector.addEventListener("load", () => resolver(lector.result));
        lector.addEventListener("error", () => rechazar(new Error("No se pudo leer el PNG")));
        lector.readAsDataURL(blob);
    });
}

function crearIco(pngs) {
    const datos = TAMANOS_ICO.map((tamano) => ({
        tamano,
        bytes: new Uint8Array(pngs[tamano].size),
    }));
    return Promise.all(
        TAMANOS_ICO.map(async (tamano, indice) => {
            datos[indice].bytes = new Uint8Array(await pngs[tamano].arrayBuffer());
        })
    ).then(() => empaquetarIco(datos));
}

function empaquetarIco(datos) {
    const cabecera = 6 + 16 * datos.length;
    const total = datos.reduce((suma, dato) => suma + dato.bytes.length, cabecera);
    const buffer = new ArrayBuffer(total);
    const vista = new DataView(buffer);
    const bytes = new Uint8Array(buffer);

    vista.setUint16(0, 0, true);
    vista.setUint16(2, 1, true);
    vista.setUint16(4, datos.length, true);

    let desplazamiento = cabecera;
    datos.forEach((dato, indice) => {
        const base = 6 + indice * 16;
        bytes[base] = dato.tamano >= 256 ? 0 : dato.tamano;
        bytes[base + 1] = dato.tamano >= 256 ? 0 : dato.tamano;
        bytes[base + 2] = 0;
        bytes[base + 3] = 0;
        vista.setUint16(base + 4, 1, true);
        vista.setUint16(base + 6, 32, true);
        vista.setUint32(base + 8, dato.bytes.length, true);
        vista.setUint32(base + 12, desplazamiento, true);
        bytes.set(dato.bytes, desplazamiento);
        desplazamiento += dato.bytes.length;
    });

    return new Blob([buffer], { type: "image/x-icon" });
}

function escapar(texto) {
    return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function crearSvg(pngs) {
    const recorte =
        estado.forma === "circulo"
            ? '<circle cx="256" cy="256" r="256"/>'
            : estado.forma === "redondeado"
              ? '<rect width="512" height="512" rx="102"/>'
              : '<rect width="512" height="512"/>';

    let contenido;
    if (estado.origen === "imagen" && estado.imagen) {
        const dataUrl = await blobADataUrl(pngs[LADO_PREVIA]);
        contenido = `<image href="${dataUrl}" width="512" height="512" preserveAspectRatio="xMidYMid slice"/>`;
    } else {
        const letra = estado.texto.length >= 3 ? 168 : estado.texto.length === 2 ? 220 : 300;
        contenido = `<text x="256" y="266" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="${letra}" fill="${estado.tinta}">${escapar(estado.texto)}</text>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs><clipPath id="forma">${recorte}</clipPath></defs><g clip-path="url(#forma)"><rect width="512" height="512" fill="${estado.fondo}"/>${contenido}</g></svg>`;
}

function crearManifest() {
    const datos = {
        name: "Mi web",
        short_name: "Mi web",
        start_url: "/",
        display: "standalone",
        background_color: estado.fondo,
        theme_color: estado.fondo,
        icons: [
            { src: "/favicon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/favicon-512.png", sizes: "512x512", type: "image/png" },
        ],
    };
    return JSON.stringify(datos, null, 2);
}

function formatearPeso(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} kB`;
}

function limpiarDescargas() {
    enlacesGenerados.forEach((url) => URL.revokeObjectURL(url));
    enlacesGenerados.length = 0;
    descargas.textContent = "";
}

function pintarDescargas(archivos) {
    limpiarDescargas();
    archivos.forEach(({ nombre, blob }) => {
        const elemento = document.createElement("li");
        elemento.className = "descargas__item";
        const enlace = document.createElement("a");
        enlace.className = "descargas__enlace";
        enlace.href = URL.createObjectURL(blob);
        enlace.download = nombre;
        enlace.textContent = nombre;
        const peso = document.createElement("span");
        peso.className = "descargas__peso";
        peso.textContent = formatearPeso(blob.size);
        elemento.append(enlace, peso);
        descargas.append(elemento);
        enlacesGenerados.push(enlace.href);
    });
    descargasVacio.hidden = archivos.length > 0;
}

async function generarArchivos() {
    leerFormulario();
    mensaje.textContent = "Preparando los archivos...";
    botonGenerar.disabled = true;

    try {
        const pngs = {};
        for (const tamano of TAMANOS) {
            pngs[tamano] = await pngDe(tamano);
        }

        const archivos = [
            { nombre: "favicon.ico", blob: await crearIco(pngs) },
            ...TAMANOS.map((tamano) => ({ nombre: `favicon-${tamano}.png`, blob: pngs[tamano] })),
            {
                nombre: "favicon.svg",
                blob: new Blob([await crearSvg(pngs)], { type: "image/svg+xml" }),
            },
            {
                nombre: "manifest.json",
                blob: new Blob([crearManifest()], { type: "application/json" }),
            },
        ];

        pintarDescargas(archivos);
        mensaje.textContent = `Listos ${archivos.length} archivos: ICO, ${TAMANOS.length} PNG, SVG y manifest.json.`;
    } catch {
        mensaje.textContent = "No se pudieron preparar los archivos. Prueba con otra imagen.";
    } finally {
        botonGenerar.disabled = false;
    }
}

async function copiarEtiquetas() {
    try {
        await navigator.clipboard.writeText(ETIQUETAS);
        mensaje.textContent = "Etiquetas HTML copiadas al portapapeles.";
    } catch {
        mensaje.textContent = "El navegador no dejo copiar. Selecciona las etiquetas a mano.";
    }
}

campoArchivo.addEventListener("change", async () => {
    const archivo = campoArchivo.files && campoArchivo.files[0];
    if (!archivo) return;
    try {
        estado.imagen = await createImageBitmap(archivo);
        mensaje.textContent = `Imagen cargada: ${archivo.name}.`;
    } catch {
        estado.imagen = null;
        mensaje.textContent = "No se pudo leer la imagen. Prueba con un PNG o un JPG.";
    }
    pintarPrevia();
});

formulario.addEventListener("input", () => {
    leerFormulario();
    pintarPrevia();
});

formulario.addEventListener("change", () => {
    leerFormulario();
    pintarPrevia();
});

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    generarArchivos();
});

botonCopiar.addEventListener("click", () => {
    copiarEtiquetas();
});

document.querySelectorAll("[data-year]").forEach((nodo) => {
    nodo.textContent = String(new Date().getFullYear());
});

leerFormulario();
pintarPrevia();
