/* Menú superior fijo compartido por las 3 páginas: resalta la página activa y maneja el menú móvil. */
document.addEventListener("DOMContentLoaded", () => {
  const actual = document.body.dataset.pagina;
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.dataset.pagina === actual) link.classList.add("activo");
  });

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const abierto = menu.classList.toggle("abierto");
      toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
    menu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => menu.classList.remove("abierto"));
    });
  }
});
