/* Guía GTA VI · skeletons de carga para los paneles que se pintan con datos */

(() => {
    const bar = (width, height = "0.7rem") => {
        const node = document.createElement("span");
        node.className = "skeleton__bar";
        node.style.width = width;
        node.style.height = height;
        return node;
    };

    const card = (tag = "div", className = "skeleton-card") => {
        const node = document.createElement(tag);
        node.className = className;
        node.append(bar("34%", "0.5rem"), bar("78%", "1.2rem"), bar("100%"), bar("86%"));
        return node;
    };

    const row = (tag = "li") => {
        const node = document.createElement(tag);
        node.className = "skeleton-row";
        node.append(bar("46%", "0.9rem"), bar("92%"), bar("68%"));
        return node;
    };

    const poster = () => {
        const node = document.createElement("div");
        node.className = "skeleton-poster";
        return node;
    };

    const build = (kind, count) => {
        if (kind === "cards" || kind === "trucos" || kind === "trophies") {
            return Array.from({ length: count }, () => card());
        }
        if (kind === "quests") {
            return Array.from({ length: count }, () => {
                const group = document.createElement("div");
                group.className = "skeleton-group";
                group.append(bar("30%", "0.55rem"), bar("58%", "1.5rem"));
                for (let index = 0; index < 3; index += 1) group.append(row("div"));
                return group;
            });
        }
        if (kind === "missions") {
            return Array.from({ length: count }, () => {
                const group = document.createElement("div");
                group.className = "skeleton-group";
                group.append(bar("24%", "0.55rem"), bar("52%", "2rem"), bar("38%"));
                for (let index = 0; index < 4; index += 1) group.append(row("div"));
                return group;
            });
        }
        if (kind === "posters") {
            return Array.from({ length: count }, poster);
        }
        if (kind === "tabs") {
            return Array.from({ length: count }, () => {
                const node = document.createElement("span");
                node.className = "skeleton-tab";
                return node;
            });
        }
        if (kind === "checklist" || kind === "patches") {
            return Array.from({ length: count }, () => row("li"));
        }
        if (kind === "newswire") {
            return Array.from({ length: count }, () => {
                const item = document.createElement("li");
                item.className = "skeleton-news";
                const media = document.createElement("span");
                media.className = "skeleton__media";
                const body = document.createElement("span");
                body.className = "skeleton-news__body";
                body.append(bar("42%", "0.5rem"), bar("100%", "0.95rem"), bar("72%"));
                item.append(media, body);
                return item;
            });
        }
        if (kind === "progress") {
            const grid = document.createElement("div");
            grid.className = "skeleton-grid";
            for (let index = 0; index < count; index += 1) {
                const node = document.createElement("div");
                node.className = "skeleton-pcard";
                grid.append(node);
            }
            return [grid];
        }
        if (kind === "map") {
            const grid = document.createElement("div");
            grid.className = "skeleton-map";
            for (let index = 0; index < 9; index += 1) {
                const node = document.createElement("span");
                node.className = "skeleton-map__cell";
                grid.append(node);
            }
            return [grid];
        }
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
        const items = build(kind, count);
        if (!items.length) return;

        const label = document.createElement("span");
        label.className = "skeleton__label sr-only";
        label.textContent = "Cargando contenido…";
        label.setAttribute("data-skeleton-item", "");
        container.append(label);

        items.forEach((item) => {
            item.setAttribute("data-skeleton-item", "");
            if (kind !== "map") item.setAttribute("aria-hidden", "true");
            container.append(item);
        });

        if (kind !== "map") {
            container.setAttribute("aria-busy", "true");
            watch(container);
        }
    });
})();
