const RATES_API_URL = "https://open.er-api.com/v6/latest/USD";
let ratesCache = null;

const CURRENCIES = {
    AED: { name: "Dírham emiratí", flag: "ae" },
    AFN: { name: "Afgani", flag: "af" },
    ALL: { name: "Lek albanés", flag: "al" },
    AMD: { name: "Dram armenio", flag: "am" },
    ANG: { name: "Florín antillano", flag: "cw" },
    AOA: { name: "Kwanza", flag: "ao" },
    ARS: { name: "Peso argentino", flag: "ar" },
    AUD: { name: "Dólar australiano", flag: "au" },
    AWG: { name: "Florín arubeño", flag: "aw" },
    AZN: { name: "Manat azerbaiyano", flag: "az" },
    BAM: { name: "Marco convertible", flag: "ba" },
    BBD: { name: "Dólar de Barbados", flag: "bb" },
    BDT: { name: "Taka", flag: "bd" },
    BGN: { name: "Lev búlgaro", flag: "bg" },
    BHD: { name: "Dinar bareiní", flag: "bh" },
    BIF: { name: "Franco burundés", flag: "bi" },
    BMD: { name: "Dólar bermudeño", flag: "bm" },
    BND: { name: "Dólar bruneyano", flag: "bn" },
    BOB: { name: "Boliviano", flag: "bo" },
    BRL: { name: "Real brasileño", flag: "br" },
    BSD: { name: "Dólar bahameño", flag: "bs" },
    BTN: { name: "Ngultrum", flag: "bt" },
    BWP: { name: "Pula", flag: "bw" },
    BYN: { name: "Rublo bielorruso", flag: "by" },
    BZD: { name: "Dólar beliceño", flag: "bz" },
    CAD: { name: "Dólar canadiense", flag: "ca" },
    CDF: { name: "Franco congoleño", flag: "cd" },
    CHF: { name: "Franco suizo", flag: "ch" },
    CLF: { name: "Unidad de fomento", flag: "cl" },
    CLP: { name: "Peso chileno", flag: "cl" },
    CNH: { name: "Yuan offshore", flag: "cn" },
    CNY: { name: "Yuan chino", flag: "cn" },
    COP: { name: "Peso colombiano", flag: "co" },
    CRC: { name: "Colón costarricense", flag: "cr" },
    CUP: { name: "Peso cubano", flag: "cu" },
    CVE: { name: "Escudo caboverdiano", flag: "cv" },
    CZK: { name: "Corona checa", flag: "cz" },
    DJF: { name: "Franco yibutiano", flag: "dj" },
    DKK: { name: "Corona danesa", flag: "dk" },
    DOP: { name: "Peso dominicano", flag: "do" },
    DZD: { name: "Dinar argelino", flag: "dz" },
    EGP: { name: "Libra egipcia", flag: "eg" },
    ERN: { name: "Nakfa", flag: "er" },
    ETB: { name: "Birr etíope", flag: "et" },
    EUR: { name: "Euro", flag: "eu" },
    FJD: { name: "Dólar fiyiano", flag: "fj" },
    FKP: { name: "Libra malvinense", flag: "fk" },
    FOK: { name: "Corona feroesa", flag: "fo" },
    GBP: { name: "Libra esterlina", flag: "gb" },
    GEL: { name: "Lari", flag: "ge" },
    GGP: { name: "Libra de Guernsey", flag: "gg" },
    GHS: { name: "Cedi", flag: "gh" },
    GIP: { name: "Libra de Gibraltar", flag: "gi" },
    GMD: { name: "Dalasi", flag: "gm" },
    GNF: { name: "Franco guineano", flag: "gn" },
    GTQ: { name: "Quetzal", flag: "gt" },
    GYD: { name: "Dólar guyanés", flag: "gy" },
    HKD: { name: "Dólar de Hong Kong", flag: "hk" },
    HNL: { name: "Lempira", flag: "hn" },
    HRK: { name: "Kuna croata", flag: "hr" },
    HTG: { name: "Gourde", flag: "ht" },
    HUF: { name: "Forinto húngaro", flag: "hu" },
    IDR: { name: "Rupia indonesia", flag: "id" },
    ILS: { name: "Nuevo shekel", flag: "il" },
    IMP: { name: "Libra manesa", flag: "im" },
    INR: { name: "Rupia india", flag: "in" },
    IQD: { name: "Dinar iraquí", flag: "iq" },
    IRR: { name: "Rial iraní", flag: "ir" },
    ISK: { name: "Corona islandesa", flag: "is" },
    JEP: { name: "Libra de Jersey", flag: "je" },
    JMD: { name: "Dólar jamaicano", flag: "jm" },
    JOD: { name: "Dinar jordano", flag: "jo" },
    JPY: { name: "Yen japonés", flag: "jp" },
    KES: { name: "Chelín keniano", flag: "ke" },
    KGS: { name: "Som kirguís", flag: "kg" },
    KHR: { name: "Riel", flag: "kh" },
    KID: { name: "Dólar de Kiribati", flag: "ki" },
    KMF: { name: "Franco comorense", flag: "km" },
    KRW: { name: "Won surcoreano", flag: "kr" },
    KWD: { name: "Dinar kuwaití", flag: "kw" },
    KYD: { name: "Dólar caimán", flag: "ky" },
    KZT: { name: "Tenge", flag: "kz" },
    LAK: { name: "Kip", flag: "la" },
    LBP: { name: "Libra libanesa", flag: "lb" },
    LKR: { name: "Rupia de Sri Lanka", flag: "lk" },
    LRD: { name: "Dólar liberiano", flag: "lr" },
    LSL: { name: "Loti", flag: "ls" },
    LYD: { name: "Dinar libio", flag: "ly" },
    MAD: { name: "Dirham marroquí", flag: "ma" },
    MDL: { name: "Leu moldavo", flag: "md" },
    MGA: { name: "Ariary", flag: "mg" },
    MKD: { name: "Denar", flag: "mk" },
    MMK: { name: "Kyat", flag: "mm" },
    MNT: { name: "Tugrik", flag: "mn" },
    MOP: { name: "Pataca", flag: "mo" },
    MRU: { name: "Ouguiya", flag: "mr" },
    MUR: { name: "Rupia mauriciana", flag: "mu" },
    MVR: { name: "Rufiyaa", flag: "mv" },
    MWK: { name: "Kwacha malauí", flag: "mw" },
    MXN: { name: "Peso mexicano", flag: "mx" },
    MYR: { name: "Ringgit", flag: "my" },
    MZN: { name: "Metical", flag: "mz" },
    NAD: { name: "Dólar namibio", flag: "na" },
    NGN: { name: "Naira", flag: "ng" },
    NIO: { name: "Córdoba", flag: "ni" },
    NOK: { name: "Corona noruega", flag: "no" },
    NPR: { name: "Rupia nepalí", flag: "np" },
    NZD: { name: "Dólar neozelandés", flag: "nz" },
    OMR: { name: "Rial omaní", flag: "om" },
    PAB: { name: "Balboa", flag: "pa" },
    PEN: { name: "Sol", flag: "pe" },
    PGK: { name: "Kina", flag: "pg" },
    PHP: { name: "Peso filipino", flag: "ph" },
    PKR: { name: "Rupia paquistaní", flag: "pk" },
    PLN: { name: "Zloty", flag: "pl" },
    PYG: { name: "Guaraní", flag: "py" },
    QAR: { name: "Riyal catarí", flag: "qa" },
    RON: { name: "Leu rumano", flag: "ro" },
    RSD: { name: "Dinar serbio", flag: "rs" },
    RUB: { name: "Rublo ruso", flag: "ru" },
    RWF: { name: "Franco ruandés", flag: "rw" },
    SAR: { name: "Riyal saudí", flag: "sa" },
    SBD: { name: "Dólar salomonense", flag: "sb" },
    SCR: { name: "Rupia seychellense", flag: "sc" },
    SDG: { name: "Libra sudanesa", flag: "sd" },
    SEK: { name: "Corona sueca", flag: "se" },
    SGD: { name: "Dólar de Singapur", flag: "sg" },
    SHP: { name: "Libra de Santa Elena", flag: "sh" },
    SLE: { name: "Leone", flag: "sl" },
    SLL: { name: "Leone antiguo", flag: "sl" },
    SOS: { name: "Chelín somalí", flag: "so" },
    SRD: { name: "Dólar surinamés", flag: "sr" },
    SSP: { name: "Libra sursudanesa", flag: "ss" },
    STN: { name: "Dobra", flag: "st" },
    SYP: { name: "Libra siria", flag: "sy" },
    SZL: { name: "Lilangeni", flag: "sz" },
    THB: { name: "Baht", flag: "th" },
    TJS: { name: "Somoni", flag: "tj" },
    TMT: { name: "Manat turcomano", flag: "tm" },
    TND: { name: "Dinar tunecino", flag: "tn" },
    TOP: { name: "Pa'anga", flag: "to" },
    TRY: { name: "Lira turca", flag: "tr" },
    TTD: { name: "Dólar de Trinidad", flag: "tt" },
    TVD: { name: "Dólar tuvaluano", flag: "tv" },
    TWD: { name: "Nuevo dólar taiwanés", flag: "tw" },
    TZS: { name: "Chelín tanzano", flag: "tz" },
    UAH: { name: "Grivna", flag: "ua" },
    UGX: { name: "Chelín ugandés", flag: "ug" },
    USD: { name: "Dólar estadounidense", flag: "us" },
    UYU: { name: "Peso uruguayo", flag: "uy" },
    UZS: { name: "Som uzbeko", flag: "uz" },
    VES: { name: "Bolívar", flag: "ve" },
    VND: { name: "Dong", flag: "vn" },
    VUV: { name: "Vatu", flag: "vu" },
    WST: { name: "Tala", flag: "ws" },
    XAF: { name: "Franco CFA central", flag: "cm" },
    XCD: { name: "Dólar del Caribe Este", flag: "ag" },
    XCG: { name: "Dólar caribeño", flag: "cw" },
    XDR: { name: "Derechos especiales", flag: "un" },
    XOF: { name: "Franco CFA occidental", flag: "sn" },
    XPF: { name: "Franco CFP", flag: "pf" },
    YER: { name: "Rial yemení", flag: "ye" },
    ZAR: { name: "Rand", flag: "za" },
    ZMW: { name: "Kwacha zambiano", flag: "zm" },
    ZWG: { name: "Oro zimbabuense", flag: "zw" },
    ZWL: { name: "Dólar zimbabuense", flag: "zw" },
};

const flagUrl = (code) => {
    const meta = CURRENCIES[code];
    if (!meta) return "";
    return `assets/flags/${meta.flag}.png`;
};

const nameOf = (code) => CURRENCIES[code]?.name ?? code;

const fromSelect = document.querySelector("#from-select");
const toSelect = document.querySelector("#to-select");
const amountInput = document.querySelector("#amount-input");
const resultBox = document.querySelector("#result-box");
const swapControl = document.querySelector("#swap-control");
const convertButton = document.querySelector(".convert-button");
const convertForm = document.querySelector("#convert-form");

const fetchRates = async () => {
    if (ratesCache !== null) {
        return ratesCache;
    }

    const response = await fetch(RATES_API_URL);
    if (!response.ok) {
        throw new Error(`No se pudieron obtener las tasas (${response.status})`);
    }

    const payload = await response.json();
    if (payload.result !== "success" || !payload.rates) {
        throw new Error("La respuesta de tasas no es válida");
    }

    ratesCache = payload.rates;
    return ratesCache;
};

const fillSelectors = (rates) => {
    const currencies = Object.keys(rates).sort();

    [fromSelect, toSelect].forEach((select) => {
        select.replaceChildren();
        currencies.forEach((currency) => {
            const option = document.createElement("option");
            option.value = currency;
            option.textContent = currency;
            select.append(option);
        });
    });

    fromSelect.value = "USD";
    toSelect.value = "EUR";
    Object.keys(pickers).forEach((which) => buildMenu(which));
};

const showResult = (text) => {
    resultBox.textContent = text;
};

const pickers = {
    from: {
        select: fromSelect,
        trigger: document.querySelector("#from-trigger"),
        menu: document.querySelector("#from-menu"),
        list: null,
        filter: "",
    },
    to: {
        select: toSelect,
        trigger: document.querySelector("#to-trigger"),
        menu: document.querySelector("#to-menu"),
        list: null,
        filter: "",
    },
};

const flagImg = (code) => {
    const meta = CURRENCIES[code];
    if (!meta) return null;
    const img = document.createElement("img");
    img.className = "cur__menuflag";
    img.src = flagUrl(code);
    img.alt = "";
    img.width = 32;
    img.height = 24;
    img.loading = "lazy";
    img.addEventListener(
        "error",
        () => {
            const holder = img.parentElement;
            if (holder && holder.classList.contains("cur__flag")) holder.classList.add("is-empty");
            img.remove();
        },
        { once: true }
    );
    return img;
};

const syncTrigger = (which) => {
    const picker = pickers[which];
    if (!picker.trigger) return;
    const code = picker.select.value;
    const flag = picker.trigger.querySelector(".cur__flag");
    const codeNode = picker.trigger.querySelector("[data-code]");
    const nameNode = picker.trigger.querySelector("[data-name]");
    if (flag) {
        const src = flagUrl(code);
        const current = flag.querySelector("img");
        if (src && flag.dataset.flag !== src) {
            flag.dataset.flag = src;
            flag.classList.remove("is-empty");
            if (current) current.src = src;
            else {
                const img = flagImg(code);
                if (img) flag.append(img);
            }
        } else if (!src) {
            delete flag.dataset.flag;
            flag.replaceChildren();
            flag.classList.add("is-empty");
        }
    }
    if (codeNode) codeNode.textContent = code || "—";
    if (nameNode) nameNode.textContent = nameOf(code);
    const menu = picker.menu;
    if (menu) {
        [...menu.querySelectorAll(".cur__option")].forEach((option) => {
            const isSelected = option.dataset.code === code;
            option.classList.toggle("is-selected", isSelected);
            option.setAttribute("aria-selected", String(isSelected));
        });
    }
};

const closePicker = (which, focusTrigger = false) => {
    const picker = pickers[which];
    if (!picker.menu || picker.menu.hidden) return;
    picker.menu.hidden = true;
    picker.trigger?.setAttribute("aria-expanded", "false");
    picker.filter = "";
    if (focusTrigger) picker.trigger?.focus();
};

const closeAllPickers = () => {
    Object.keys(pickers).forEach((key) => closePicker(key));
};

const filterOptions = (which) => {
    const picker = pickers[which];
    if (!picker.menu) return;
    const needle = picker.filter.trim().toLowerCase();
    let visible = 0;
    [...picker.menu.querySelectorAll(".cur__option")].forEach((option) => {
        const match =
            needle === "" ||
            option.dataset.code.toLowerCase().includes(needle) ||
            option.dataset.name.toLowerCase().includes(needle);
        option.hidden = !match;
        if (match) visible += 1;
    });
    const empty = picker.menu.querySelector(".cur__empty");
    if (empty) empty.hidden = visible > 0;
};

const buildMenu = (which) => {
    const picker = pickers[which];
    if (!picker.menu) return;
    const codes = [...picker.select.options].map((option) => option.value);
    picker.menu.replaceChildren();

    const search = document.createElement("input");
    search.className = "cur__search";
    search.type = "search";
    search.placeholder = "Buscar moneda o país";
    search.setAttribute(
        "aria-label",
        `Buscar moneda para ${which === "from" ? "origen" : "destino"}`
    );
    search.autocomplete = "off";
    search.spellcheck = false;
    search.addEventListener("input", () => {
        picker.filter = search.value;
        filterOptions(which);
    });
    search.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closePicker(which, true);
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            picker.menu.querySelector(".cur__option:not([hidden])")?.focus();
        }
    });
    picker.menu.append(search);

    const list = document.createElement("div");
    list.className = "cur__list";
    list.setAttribute("role", "presentation");
    codes.forEach((code) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "cur__option";
        option.dataset.code = code;
        option.dataset.name = nameOf(code);
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        const img = flagImg(code);
        if (img) option.append(img);
        const text = document.createElement("span");
        text.className = "cur__optiontext";
        const strong = document.createElement("strong");
        strong.textContent = code;
        const small = document.createElement("span");
        small.textContent = nameOf(code);
        text.append(strong, small);
        option.append(text);
        option.addEventListener("click", () => {
            picker.select.value = code;
            picker.select.dispatchEvent(new Event("change", { bubbles: true }));
            syncTrigger(which);
            closePicker(which, true);
            showResult("");
        });
        option.addEventListener("keydown", (event) => {
            const items = [...picker.menu.querySelectorAll(".cur__option:not([hidden])")];
            const index = items.indexOf(option);
            if (event.key === "ArrowDown") {
                event.preventDefault();
                items[(index + 1) % items.length]?.focus();
            } else if (event.key === "ArrowUp") {
                event.preventDefault();
                items[(index - 1 + items.length) % items.length]?.focus();
            } else if (event.key === "Escape") {
                event.preventDefault();
                closePicker(which, true);
            }
        });
        list.append(option);
    });
    const empty = document.createElement("p");
    empty.className = "cur__empty";
    empty.textContent = "Sin coincidencias";
    empty.hidden = true;
    list.append(empty);
    picker.menu.append(list);
    picker.list = list;
    syncTrigger(which);
};

const openPicker = (which) => {
    const picker = pickers[which];
    if (!picker.menu) return;
    const other = which === "from" ? "to" : "from";
    closePicker(other);
    picker.menu.classList.toggle("cur__menu--end", which === "to");
    picker.menu.hidden = false;
    picker.trigger?.setAttribute("aria-expanded", "true");
    syncTrigger(which);
    const selected = picker.menu.querySelector(".cur__option.is-selected");
    selected?.scrollIntoView({ block: "center" });
    picker.menu.querySelector(".cur__search")?.focus();
};

Object.keys(pickers).forEach((which) => {
    const picker = pickers[which];
    picker.trigger?.addEventListener("click", () => {
        if (picker.menu?.hidden) openPicker(which);
        else closePicker(which);
    });
    picker.trigger?.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closePicker(which);
        }
        if (event.key === "ArrowDown" && picker.menu?.hidden) {
            event.preventDefault();
            openPicker(which);
        }
    });
    picker.select.addEventListener("change", () => {
        picker.menu?.querySelectorAll(".cur__option").forEach((option) => {
            const isSelected = option.dataset.code === picker.select.value;
            option.classList.toggle("is-selected", isSelected);
            option.setAttribute("aria-selected", String(isSelected));
        });
        syncTrigger(which);
    });
});

document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    Object.keys(pickers).forEach((which) => {
        const picker = pickers[which];
        if (!picker.menu || picker.menu.hidden) return;
        const root = picker.trigger?.closest(".cur");
        if (root && !root.contains(target)) closePicker(which);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAllPickers();
});

const fallbackRates = () => Object.fromEntries(Object.keys(CURRENCIES).map((code) => [code, 1]));

const loadCurrencies = async () => {
    showResult("Cargando monedas…");
    fillSelectors(fallbackRates());

    try {
        const rates = await fetchRates();
        fillSelectors(rates);
        showResult("");
    } catch {
        showResult("No se pudieron cargar las tasas. Revisa tu conexión.");
    }
};

const convertCurrency = async () => {
    const fromCurrency = fromSelect.value;
    const toCurrency = toSelect.value;
    const rawAmount = amountInput.value.trim();
    const amount = Number(rawAmount);

    if (rawAmount === "" || !Number.isFinite(amount) || amount < 0) {
        showResult("Escribe una cantidad válida.");
        return;
    }

    try {
        const rates = await fetchRates();
        const fromRate = rates[fromCurrency];
        const toRate = rates[toCurrency];

        if (!fromRate || !toRate) {
            throw new Error("Moneda no disponible");
        }

        const converted = (amount / fromRate) * toRate;
        showResult(`${amount} ${fromCurrency} = ${converted.toFixed(2)} ${toCurrency}`);
    } catch {
        showResult("No se pudo hacer la conversión. Inténtalo de nuevo.");
    }
};

const swapCurrencies = () => {
    const fromValue = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = fromValue;
    syncTrigger("from");
    syncTrigger("to");
    showResult("");
};

convertButton.addEventListener("click", convertCurrency);
convertForm.addEventListener("submit", (event) => {
    event.preventDefault();
    convertCurrency();
});
swapControl.addEventListener("click", swapCurrencies);
loadCurrencies();

const markSwapIcon = async () => {
    const icon = swapControl?.querySelector(".swap__icon");
    if (!icon) return;
    const swap = icon.closest(".swap");
    let hasFont = false;
    try {
        if (document.fonts && document.fonts.load) {
            await document.fonts.load('24px "Material Symbols Outlined"', "swap_vert");
            hasFont = document.fonts.check('24px "Material Symbols Outlined"', "swap_vert");
        }
    } catch {
        hasFont = false;
    }
    swap?.classList.toggle("swap--fallback", !hasFont);
    swap?.classList.toggle("swap--web", hasFont);
    icon.classList.add("is-ready");
};

void markSwapIcon();
window.addEventListener("load", () => void markSwapIcon(), { once: true });

const syncLoaded = () => {
    if (fromSelect.options.length > 0 || toSelect.options.length > 0) return;
    if (resultBox.textContent.startsWith("No se pudieron cargar")) {
        showResult("Las tasas no están disponibles ahora.");
    }
};

window.addEventListener("load", syncLoaded, { once: true });
