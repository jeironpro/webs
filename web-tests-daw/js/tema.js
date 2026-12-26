try {
    if (localStorage.getItem("testsDawTheme") === "light") {
        document.documentElement.dataset.theme = "light";
    }
} catch {}
