/* Guía GTA VI · Trofeos interactivos con animación GSAP */

import { loadJSON, whenVisible } from "./data.js";

const STORAGE_KEY = "gta6-leonida-trofeos-v1";
const CONSENT_KEY = "gta6-leonida-consent-v1";
const RING = 2 * Math.PI * 52;

const GRADES = {
    platinum: { label: "Platino", tone: "platinum" },
    gold: { label: "Oro", tone: "gold" },
    silver: { label: "Plata", tone: "silver" },
    bronze: { label: "Bronce", tone: "bronze" },
};

const section = document.getElementById("trofeos");
const gridEl = document.getElementById("trofeos-grid");
const filtersEl = document.getElementById("trofeos-filters");
const countEl = document.getElementById("trofeos-count");
const earnedEl = document.getElementById("trofeos-earned");
const totalEl = document.getElementById("trofeos-total");
const percentEl = document.getElementById("trofeos-percent");
const ringEl = document.getElementById("trofeos-ring");
const noteEl = document.getElementById("trofeos-note");

const makeEl = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
};

const SVG_NS = "http://www.w3.org/2000/svg";

const TROPHY_SHAPES = [
    { d: "M20 8h24v10a12 12 0 0 1-24 0V8Z", fill: "currentColor" },
    {
        d: "M20 12H10a10 10 0 0 0 10 12M44 12h10a10 10 0 0 1-10 12",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "3",
        "stroke-linecap": "round",
    },
    { d: "M30 30h4v8h-4z", fill: "currentColor" },
    { d: "M22 50h20l-4-10H26l-4 10Z", fill: "currentColor" },
    {
        d: "M18 54h28",
        stroke: "currentColor",
        "stroke-width": "3",
        "stroke-linecap": "round",
    },
];

const trophyIcon = (className = "trofeo__glyph") => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add(...className.split(" "));

    TROPHY_SHAPES.forEach((shape) => {
        const path = document.createElementNS(SVG_NS, "path");
        Object.entries(shape).forEach(([attribute, value]) => {
            path.setAttribute(attribute, value);
        });
        svg.append(path);
    });

    return svg;
};

const consentGranted = () => {
    try {
        return window.localStorage.getItem(CONSENT_KEY) === "granted";
    } catch {
        return false;
    }
};

const loadEarned = () => {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
        return new Set();
    }
};

const saveEarned = (earned) => {
    if (!consentGranted()) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...earned]));
    } catch {
        /* sin almacenamiento: la sección sigue funcionando en memoria */
    }
};

function init(data) {
    if (!section || !gridEl) return;

    const trofeos = (Array.isArray(data.trofeos) ? data.trofeos : []).filter(
        (trofeo) => trofeo && trofeo.name && GRADES[trofeo.type]
    );
    if (!trofeos.length) {
        gridEl.append(makeEl("p", "secrets__empty", "No se pudieron cargar los trofeos."));
        return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animated = Boolean(gsap) && !reduced;

    if (animated && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    const earned = loadEarned();
    const revealed = new Set();
    let filterId = "all";
    let burst = null;

    if (totalEl) totalEl.textContent = String(trofeos.length);
    if (ringEl) {
        ringEl.style.strokeDasharray = String(RING);
        ringEl.style.strokeDashoffset = String(RING);
    }

    const scoreEl = document.getElementById("trofeos-score");
    if (scoreEl) {
        scoreEl.textContent = String(
            trofeos.reduce((sum, trofeo) => sum + (Number(trofeo.score) || 0), 0)
        );
    }

    function createCard(trofeo) {
        const grade = GRADES[trofeo.type];
        const card = makeEl("article", `trofeo trofeo--${grade.tone}`);
        card.dataset.type = trofeo.type;
        if (trofeo.hidden) card.dataset.hidden = "true";

        const button = makeEl("button", "trofeo__earn");
        button.type = "button";
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `Marcar «${trofeo.name}» como conseguido`);

        const medal = makeEl("span", "trofeo__medal");
        medal.append(trophyIcon());

        const body = makeEl("span", "trofeo__body");
        const meta = makeEl("span", "trofeo__meta");
        meta.append(
            makeEl("span", "trofeo__grade", grade.label),
            makeEl("span", "trofeo__score", `${trofeo.score}G`)
        );

        const name = makeEl("span", "trofeo__name", trofeo.name);
        const desc = makeEl("span", "trofeo__desc", trofeo.desc);
        body.append(meta, name, desc);

        const check = makeEl("span", "trofeo__check");
        check.setAttribute("aria-hidden", "true");

        button.append(medal, body, check);

        const shine = makeEl("span", "trofeo__shine");
        shine.setAttribute("aria-hidden", "true");
        card.append(button, shine);

        if (trofeo.hidden) {
            const isOpen = revealed.has(trofeo.id);
            card.classList.toggle("is-revealed", isOpen);

            const reveal = makeEl(
                "button",
                "trofeo__reveal",
                isOpen ? "Ocultar" : "Mostrar oculto"
            );
            reveal.type = "button";
            reveal.setAttribute("aria-expanded", String(isOpen));
            reveal.addEventListener("click", () => {
                const open = !revealed.has(trofeo.id);
                if (open) revealed.add(trofeo.id);
                else revealed.delete(trofeo.id);
                card.classList.toggle("is-revealed", open);
                reveal.setAttribute("aria-expanded", String(open));
                reveal.textContent = open ? "Ocultar" : "Mostrar oculto";
                if (!animated) return;
                gsap.killTweensOf(name);
                if (open) {
                    gsap.fromTo(
                        name,
                        { filter: "blur(8px)", opacity: 0.2 },
                        {
                            filter: "blur(0px)",
                            opacity: 1,
                            duration: 0.5,
                            ease: "power2.out",
                            clearProps: "filter,opacity",
                        }
                    );
                } else {
                    gsap.set(name, { clearProps: "filter,opacity" });
                }
            });
            card.append(reveal);
        }

        const isEarned = earned.has(trofeo.id);
        card.classList.toggle("is-earned", isEarned);
        button.setAttribute("aria-pressed", String(isEarned));

        button.addEventListener("click", () => {
            const next = !earned.has(trofeo.id);
            if (next) earned.add(trofeo.id);
            else earned.delete(trofeo.id);
            card.classList.toggle("is-earned", next);
            button.setAttribute("aria-pressed", String(next));
            button.setAttribute(
                "aria-label",
                `${next ? "Quitar" : "Marcar"} «${trofeo.name}» ${next ? "de" : "como"} conseguido`
            );
            saveEarned(earned);
            updateStats();
            if (next) celebrate(card, trofeo);
        });

        return card;
    }

    function celebrate(card, trofeo) {
        if (!animated) return;

        gsap.timeline({ defaults: { ease: "power3.out" } })
            .to(card, { scale: 1.035, duration: 0.16 })
            .to(card, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" })
            .fromTo(
                card.querySelector(".trofeo__shine"),
                { xPercent: -140, opacity: 0 },
                { xPercent: 140, opacity: 1, duration: 0.7, ease: "power1.inOut" },
                0
            )
            .to(card.querySelector(".trofeo__shine"), { opacity: 0, duration: 0.2 }, 0.6);

        showBurst(trofeo);
    }

    function showBurst(trofeo) {
        const grade = GRADES[trofeo.type];

        if (burst) {
            burst.timeline.kill();
            burst.node.remove();
            burst = null;
        }

        const node = makeEl("div", "trophy-burst");
        node.dataset.grade = trofeo.type;
        node.setAttribute("role", "presentation");
        node.setAttribute("aria-hidden", "true");

        const backdrop = makeEl("span", "trophy-burst__backdrop");
        const stage = makeEl("div", "trophy-burst__stage");
        const rays = makeEl("span", "trophy-burst__rays");
        const bolts = makeEl("span", "trophy-burst__bolts");
        const halo = makeEl("span", "trophy-burst__halo");
        const flash = makeEl("span", "trophy-burst__flash");

        const medal = makeEl("span", "trophy-burst__medal");
        medal.append(trophyIcon("trophy-burst__glyph"));

        const copy = makeEl("div", "trophy-burst__copy");
        const label = makeEl("p", "trophy-burst__label", `Trofeo de ${grade.label.toLowerCase()}`);
        const name = makeEl("p", "trophy-burst__name", trofeo.name);
        const score = makeEl("p", "trophy-burst__score", `+${trofeo.score}G`);
        copy.append(label, name);
        if (Number(trofeo.score) > 0) copy.append(score);

        stage.append(rays, bolts, halo, flash, medal, copy);
        node.append(backdrop, stage);

        const particles = [];
        const count = 26;
        for (let i = 0; i < count; i += 1) {
            const particle = makeEl("span", "trophy-burst__particle");
            particle.style.top = "50%";
            particle.style.left = "50%";
            stage.append(particle);
            particles.push(particle);
        }

        document.body.append(node);
        document.body.classList.add("is-bursting");

        const timeline = gsap.timeline({
            onComplete: () => {
                node.remove();
                document.body.classList.remove("is-bursting");
                burst = null;
            },
        });

        timeline
            .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
            .fromTo(
                rays,
                { opacity: 0, rotate: -50, scale: 0.55 },
                { opacity: 1, rotate: 0, scale: 1, duration: 0.7, ease: "power3.out" },
                0
            )
            .to(rays, { rotate: 150, duration: 2.1, ease: "power1.out" }, 0)
            .fromTo(bolts, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5 }, 0)
            .to(bolts, { rotate: 60, duration: 2.1, ease: "power1.out" }, 0)
            .fromTo(
                flash,
                { opacity: 0.95, scale: 0.15 },
                { opacity: 0, scale: 2.4, duration: 0.8, ease: "power2.out" },
                0.02
            )
            .fromTo(
                halo,
                { opacity: 0.9, scale: 0.28 },
                { opacity: 0, scale: 2.6, duration: 1.2, ease: "power2.out" },
                0.06
            )
            .fromTo(
                medal,
                { opacity: 0, scale: 0.2, rotate: -32, y: 26 },
                {
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                    y: 0,
                    duration: 0.95,
                    ease: "elastic.out(1, 0.5)",
                },
                0.08
            )
            .to(medal, { y: -10, duration: 1.1, ease: "sine.inOut", repeat: 1, yoyo: true }, 1)
            .fromTo(
                copy,
                { opacity: 0, y: 22 },
                { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
                0.4
            )
            .to(node, { opacity: 0, duration: 0.45, ease: "power2.in" }, 2.35);

        particles.forEach((particle, index) => {
            const angle = (index / count) * Math.PI * 2 + Math.random() * 0.35;
            const distance = 90 + Math.random() * 160;
            const size = 3 + Math.random() * 5;

            gsap.set(particle, { width: size, height: size, xPercent: -50, yPercent: -50 });
            timeline.fromTo(
                particle,
                { x: 0, y: 0, opacity: 0, scale: 0.4 },
                {
                    x: Math.cos(angle) * distance,
                    y: Math.sin(angle) * distance * 0.75,
                    opacity: 1,
                    scale: 1,
                    duration: 0.45,
                    ease: "power2.out",
                },
                0.1 + (index % 4) * 0.03
            );
            timeline.to(
                particle,
                {
                    x: Math.cos(angle) * distance * 1.5,
                    y: Math.sin(angle) * distance * 1.15 + 40,
                    opacity: 0,
                    scale: 0.2,
                    duration: 1.1,
                    ease: "power2.in",
                },
                0.5 + (index % 4) * 0.03
            );
        });

        burst = { node, timeline };
    }

    function updateStats() {
        const total = trofeos.length;
        const count = trofeos.filter((trofeo) => earned.has(trofeo.id)).length;
        const percent = total ? Math.round((count / total) * 100) : 0;

        if (earnedEl) earnedEl.textContent = String(count);
        if (ringEl) {
            if (animated) {
                gsap.to(ringEl, {
                    strokeDashoffset: RING * (1 - count / total),
                    duration: 0.8,
                    ease: "power3.out",
                });
            } else {
                ringEl.style.strokeDashoffset = String(RING * (1 - count / total));
            }
        }
        if (percentEl) {
            if (animated) {
                const state = { value: Number(percentEl.textContent) || 0 };
                gsap.to(state, {
                    value: percent,
                    duration: 0.7,
                    ease: "power2.out",
                    onUpdate: () => {
                        percentEl.textContent = String(Math.round(state.value));
                    },
                });
            } else {
                percentEl.textContent = String(percent);
            }
        }
        if (noteEl) {
            noteEl.textContent =
                count === total
                    ? "Platino conseguido: Leónida Legend."
                    : count === 0
                      ? "Ninguno marcado todavía. Pulsa una tarjeta para apuntarlo."
                      : `${total - count} trofeos pendientes para el platino.`;
        }
    }

    function buildFilters() {
        const counts = trofeos.reduce(
            (acc, trofeo) => {
                acc[trofeo.type] = (acc[trofeo.type] ?? 0) + 1;
                return acc;
            },
            { all: trofeos.length }
        );

        const list = [
            { id: "all", label: "Todos", total: counts.all },
            ...Object.entries(GRADES).map(([id, grade]) => ({
                id,
                label: grade.label,
                total: counts[id] ?? 0,
            })),
        ];

        filtersEl.replaceChildren(
            ...list.map(({ id, label, total }) => {
                const button = makeEl("button", "chip", label);
                button.type = "button";
                button.dataset.filter = id;
                button.setAttribute("aria-pressed", String(id === filterId));
                button.setAttribute("aria-label", `${label}: ${total} trofeos`);
                button.append(makeEl("span", "chip__count", String(total)));
                button.addEventListener("click", () => {
                    filterId = id;
                    buildFilters();
                    renderList();
                });
                return button;
            })
        );
    }

    function renderList() {
        const visible =
            filterId === "all" ? trofeos : trofeos.filter((trofeo) => trofeo.type === filterId);

        gridEl.replaceChildren(...visible.map(createCard));

        if (countEl) {
            countEl.textContent = `${visible.length} ${
                visible.length === 1 ? "trofeo" : "trofeos"
            } visibles`;
        }

        attachTilt();
        animateIn(visible.length);
    }

    function attachTilt() {
        if (!animated) return;
        const fine = window.matchMedia("(pointer: fine)").matches;
        if (!fine) return;

        gridEl.querySelectorAll(".trofeo").forEach((card) => {
            if (card.dataset.tilt === "ready") return;
            card.dataset.tilt = "ready";
            const rotateX = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power2.out" });
            const rotateY = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power2.out" });

            card.addEventListener("pointermove", (event) => {
                const box = card.getBoundingClientRect();
                const x = (event.clientX - box.left) / box.width - 0.5;
                const y = (event.clientY - box.top) / box.height - 0.5;
                rotateY(x * 10);
                rotateX(y * -10);
            });
            card.addEventListener("pointerleave", () => {
                rotateY(0);
                rotateX(0);
            });
        });
    }

    function animateIn(size) {
        if (!animated) return;
        const list = gridEl.querySelectorAll(".trofeo");
        gsap.fromTo(
            list,
            { y: 26, opacity: 0, rotateX: -14, transformPerspective: 900 },
            {
                y: 0,
                opacity: 1,
                rotateX: 0,
                duration: 0.6,
                stagger: Math.min(0.03, 1.2 / Math.max(size, 1)),
                ease: "power3.out",
                clearProps: "transform,opacity",
            }
        );
    }

    buildFilters();
    renderList();
    updateStats();

    window.addEventListener("gta:datos-borrados", () => {
        earned.clear();
        renderList();
        updateStats();
    });

    if (animated && ScrollTrigger) {
        ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
                const glow = section.querySelector(".trophies__glow");
                if (glow)
                    gsap.set(glow, { y: self.progress * 160, opacity: 0.35 + self.progress * 0.4 });
            },
        });
        window.addEventListener("hashchange", () => ScrollTrigger.refresh());
    }
}

whenVisible(section, async () => {
    const data = await loadJSON("trofeos.json", { trofeos: [] });
    init(data);
});
