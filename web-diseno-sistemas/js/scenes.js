const SVG_NS = "http://www.w3.org/2000/svg";

const el = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
};

const svg = (viewBox, className, d) => {
    const icon = document.createElementNS(SVG_NS, "svg");
    icon.setAttribute("viewBox", viewBox);
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    if (className) icon.setAttribute("class", className);
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    icon.append(path);
    return icon;
};

const arrow = () => svg("0 0 24 12", "dg-arrow", "M1 6h20m-6-5 6 5-6 5");

const stateFor = (position, current) =>
    position === current ? "is-current" : position < current ? "is-past" : "";

const card = ({ role, title, meta, state = "" }) => {
    const node = el("div", `dg-card${state ? ` ${state}` : ""}`);
    if (role) node.append(el("span", "dg-card__role", role));
    node.append(el("strong", "dg-card__title", title));
    if (meta) node.append(el("span", "dg-card__meta", meta));
    return node;
};

const stack = (children, extraClass = "") => {
    const box = el("div", `dg-stack${extraClass ? ` ${extraClass}` : ""}`);
    children.forEach((child) => box.append(child));
    return box;
};

const row = (items) => {
    const box = el("div", "dg-row");
    items.forEach((item, position) => {
        if (!item) return;
        if (position > 0) box.append(arrow());
        box.append(item);
    });
    return box;
};

const note = (text, tone = "") => el("p", `dg-note${tone ? ` is-${tone}` : ""}`, text);

const extra = ({ role, title, meta, tone = "" }) => {
    const box = el("div", `dg-extra${tone ? ` is-${tone}` : ""}`);
    if (role) box.append(el("span", "dg-card__role", role));
    box.append(el("strong", "dg-card__title", title));
    if (meta) box.append(el("span", "dg-card__meta", meta));
    return box;
};

const caption = (step) => {
    const box = el("div", "dg-caption");
    box.append(
        el("span", "dg-caption__tag", step.tag),
        el("span", "dg-caption__title", step.title)
    );
    return box;
};

const frame = (kind, children) => {
    const wrapper = el("div", `dg dg--${kind}`);
    children.forEach((child) => {
        if (child) wrapper.append(child);
    });
    return wrapper;
};

export const SCENE_KINDS = {
    "request-travels": "request",
    "latency-throughput": "latency",
    "napkin-math": "flow",
    "vertical-horizontal": "compare",
    "load-balancing": "cluster",
    "stateless-services": "compare",
    caching: "flow",
    "content-delivery": "flow",
    "sql-vs-nosql": "compare",
    indexes: "flow",
    "storage-engines": "pipeline",
    replication: "cluster",
    sharding: "cluster",
    "consistent-hashing": "cluster",
    "unique-ids": "flow",
    "cap-consistency": "partition",
    "consensus-leader": "cluster",
    "transactions-isolation": "transactions",
    "files-media": "files",
    "rest-rpc-graphql": "compare",
    "message-queues": "queue",
    "pubsub-events": "pubsub",
    "realtime-updates": "chat",
    "redundancy-failover": "cluster",
    "rate-limiting": "security",
    "timeouts-retries": "flow",
    observability: "pipeline",
    "monolith-microservices": "compare",
    "service-discovery-gateway": "discovery",
    "sagas-distributed-transactions": "flow",
    "batch-streaming": "pipeline",
    authentication: "security",
    authorization: "security",
    "encryption-secrets": "security",
    testing: "pipeline",
    "ci-cd": "pipeline",
    "hld-lld": "flow",
    "url-shortener": "flow",
    "news-feed": "feed",
    "chat-system": "chat",
};

const CLUSTER_BADGES = {
    "load-balancing": ["", "round robin", "nodo caído", "sesión pegajosa", "capa 4 / capa 7"],
    replication: [
        "",
        "líder y seguidores",
        "lag de replicación",
        "sin split brain",
        "consistencia declarada",
        "R + W > N",
        "leer de réplica",
    ],
    sharding: [
        "",
        "clave de partición",
        "shard caliente",
        "consulta cruzada",
        "rebalanceo",
        "dos mil millones de filas",
        "tenant ruidoso",
    ],
    "consistent-hashing": [
        "",
        "anillo",
        "nodos virtuales",
        "réplicas",
        "cambio de tamaño",
        "un sexto, no todo",
        "replicar vecinos",
    ],
    "consensus-leader": [
        "",
        "quórum",
        "Raft en una frase",
        "la minoría no avanza",
        "no lo construyas",
        "cinco nodos, dos fallos",
        "partición de red",
    ],
    "redundancy-failover": ["", "activo-activo", "health check", "capacidad N+1", "RTO / RPO"],
};

const SECURITY_BADGES = {
    "rate-limiting": [
        "",
        "token bucket",
        "ventana deslizante",
        "clave por tenant",
        "429 · Retry-After",
        "cien por minuto",
        "reintento con espera",
    ],
    authentication: ["", "hash + salt", "sesión o token", "MFA", "cookie segura · CSRF"],
    authorization: ["", "RBAC / ABAC", "acceso denegado", "ownership", "denegar por defecto"],
    "encryption-secrets": [
        "",
        "cifra en tránsito",
        "cifra en reposo",
        "secreto expuesto",
        "rotación y auditoría",
    ],
};

const FEED_BADGES = [
    "",
    "fan-out al escribir",
    "se arma al abrir el feed",
    "modelo híbrido",
    "cursor estable",
    "200 timelines por post",
    "cuenta grande: fan-out al leer",
];

const QUEUE_NOTES = [
    "",
    "productor y cola desacoplados",
    "entrega al menos una vez",
    "frena al productor: backpressure",
    "profundidad + edad",
    "cuántos workers hacen falta",
    "duplicado · idempotencia",
];

const PUBSUB_NOTES = [
    "el checkout hace demasiado",
    "topic y suscriptores",
    "orden por clave",
    "duplicados · idempotencia",
    "evento de negocio",
];

const CHAT_BADGES = {
    "realtime-updates": [
        "",
        "polling, SSE y WebSocket",
        "cada conexión cuesta",
        "reconexión · cursor",
        "autoriza cada sala",
    ],
    "chat-system": [
        "",
        "gateway y broker",
        "historial y orden",
        "entrega y duplicados",
        "presencia y escala",
        "20 M de conexiones",
        "cambio de red",
    ],
};

const PARTITION_BADGES = [
    "la red se rompe",
    "C · A · P",
    "CP o AP",
    "conflicto",
    "elige por operación",
    "intersección del quórum",
    "saldo ≠ likes",
];

const TX_BADGES = [
    "el mismo asiento",
    "ACID",
    "aislamiento",
    "lost update",
    "transacción corta",
    "el último asiento",
    "serializable cuesta",
];

const FILE_BADGES = [
    "",
    "subida directa",
    "metadatos y permisos",
    "CDN delante del bucket",
    "ciclo de vida",
];

const DISCOVERY_BADGES = [
    "",
    "registro y salud",
    "gateway de entrada",
    "balanceo",
    "no lo construyas",
];

const COMPARISONS = {
    "vertical-horizontal": {
        origin: "Tráfico",
        options: [
            { title: "Vertical", nodes: ["Servidor", "+ CPU · RAM"] },
            { title: "Horizontal", nodes: ["Balanceador", "App 1 · App 2"] },
        ],
        focus: [null, 0, 1, 0, 0],
        badges: [
            "dos caminos",
            "más de lo mismo",
            "repartir el trabajo",
            "estado compartido",
            "empieza simple",
        ],
    },
    "stateless-services": {
        origin: "Cliente",
        options: [
            { title: "Token", nodes: ["Token firmado", "sin consulta"] },
            { title: "Sesión central", nodes: ["Sesión", "Redis"] },
        ],
        focus: [null, null, null, null, null],
        badges: [
            "estado fuera",
            "token o sesión",
            "revocación",
            "réplicas",
            "instancia reemplazable",
        ],
    },
    "sql-vs-nosql": {
        origin: "Cliente",
        options: [
            { title: "SQL", nodes: ["Relaciones", "Transacciones"] },
            { title: "NoSQL", nodes: ["Documentos", "Clave-valor"] },
        ],
        focus: [null, 0, 1, 1, 0],
        badges: [
            "la forma manda",
            "relacional",
            "familias NoSQL",
            "consistencia",
            "empieza conocido",
        ],
    },
    "rest-rpc-graphql": {
        origin: "Móvil",
        options: [
            { title: "REST", nodes: ["Recursos", "GET · POST"] },
            { title: "RPC", nodes: ["Acciones", "Contrato tipado"] },
            { title: "GraphQL", nodes: ["Campos", "Una petición"] },
        ],
        focus: [null, 0, 1, 2, null],
        badges: ["un contrato", "recursos", "acciones", "pide lo justo", "elige por cliente"],
    },
    "monolith-microservices": {
        origin: "Cliente",
        options: [
            { title: "Monolito modular", nodes: ["Un despliegue", "Transacciones locales"] },
            { title: "Microservicios", nodes: ["Servicios", "Sagas y contratos"] },
        ],
        focus: [null, 0, 1, 1, 0],
        badges: [
            "el precio de distribuir",
            "módulos con límites",
            "límites por dominio",
            "la saga",
            "parte por dolor",
        ],
    },
};

function renderFlow(lesson, step, index) {
    const labels = lesson.scene.labels;
    const current = Math.min(index, labels.length - 1);
    const cards = labels.map((text, position) =>
        card({
            role: `paso 0${position + 1}`,
            title: text,
            state: stateFor(position, current),
        })
    );

    return frame("flow", [row(cards), caption(step)]);
}

function renderPipeline(lesson, step, index) {
    const labels = lesson.scene.labels;
    const current = Math.min(index, labels.length - 1);
    const rollback = lesson.id === "ci-cd" && index === 4;
    const cards = labels.map((text, position) =>
        card({
            role: `etapa 0${position + 1}`,
            title: text,
            meta:
                position === current
                    ? rollback
                        ? "↺ rollback"
                        : "en curso"
                    : position < current
                      ? "hecha"
                      : undefined,
            state: stateFor(position, current),
        })
    );

    return frame("pipeline", [row(cards), caption(step)]);
}

function renderQueue(lesson, step, index) {
    const labels = lesson.scene.labels;
    const depths = [0, 3, 6, 11, 6, 4, 9];
    const depth = depths[Math.min(index, depths.length - 1)];

    const producer = card({
        role: "productor",
        title: labels[0],
        meta: "encola y responde",
        state: index <= 1 ? "is-current" : "is-past",
    });

    const queue = el("div", "dg-queue");
    queue.append(el("span", "dg-card__role", "cola"), el("strong", "dg-card__title", labels[1]));
    const lane = el("div", "dg-lane");
    for (let dot = 0; dot < Math.min(depth, 12); dot += 1) {
        lane.append(el("i", dot % 4 === 0 ? "dg-dot is-hot" : "dg-dot"));
    }
    if (depth === 0) lane.append(el("span", "dg-lane__empty", "vacía"));
    queue.append(lane, el("span", "dg-card__meta", `${depth} en cola`));

    const workers = stack(
        [labels[2], labels[3], "Worker 3"].map((text, position) => {
            const failed = index === 3 && position === 1;
            return card({
                role: `consumidor ${position + 1}`,
                title: text,
                meta: failed ? "falla" : undefined,
                state: failed ? "is-failed" : index >= 2 ? "is-current" : "",
            });
        })
    );

    const children = [row([producer, queue, workers])];
    const message = QUEUE_NOTES[index];
    if (message) children.push(note(message, index === 3 ? "warn" : ""));
    if (index >= 3) {
        children.push(
            extra({
                role: "dead letter queue",
                title: "DLQ",
                meta: index === 3 ? "1 mensaje fallido" : "reintento manual",
                tone: "warn",
            })
        );
    }
    children.push(caption(step));
    return frame("queue", children);
}

function renderPubsub(lesson, step, index) {
    const labels = lesson.scene.labels;
    const producer = card({
        role: "productor",
        title: labels[0],
        meta: "publica un evento",
        state: index === 0 ? "is-current" : "is-past",
    });

    const topic = el("div", "dg-card dg-card--accent dg-card--wide");
    topic.append(
        el("span", "dg-card__role", "topic"),
        el("strong", "dg-card__title", labels[1]),
        el("span", "dg-card__meta", "order.created")
    );

    const subscribers = stack(
        [labels[2], labels[3], "Susc. C"].map((text, position) =>
            card({
                role: `suscriptor ${position + 1}`,
                title: text,
                state: index >= 2 ? "is-current" : "",
            })
        )
    );

    const children = [row([producer, topic, subscribers])];
    if (PUBSUB_NOTES[index]) children.push(note(PUBSUB_NOTES[index], index === 3 ? "warn" : ""));
    children.push(caption(step));
    return frame("pubsub", children);
}

function renderCluster(lesson, step, index) {
    const labels = lesson.scene.labels;
    const isLeader = ["replication", "consensus-leader"].includes(lesson.id) && index >= 2;

    const client = card({
        role: "entrada",
        title: labels[0],
        state: index === 0 ? "is-current" : "is-past",
    });

    const entry = card({
        role: "coordinación",
        title: labels[1],
        meta: isLeader ? "coordina" : undefined,
        state: index === 1 ? "is-current" : index > 1 ? "is-past" : "",
    });
    if (isLeader) entry.classList.add("is-leader");

    const nodes = stack(
        [labels[2], labels[3]].map((text, position) => {
            const failed = lesson.id === "load-balancing" && index === 2 && position === 1;
            const leader = isLeader && position === 0;
            return card({
                role: leader ? "líder" : "nodo",
                title: text,
                meta: failed ? "sin respuesta" : undefined,
                state: failed
                    ? "is-failed"
                    : leader
                      ? "is-current is-leader"
                      : index >= 2
                        ? "is-current"
                        : "",
            });
        })
    );

    const children = [row([client, entry, nodes])];
    const message = CLUSTER_BADGES[lesson.id]?.[index];
    if (message)
        children.push(note(message, lesson.id === "load-balancing" && index === 2 ? "bad" : ""));
    children.push(caption(step));
    return frame("cluster", children);
}

function renderSecurity(lesson, step, index) {
    const labels = lesson.scene.labels;
    const gateIcon = svg(
        "0 0 24 24",
        "dg-gate__icon",
        "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 15v2"
    );

    const client = card({
        role: "origen",
        title: labels[0],
        state: index === 0 ? "is-current" : "is-past",
    });

    const gate = el("div", "dg-card dg-card--accent dg-gate");
    gate.append(
        gateIcon,
        el("strong", "dg-card__title", labels[1]),
        el("span", "dg-card__meta", index >= 1 ? "control activo" : "paso libre")
    );

    const denied = lesson.id === "authorization" && index === 2;
    const policy = card({
        role: "política",
        title: labels[2],
        state: index === 1 ? "is-current" : index > 1 ? "is-past" : "",
    });
    const resource = card({
        role: "recurso",
        title: labels[3],
        meta: denied ? "denegado" : undefined,
        state: denied ? "is-failed" : index >= 3 ? "is-current" : "",
    });

    const children = [row([client, gate, policy, resource])];
    const message = SECURITY_BADGES[lesson.id]?.[index];
    if (message) {
        const bad =
            (lesson.id === "authorization" && index === 2) ||
            (lesson.id === "encryption-secrets" && index === 3);
        children.push(note(message, bad ? "bad" : ""));
    }
    children.push(caption(step));
    return frame("security", children);
}

function renderFeed(lesson, step, index) {
    const labels = lesson.scene.labels;
    const source = card({
        role: "publicación",
        title: labels[0],
        state: index === 0 ? "is-current" : "is-past",
    });
    const fanout = card({
        role: "fan-out",
        title: labels[1],
        meta: index >= 1 ? "200 seguidores" : "sin repartir",
        state: index === 1 ? "is-current" : index > 1 ? "is-past" : "",
    });
    const timelines = stack(
        ["A", "B", "C"].map((suffix, position) => {
            const rowBox = el("div", `dg-timeline${index === 2 ? " is-current" : ""}`);
            rowBox.append(
                el("span", "dg-timeline__name", `${labels[2]} ${suffix}`),
                el("span", "dg-timeline__count", index >= 2 ? `${position + 1} post` : "—")
            );
            return rowBox;
        }),
        "dg-stack--timelines"
    );
    const ranking = card({
        role: "orden",
        title: labels[3],
        meta: index >= 4 ? "cursor estable" : undefined,
        state: index >= 3 ? "is-current" : "",
    });

    const children = [row([source, fanout, timelines, ranking])];
    const message = FEED_BADGES[index];
    if (message) children.push(note(message, index === 1 ? "warn" : ""));
    if (index === 5) {
        children.push(
            extra({
                role: "fan-out al leer",
                title: "una cuenta con 50 M de seguidores",
                meta: "se resuelve al abrir el feed",
                tone: "warn",
            })
        );
    }
    children.push(caption(step));
    return frame("feed", children);
}

function renderChat(lesson, step, index) {
    const labels = lesson.scene.labels;
    const clients = stack([
        card({
            role: "conexión",
            title: `${labels[0]} A`,
            state: index === 0 ? "is-current" : "is-past",
        }),
        card({
            role: "conexión",
            title: `${labels[0]} B`,
            state: index === 0 ? "is-current" : "is-past",
        }),
    ]);
    const gateway = card({
        role: "entrada",
        title: labels[1],
        state: index === 1 ? "is-current" : index > 1 ? "is-past" : "",
    });
    const broker = card({
        role: "mensajes",
        title: labels[2],
        state: index === 2 ? "is-current" : index > 2 ? "is-past" : "",
    });
    const store = card({
        role: "historial",
        title: labels[3],
        state: index >= 3 ? "is-current" : "",
    });

    const children = [row([clients, gateway, broker, store])];
    const message = CHAT_BADGES[lesson.id]?.[index];
    if (message) children.push(note(message, index === 3 ? "warn" : ""));
    children.push(caption(step));
    return frame("chat", children);
}

function renderLatency(lesson, step, index) {
    const values = [
        [20, 38],
        [55, 92],
        [45, 160],
        [130, 65],
        [30, 55],
        [22, 180],
        [90, 240],
    ];
    const queues = [8, 88, 72, 40, 20, 30, 95];
    const notes = [
        "",
        "cola al 88 %",
        "la media esconde la cola",
        "mínimo físico",
        "presupuesto repartido",
        "1 de cada 100 llamadas",
        "cola desbordada",
    ];
    const stepIndex = Math.min(index, values.length - 1);
    const [first, second] = values[stepIndex];
    const names = stepIndex === 3 ? ["RTT", "un viaje"] : ["p50", "p99"];
    const max = 320;

    const chart = el("div", "dg-chart");
    [
        { name: names[0], value: first },
        { name: names[1], value: second },
    ].forEach(({ name, value }) => {
        const bar = el("div", "dg-bar");
        const track = el("div", "dg-bar__track");
        const fill = el("span", "dg-bar__fill");
        fill.style.height = `${Math.max(5, Math.round((value / max) * 100))}%`;
        track.append(fill, el("span", "dg-bar__value", `${value} ms`));
        bar.append(track, el("span", "dg-bar__label", name));
        chart.append(bar);
    });

    const queue = el("div", `dg-meter${queues[stepIndex] >= 70 ? " is-warn" : ""}`);
    const queueHead = el("div", "dg-meter__head");
    queueHead.append(
        el("span", "dg-card__role", "cola"),
        el("span", "dg-meter__value", `${queues[stepIndex]} %`)
    );
    const meterTrack = el("div", "dg-meter__track");
    const meterFill = el("span", "dg-meter__fill");
    meterFill.style.width = `${queues[stepIndex]}%`;
    meterTrack.append(meterFill);
    queue.append(queueHead, meterTrack);

    const children = [chart, queue];
    if (notes[stepIndex]) children.push(note(notes[stepIndex], stepIndex === 0 ? "" : "warn"));
    children.push(caption(step));
    return frame("latency", children);
}

function renderCompare(lesson, step, index) {
    const config = COMPARISONS[lesson.id];
    const focus = config.focus[index];
    const highlight = focus === null ? config.options.map((_, position) => position) : [focus];

    const origin = card({ role: "origen", title: config.origin });
    const options = el("div", "dg-options");
    config.options.forEach((option, position) => {
        const active = highlight.includes(position);
        const box = el("div", `dg-option${active ? " is-active" : ""}`);
        box.append(el("span", "dg-option__title", option.title));
        option.nodes.forEach((text) => {
            box.append(el("span", `dg-subnode${active ? " is-active" : ""}`, text));
        });
        options.append(box);
    });

    const children = [row([origin, options])];
    if (config.badges[index]) children.push(note(config.badges[index]));
    children.push(caption(step));
    return frame("compare", children);
}

function renderPartition(lesson, step, index) {
    const labels = lesson.scene.labels;
    const client = card({
        role: "cliente",
        title: labels[0],
        state: index === 0 ? "is-current" : "is-past",
    });
    const zoneA = card({
        role: "zona a",
        title: labels[2],
        meta: "consistencia",
        state: index >= 1 ? "is-current" : "",
    });
    const zoneB = card({
        role: "zona b",
        title: labels[3],
        meta: "disponibilidad",
        state: index >= 1 ? "is-current" : "",
    });
    const split = el("div", "dg-split");
    const breakBox = el("div", "dg-break");
    breakBox.append(el("strong", "", `× ${labels[1]}`), el("span", "", "sin conexión"));
    split.append(zoneA, breakBox, zoneB);

    const children = [row([client]), split];
    if (PARTITION_BADGES[index])
        children.push(note(PARTITION_BADGES[index], index === 3 ? "warn" : ""));
    children.push(caption(step));
    return frame("partition", children);
}

function renderTransactions(lesson, step, index) {
    const labels = lesson.scene.labels;
    const txA = card({
        role: "transacción",
        title: labels[0],
        meta: "lee y escribe",
        state: index === 0 ? "is-current" : "is-past",
    });
    const lock = card({
        role: "recurso",
        title: labels[1],
        meta: index >= 1 ? "bloqueo exclusivo" : "libre",
        state: index >= 1 && index <= 2 ? "is-current" : index > 2 ? "is-past" : "",
    });
    const txB = card({
        role: "transacción",
        title: labels[2],
        meta: index >= 1 ? "espera el bloqueo" : undefined,
        state: index === 3 ? "is-failed" : index >= 1 ? "is-current" : "",
    });
    const commit = card({
        role: "cierre",
        title: labels[3],
        meta: "todo o nada",
        state: index >= 1 ? "is-current" : "",
    });

    const children = [row([txA, lock, txB]), row([commit])];
    if (TX_BADGES[index]) children.push(note(TX_BADGES[index], index === 3 ? "bad" : ""));
    children.push(caption(step));
    return frame("transactions", children);
}

function renderFiles(lesson, step, index) {
    const labels = lesson.scene.labels;
    const uploadState = index === 1 ? "is-current" : index > 1 ? "is-past" : "";
    const readState = index === 3 ? "is-current" : index > 3 ? "is-past" : "";

    const upload = el("div", "dg-path");
    upload.append(
        el("span", "dg-path__label", "subida"),
        row([
            card({ role: "origen", title: labels[0], state: uploadState }),
            card({ role: "permiso", title: labels[1], state: uploadState }),
            card({ role: "bucket", title: labels[2], state: uploadState }),
        ])
    );

    const read = el("div", "dg-path");
    read.append(
        el("span", "dg-path__label", "lectura"),
        row([
            card({ role: "bucket", title: labels[2], state: readState }),
            card({ role: "borde", title: labels[3], state: readState }),
            card({ role: "cliente", title: labels[0], state: readState }),
        ])
    );

    const children = [upload, read];
    if (FILE_BADGES[index]) children.push(note(FILE_BADGES[index], index === 3 ? "warn" : ""));
    children.push(caption(step));
    return frame("files", children);
}

function renderDiscovery(lesson, step, index) {
    const labels = lesson.scene.labels;
    const client = card({
        role: "cliente",
        title: labels[0],
        state: index === 0 ? "is-current" : "is-past",
    });
    const gateway = card({
        role: "entrada",
        title: labels[1],
        state: index === 2 ? "is-current" : index > 2 ? "is-past" : "",
    });
    const service = card({
        role: "servicio",
        title: labels[3],
        state: index >= 3 ? "is-current" : "",
    });
    const registry = extra({
        role: "registro",
        title: labels[2],
        meta: index >= 1 ? "salud y latidos" : "sin registros",
        tone: index >= 1 ? "" : "muted",
    });

    const children = [row([client, gateway, service]), registry];
    if (DISCOVERY_BADGES[index]) children.push(note(DISCOVERY_BADGES[index]));
    children.push(caption(step));
    return frame("discovery", children);
}

const RENDERERS = {
    flow: renderFlow,
    pipeline: renderPipeline,
    queue: renderQueue,
    pubsub: renderPubsub,
    cluster: renderCluster,
    security: renderSecurity,
    feed: renderFeed,
    chat: renderChat,
    latency: renderLatency,
    compare: renderCompare,
    partition: renderPartition,
    transactions: renderTransactions,
    files: renderFiles,
    discovery: renderDiscovery,
};

export function renderScene(stage, lesson, step, index) {
    stage.replaceChildren();
    stage.dataset.step = String(index);
    const kind = SCENE_KINDS[lesson.id] ?? "flow";
    stage.className = `scene__stage scene-stage scene-stage--${kind}`;
    const renderer = RENDERERS[kind] ?? renderFlow;
    stage.append(renderer(lesson, step, index));
}
