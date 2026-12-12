(() => {
  let theme = "dark";
  try {
    if (localStorage.getItem("terminal-notes-theme") === "light") theme = "light";
  } catch {
    // The theme still works for the current page when storage is unavailable.
  }

  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content =
    theme === "light" ? "#f4f6f3" : "#0d1012";
})();
