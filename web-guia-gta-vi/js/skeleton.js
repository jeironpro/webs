/* Guía GTA VI · skeletons de carga para los paneles que se pintan con datos */

(() => {
    const box = (tag, className, children = []) => {
        const node = document.createElement(tag);
        node.className = className;
        node.append(...children);
        return node;
    };

    const bar = (width, height = "0.7rem") => {
        const node = box("span", "skeleton__bar");
        node.style.width = width;
        node.style.height = height;
        return node;
    };

    const card = () =>
        box("div", "skeleton-card", [
            bar("34%", "0.5rem"),
            bar("78%", "1.2rem"),
            bar("100%"),
            bar("86%"),
        ]);

    const row = (tag = "li") =>
        box(tag, "skeleton-row", [bar("46%", "0.9rem"), bar("92%"), bar("68%")]);

    const group = (titleBars, rows) =>
        box("div", "skeleton-group", [
            ...titleBars,
            ...Array.from({ length: rows }, () => row("div")),
        ]);

    const build = (kind, count) => {
        if (kind === "cards") return Array.from({ length: count }, () => card());
        if (kind === "quests")
            return Array.from({ length: count }, () =>
                group([bar("30%", "0.55rem"), bar("58%", "1.5rem")], 3)
            );
        if (kind === "missions")
            return Array.from({ length: count }, () =>
                group([bar("24%", "0.55rem"), bar("52%", "2rem"), bar("38%")], 4)
            );
        if (kind === "posters")
            return Array.from({ length: count }, () => box("div", "skeleton-poster"));
        if (kind === "tabs")
            return Array.from({ length: count }, () => box("span", "skeleton-tab"));
        if (kind === "rows") return Array.from({ length: count }, () => row("li"));
        if (kind === "newswire") {
            return Array.from({ length: count }, () =>
                box("li", "skeleton-news", [
                    box("span", "skeleton__media"),
                    box("span", "skeleton-news__body", [
                        bar("42%", "0.5rem"),
                        bar("100%", "0.95rem"),
                        bar("72%"),
                    ]),
                ])
            );
        }
        if (kind === "progress")
            return [
                box(
                    "div",
                    "skeleton-grid",
                    Array.from({ length: count }, () => box("div", "skeleton-pcard"))
                ),
            ];
        return [];
    };

    const watch = (container) => {
        if (!("MutationObserver" in window)) return;

        const observer = new MutationObserver(() => {
            const hasContent = [...container.children].some(
                (child) => !child.hasAttribute("data-skeleton-item")
            );
            if (!hasContent) return;

            container
                .querySelectorAll(":scope > [data-skeleton-item]")
                .forEach((node) => node.remove());
            container.removeAttribute("aria-busy");
            observer.disconnect();
        });

        observer.observe(container, { childList: true });
    };

    document.querySelectorAll("[data-skeleton]").forEach((container) => {
        const kind = container.dataset.skeleton;
        const count = Number(container.dataset.skeletonCount) || 6;

        if (kind === "map") {
            for (let index = 0; index < 9; index += 1) {
                container.append(box("span", "skeleton-map__cell"));
            }
            return;
        }

        const items = build(kind, count);
        if (!items.length) return;

        const label = box("span", "sr-only");
        label.textContent = "Cargando contenido…";
        label.setAttribute("data-skeleton-item", "");

        items.forEach((item) => {
            item.setAttribute("data-skeleton-item", "");
            item.setAttribute("aria-hidden", "true");
        });

        container.append(label, ...items);
        container.setAttribute("aria-busy", "true");
        watch(container);
    });
})();
