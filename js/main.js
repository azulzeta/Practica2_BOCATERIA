document.addEventListener("DOMContentLoaded", () => {
  const botonMenu = document.getElementById("boton-menu");
  const iconoAbrir = document.getElementById("icono-menu-abrir");
  const iconoCerrar = document.getElementById("icono-menu-cerrar");
  const enlacesMenu = document.getElementById("enlaces-menu");
  const itemsMenu = document.querySelectorAll(".enlace-menu");
  const TABLET_BREAKPOINT = 1024; // Coincide con --breakpoint-md

  if (!botonMenu || !enlacesMenu) return;

  const isMenuOpen = () => botonMenu.getAttribute("aria-expanded") === "true";
  const isDesktopView = () => window.innerWidth >= TABLET_BREAKPOINT;

  const limpiarEstilosDesktop = () => {
    itemsMenu.forEach((enlace) => {
      enlace.style.transitionDelay = "0ms";
      enlace.classList.remove("-translate-y-4", "opacity-0");
      enlace.classList.add("translate-y-0", "opacity-100");
    });
  };

  const animarRectangulos = (open) => {
    if (isDesktopView()) {
      limpiarEstilosDesktop();
      return;
    }

    itemsMenu.forEach((enlace, index) => {
      const delayMs = open ? 140 + index * 75 : 0;
      enlace.style.transitionDelay = `${delayMs}ms`;

      if (open) {
        enlace.classList.remove("-translate-y-4", "opacity-0");
        enlace.classList.add("translate-y-0", "opacity-100");
      } else {
        enlace.classList.remove("translate-y-0", "opacity-100");
        enlace.classList.add("-translate-y-4", "opacity-0");
      }
    });
  };

  const setMenuState = (open) => {
    const desktop = isDesktopView();
    const effectiveOpen = desktop ? false : open;

    botonMenu.setAttribute("aria-expanded", String(effectiveOpen));
    botonMenu.setAttribute("aria-label", effectiveOpen ? "Cerrar menú" : "Abrir menú");
    enlacesMenu.setAttribute("aria-hidden", String(!effectiveOpen));

    if (iconoAbrir && iconoCerrar) {
      iconoAbrir.classList.toggle("hidden", effectiveOpen);
      iconoCerrar.classList.toggle("hidden", !effectiveOpen);
    }

    // Persiana blanca bajando desde arriba con calma en vistas por debajo de 1024px
    enlacesMenu.classList.toggle("-translate-y-full", !effectiveOpen);
    enlacesMenu.classList.toggle("opacity-0", !effectiveOpen);
    enlacesMenu.classList.toggle("pointer-events-none", !effectiveOpen);

    enlacesMenu.classList.toggle("translate-y-0", effectiveOpen);
    enlacesMenu.classList.toggle("opacity-100", effectiveOpen);
    enlacesMenu.classList.toggle("pointer-events-auto", effectiveOpen);

    animarRectangulos(effectiveOpen);

    document.documentElement.classList.toggle("overflow-hidden", effectiveOpen);
    document.body.classList.toggle("overflow-hidden", effectiveOpen);

    if (window.lenis && typeof window.lenis.stop === "function" && typeof window.lenis.start === "function") {
      if (effectiveOpen) {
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
    if (isDesktopView()) {
      limpiarEstilosDesktop();
      if (isMenuOpen()) {
        setMenuState(false);
      }
    } else if (!isMenuOpen()) {
      animarRectangulos(false);
    }
  });
});