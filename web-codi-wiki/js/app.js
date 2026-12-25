import { wikiData } from "./data.js";

const languageList = document.querySelector("#language-list");
const paradigmList = document.querySelector("#paradigm-list");
const welcomeScreen = document.querySelector("#welcome-screen");
const detailView = document.querySelector("#detail-view");
const mainContent = document.querySelector("#main-content");
const sidebar = document.querySelector("#sidebar");
const menuToggle = document.querySelector("#menu-toggle");
const menuClose = document.querySelector("#menu-close");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");

if (!languageList || !paradigmList || !welcomeScreen || !detailView || !mainContent) {
    throw new Error("No se encontraron los elementos de la wiki");
}

const setMenuOpen = (open) => {
    if (!sidebar || !menuToggle || !sidebarBackdrop) return;
    sidebar.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    sidebarBackdrop.hidden = !open;
    document.body.classList.toggle("menu-open", open);
};

const createElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
};

const renderMenu = () => {
    const sections = [
        { items: wikiData.languages, type: "language", container: languageList },
        { items: wikiData.paradigms, type: "paradigm", container: paradigmList },
    ];

    sections.forEach(({ items, type, container }) => {
        items.forEach((item) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "nav-item";
            button.textContent = item.name;
            button.dataset.id = item.id;
            button.dataset.type = type;
            button.addEventListener("click", () => showContent(item));
            container.append(button);
        });
    });
};

const KEYWORDS = {
    python: "def class return if elif else for while in import from as pass with try except raise lambda yield None True False and or not",
    js: "const let var function return if else for while class new import export from default async await try catch throw typeof instanceof this null undefined true false",
    typescript:
        "const let var function return if else for while class new import export from default async await try catch throw interface type enum extends implements this null undefined true false",
    java: "public private protected class interface extends implements return if else for while new void static final int long double boolean String try catch throw this null true false",
    c: "int long char float double void return if else for while do switch case break struct typedef const static sizeof include define",
    cpp: "int long char float double void return if else for while class public private protected struct namespace using template typename const static new delete this nullptr true false",
    csharp: "public private protected class interface return if else for while new void static readonly string int bool var using namespace this null true false",
    go: "package import func return if else for range var const type struct interface go defer chan map string int bool nil true false",
    rust: "fn let mut pub use struct enum impl trait return if else for while loop match self const static String Vec Option Result true false",
    swift: "func let var class struct enum protocol return if else for while guard switch import public private self nil true false",
    php: "function class public private protected return if else foreach for while as use namespace new echo array null true false isset",
    ruby: "def end class module return if elsif else unless while do each puts require attr_reader self nil true false",
    kotlin: "fun val var class object interface return if else when for while import package public private this null true false",
    sql: "SELECT FROM WHERE JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER HAVING LIMIT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER DROP CONSTRAINT PRIMARY KEY FOREIGN REFERENCES AS AND OR NOT NULL DISTINCT COUNT SUM AVG MIN MAX",
    r: "function return if else for while repeat next break library require NULL TRUE FALSE NA",
    perl: "sub my our use return if elsif else unless while foreach print say true false",
    scala: "def val var class object trait return if else for while match case import package new self null true false",
    lua: "function local end return if then elseif else for while do repeat until nil true false",
    dart: "void var final const class extends implements return if else for while import new this null true false",
    haskell:
        "module import where let in data type newtype class instance do case of if then else deriving",
    elixir: "defmodule defp def end do fn case cond if else unless import alias use true false nil",
    assembly: "MOV ADD SUB MUL DIV INC DEC CMP JMP JE JNE LOOP PUSH POP CALL RET INT DB DW",
    cobol: "IDENTIFICATION DIVISION PROGRAM-ID DATA WORKING-STORAGE PROCEDURE PERFORM MOVE DISPLAY STOP RUN IF ELSE END-IF",
    fortran:
        "PROGRAM SUBROUTINE FUNCTION IMPLICIT NONE INTEGER REAL CHARACTER DO END IF THEN ELSE PRINT WRITE",
};

const getLanguageTokens = (id) => {
    const words = (KEYWORDS[id] || KEYWORDS.js).trim().split(/\s+/).filter(Boolean);
    const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const hash = ["python", "ruby", "perl", "r", "elixir"].includes(id);
    const dash = ["sql", "haskell", "lua"].includes(id);
    const semi = id === "assembly" || id === "cobol";
    const bang = id === "fortran";
    const comment = hash
        ? "#[^\\n]*"
        : dash
          ? "--[^\\n]*"
          : semi
            ? ";[^\\n]*"
            : bang
              ? "![^\\n]*"
              : "\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*";
    const stringPattern =
        "\"(?:\\\\[\\s\\S]|[^\"\\\\])*\"|'(?:\\\\[\\s\\S]|[^'\\\\])*'|`(?:\\\\[\\s\\S]|[^`\\\\])*`";
    const pattern = new RegExp(
        "(" +
            comment +
            ")|(" +
            stringPattern +
            ")|\\b(" +
            escaped.join("|") +
            ")\\b|\\b(\\d+(?:\\.\\d+)?)\\b",
        "g"
    );
    return pattern;
};

const tokenNode = (className, text) => {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    return span;
};

const highlightCode = (text, language) => {
    const pattern = getLanguageTokens(language);
    const fragment = document.createDocumentFragment();
    let last = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) fragment.append(text.slice(last, match.index));
        if (match[1]) fragment.append(tokenNode("tok-comment", match[1]));
        else if (match[2]) fragment.append(tokenNode("tok-string", match[2]));
        else if (match[3]) fragment.append(tokenNode("tok-keyword", match[3]));
        else if (match[4]) fragment.append(tokenNode("tok-number", match[4]));
        last = pattern.lastIndex;
    }
    if (last < text.length) fragment.append(text.slice(last));
    return fragment;
};

const showContent = (item) => {
    document.querySelectorAll(".nav-item").forEach((element) => {
        element.classList.remove("is-active");
    });
    document.querySelector(`.nav-item[data-id="${item.id}"]`)?.classList.add("is-active");

    welcomeScreen.classList.add("is-hidden");
    detailView.classList.remove("is-hidden");
    setMenuOpen(false);
    mainContent.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "auto" });
    detailView.replaceChildren();

    const header = createElement("header", "detail-header");
    header.append(
        createElement("span", "type-label", item.label),
        createElement("h2", "detail-title", item.name),
        createElement("p", "detail-description", item.description)
    );
    detailView.append(header);

    const historyBlock = createElement("section", "section-block");
    historyBlock.append(
        createElement("h3", null, "Historia y Origen"),
        createElement("p", null, item.history)
    );
    detailView.append(historyBlock);

    const usesList = createElement("ul", "uses-list");
    item.uses.forEach((use) => {
        usesList.append(createElement("li", null, use));
    });

    const usesBlock = createElement("section", "section-block");
    usesBlock.append(createElement("h3", null, "Usos Principales"), usesList);
    detailView.append(usesBlock);

    const prosList = createElement("ul", "check-list");
    item.pros.forEach((pro) => {
        prosList.append(createElement("li", null, pro));
    });

    const consList = createElement("ul", "cross-list");
    item.cons.forEach((con) => {
        consList.append(createElement("li", null, con));
    });

    const prosColumn = createElement("div", "column");
    prosColumn.append(createElement("h4", null, "Ventajas"), prosList);

    const consColumn = createElement("div", "column");
    consColumn.append(createElement("h4", null, "Desventajas"), consList);

    const prosCons = createElement("div", "pros-cons");
    prosCons.append(prosColumn, consColumn);

    const analysisBlock = createElement("section", "section-block");
    analysisBlock.append(createElement("h3", null, "Análisis"), prosCons);
    detailView.append(analysisBlock);

    const code = createElement("code");
    code.append(highlightCode(item.example, item.id));
    const pre = createElement("pre", "code-block");
    pre.dataset.language = item.id;
    pre.append(code);

    const codeBlock = createElement("section", "section-block");
    codeBlock.append(createElement("h3", null, "Código de Ejemplo"), pre);
    detailView.append(codeBlock);

    detailView.classList.remove("view-active");
    void detailView.offsetWidth;
    detailView.classList.add("view-active");
};

menuToggle?.addEventListener("click", () => setMenuOpen(true));
menuClose?.addEventListener("click", () => setMenuOpen(false));
sidebarBackdrop?.addEventListener("click", () => setMenuOpen(false));
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
});

renderMenu();
