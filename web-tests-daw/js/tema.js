try {
    if (localStorage.getItem("testsDawTheme") === "dark") {
        document.documentElement.dataset.theme = "dark";
    }
} catch {}
