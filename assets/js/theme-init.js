/* Runs before the stylesheets paint, so there is no light/dark flash.
   This is deliberately a classic script, not a module, and has no imports. */
(function () {
  try {
    var raw = localStorage.getItem("gvm.progress.v1");
    var theme = "system";
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.settings && parsed.settings.theme) {
        theme = parsed.settings.theme;
      }
    }
    var dark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light"
    );
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch (error) {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
