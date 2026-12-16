document.addEventListener("DOMContentLoaded", () => {
  const botonMenu = document.getElementById("boton-menu");
  const iconoAbrir = document.getElementById("icono-menu-abrir");
  const iconoCerrar = document.getElementById("icono-menu-cerrar");
  const enlacesMenu = document.getElementById("enlaces-menu");
  const itemsMenu = document.querySelectorAll(".enlace-menu");
  const DESKTOP_BREAKPOINT = 1440; // Coincide con --breakpoint-lg

  if (!botonMenu || !enlacesMenu) return;

  const isMenuOpen = () => botonMenu.getAttribute("aria-expanded") === "true";

  const setMenuState = (open) => {
    botonMenu.setAttribute("aria-expanded", String(open));
    botonMenu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    enlacesMenu.setAttribute("aria-hidden", String(!open));

    if (iconoAbrir && iconoCerrar) {
      iconoAbrir.classList.toggle("hidden", open);
      iconoCerrar.classList.toggle("hidden", !open);
    }

    // Entrada sutil y pausada desde abajo
    enlacesMenu.classList.toggle("translate-y-8", !open);
    enlacesMenu.classList.toggle("opacity-0", !open);
    enlacesMenu.classList.toggle("pointer-events-none", !open);

    enlacesMenu.classList.toggle("translate-y-0", open);
    enlacesMenu.classList.toggle("opacity-100", open);
    enlacesMenu.classList.toggle("pointer-events-auto", open);

    document.documentElement.classList.toggle("overflow-hidden", open);
    document.body.classList.toggle("overflow-hidden", open);

    if (window.lenis && typeof window.lenis.stop === "function" && typeof window.lenis.start === "function") {
      if (open) {
        window.lenis.stop();
      } else {
        window.lenis.start();
      }
    }
  };

  setMenuState(false);

  botonMenu.addEventListener("click", () => {
    setMenuState(!isMenuOpen());
  });

  itemsMenu.forEach((enlace) => {
    enlace.addEventListener("click", () => {
      if (isMenuOpen()) {
        setMenuState(false);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) {
      setMenuState(false);
      botonMenu.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= DESKTOP_BREAKPOINT && isMenuOpen()) {
      setMenuState(false);
    }
  });
});