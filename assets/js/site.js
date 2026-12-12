const giscusOrigin = "https://giscus.app";
const themeButton = document.querySelector("[data-theme-toggle]");
const comments = document.querySelector("[data-giscus]");

function updateThemeControls() {
  const theme = document.documentElement.dataset.theme;
  const label = theme === "dark" ? "切换到浅色主题" : "切换到深色主题";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
  document.querySelector('meta[name="theme-color"]').content =
    theme === "light" ? "#f4f6f3" : "#0d1012";

  const script = comments?.querySelector("script[data-theme]");
  if (script) script.dataset.theme = theme;
  const frame = comments?.querySelector(".giscus-frame");
  frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, giscusOrigin);
}

themeButton.hidden = false;
updateThemeControls();
themeButton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("terminal-notes-theme", theme);
  } catch {
    // Keep the current page usable in private or storage-restricted contexts.
  }
  updateThemeControls();
});

const searchKey = document.querySelector("[data-search-key]");
searchKey.textContent = /Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
searchKey.hidden = false;
document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.isComposing || event.altKey) return;
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
  if (event.target.closest("input, textarea, [contenteditable]")) return;

  event.preventDefault();
  const searchInput = document.querySelector("#search-query");
  if (searchInput) {
    searchInput.focus();
    searchInput.select();
  } else {
    window.location.assign(document.body.dataset.searchUrl);
  }
});

if (comments) {
  const status = comments.querySelector("[data-comments-status]");
  const script = document.createElement("script");
  script.src = giscusOrigin + "/client.js";
  script.crossOrigin = "anonymous";
  script.async = true;
  Object.assign(script.dataset, {
    ...comments.dataset,
    mapping: "pathname",
    strict: "1",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    lang: "zh-CN",
    theme: document.documentElement.dataset.theme
  });

  script.addEventListener("error", () => {
    status.textContent = "评论加载失败，可以在 GitHub Discussions 参与讨论。";
  });

  const widget = comments.querySelector(".giscus");
  const frameObserver = new MutationObserver(() => {
    const frame = widget.querySelector("iframe");
    if (!frame) return;
    frameObserver.disconnect();
    frame.addEventListener("load", () => {
      status.hidden = true;
      updateThemeControls();
    }, { once: true });
  });
  frameObserver.observe(widget, { childList: true, subtree: true });

  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      visibility.disconnect();
      script.dataset.theme = document.documentElement.dataset.theme;
      comments.append(script);
    }, { rootMargin: "260px" });
    visibility.observe(comments);
  } else {
    comments.append(script);
  }
}
