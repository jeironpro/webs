const header = document.querySelector("[data-head]");
const menuToggle = document.querySelector(".nav-toggle");
const siteMenu = document.querySelector(".site-menu");
const backTop = document.querySelector("[data-back-top]");
const form = document.getElementById("contact-form");

function setupYear() {
    document.querySelectorAll("[data-year]").forEach((node) => {
        node.textContent = String(new Date().getFullYear());
    });
}

function setupMenu() {
    if (!menuToggle || !siteMenu) return;
    menuToggle.addEventListener("click", () => {
        const open = siteMenu.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    siteMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            siteMenu.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Abrir menú");
        });
    });
}

function setupHeader() {
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 50);
    update();
    window.addEventListener("scroll", update, { passive: true });
}

function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (items.length === 0) return;
    if (!("IntersectionObserver" in window)) {
        items.forEach((item) => item.classList.add("is-visible"));
        return;
    }
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.12 }
    );
    items.forEach((item) => observer.observe(item));
}

function setupCounters() {
    const counters = document.querySelectorAll("[data-count]");
    if (counters.length === 0) return;
    const run = (node) => {
        const target = Number(node.dataset.count);
        const duration = 900;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            node.textContent = `${Math.round(target * progress)}+`;
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window)) {
        counters.forEach((node) => {
            node.textContent = `${node.dataset.count}+`;
        });
        return;
    }
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                run(entry.target);
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.4 }
    );
    counters.forEach((node) => observer.observe(node));
}

function setupBackTop() {
    if (!backTop) return;
    const update = () => backTop.classList.toggle("is-visible", window.scrollY > 400);
    update();
    window.addEventListener("scroll", update, { passive: true });
    backTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function setupForm() {
    if (!form) return;
    const button = form.querySelector("button[type='submit']");
    const icon = form.querySelector("[data-form-icon]");
    const label = form.querySelector("[data-form-text]");
    const error = form.querySelector("[data-form-error]");
    let timer = 0;
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!form.checkValidity()) {
            if (error) {
                error.textContent = "Revisa los campos obligatorios antes de enviar.";
                error.hidden = false;
            }
            form.reportValidity();
            return;
        }
        if (error) {
            error.hidden = true;
            error.textContent = "";
        }
        if (icon) icon.textContent = "check";
        if (label) label.textContent = "Mensaje enviado";
        if (button) button.disabled = true;
        form.reset();
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
            if (icon) icon.textContent = "send";
            if (label) label.textContent = "Enviar mensaje";
            if (button) button.disabled = false;
        }, 3000);
    });
}

setupYear();
setupMenu();
setupHeader();
setupReveal();
setupCounters();
setupBackTop();
setupForm();
