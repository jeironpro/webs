try {
    if (localStorage.getItem("testsDawTheme") !== "dark") {
        document.documentElement.dataset.theme = "light";
    }
} catch {
    document.documentElement.dataset.theme = "light";
}
