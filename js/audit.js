const $ = (id) => document.getElementById(id);
const cuerpo = $("filas");
const buscar = $("cerca");
const porGrupo = $("grupo");
const porEstado = $("estado");
const contador = $("contador");
const vacio = $("vacio");
const vacioMensaje = $("vacio-mensaje");
const vacioReset = $("vacio-reset");

const filas = [...cuerpo.rows];
const total = filas.length;

const grupos = [...new Set(filas.map((fila) => fila.dataset.grupo))]
    .filter((grupo) => grupo !== "Catálogo")
    .sort();

grupos.forEach((grupo) => {
    const opcion = document.createElement("option");
    opcion.value = grupo;
    opcion.textContent = grupo;
    porGrupo.append(opcion);
});

function filtrar() {
    const texto = buscar.value.trim().toLowerCase();
    const grupo = porGrupo.value;
    const estado = porEstado.value;

    let visibles = 0;
    for (const fila of filas) {
        const coincideTexto = !texto || fila.textContent.toLowerCase().includes(texto);
        const coincideGrupo =
            !grupo ||
            (grupo === "catalogo"
                ? fila.dataset.grupo === "Catálogo"
                : fila.dataset.grupo === grupo);
        const coincideEstado = !estado || fila.dataset.estado === estado;
        const mostrar = coincideTexto && coincideGrupo && coincideEstado;
        fila.hidden = !mostrar;
        if (mostrar) visibles += 1;
    }

    contador.textContent =
        visibles === total ? `${total} entradas` : `${visibles} de ${total} entradas`;

    vacio.hidden = visibles > 0;
    if (visibles === 0) {
        vacioMensaje.textContent = texto
            ? `Sin resultados para «${buscar.value.trim()}».`
            : "Sin resultados con estos filtros.";
    }
}

buscar.addEventListener("input", filtrar);
porGrupo.addEventListener("change", filtrar);
porEstado.addEventListener("change", filtrar);

vacioReset.addEventListener("click", () => {
    buscar.value = "";
    porGrupo.value = "";
    porEstado.value = "";
    filtrar();
});

filtrar();
