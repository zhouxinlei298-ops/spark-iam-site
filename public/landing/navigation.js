(() => {
  // 窄屏共用桌面导航链接。未加载脚本时链接直接显示。
  const toggle = document.querySelector(".sm-nav__toggle");
  const links = document.getElementById("nav-links");
  if (toggle && links) {
    const compact = matchMedia("(max-width: 860px)");
    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
    });
    document.addEventListener("click", (event) => {
      if (!toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("focusin", (event) => {
      if (!links.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });
    compact.addEventListener("change", closeMenu);
  }
})();
