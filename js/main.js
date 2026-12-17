gsap.registerPlugin(ScrollTrigger);

const cabecera = document.getElementById("cabecera");
const fondo = document.getElementById("fondo-servilleta");
const barraProgresoRelleno = document.getElementById("barra-progreso-relleno");
const botonMenu = document.getElementById("boton-menu");
const iconoAbrir = document.getElementById("icono-menu-abrir");
const iconoCerrar = document.getElementById("icono-menu-cerrar");
const enlacesMenu = document.getElementById("enlaces-menu");
const itemsMenu = document.querySelectorAll(".enlace-menu");
const manchas = gsap.utils.toArray("[data-mancha]");
const seccionPresentacion = document.getElementById("presentacion");
const marquesinaPista = document.getElementById("marquesina-pista");

const setProgresoX = barraProgresoRelleno
  ? gsap.quickSetter(barraProgresoRelleno, "scaleX")
  : null;

manchas.forEach((mancha) => {
  const avisar = () => console.warn("No se encuentra la imagen de la mancha:", mancha.getAttribute("src"));

  if (mancha.complete && mancha.naturalWidth === 0) {
    avisar();
  }

  mancha.addEventListener("error", avisar);
});

const BREAKPOINT_MD = 1024;
const BREAKPOINT_LG = 1440;
const esEscritorio = () => window.innerWidth >= BREAKPOINT_MD;
const fotosVisiblesPorAncho = () => {
  if (window.innerWidth >= BREAKPOINT_LG) return 6;
  if (window.innerWidth >= BREAKPOINT_MD) return 4;
  return 3;
};

if (botonMenu && enlacesMenu) {
  const menuAbierto = () => botonMenu.getAttribute("aria-expanded") === "true";

  const mostrarItems = (visibles, conRetraso) => {
    itemsMenu.forEach((enlace, i) => {
      enlace.style.transitionDelay = conRetraso ? `${140 + i * 75}ms` : "0ms";
      enlace.classList.toggle("-translate-y-4", !visibles);
      enlace.classList.toggle("opacity-0", !visibles);
      enlace.classList.toggle("translate-y-0", visibles);
      enlace.classList.toggle("opacity-100", visibles);
    });
  };

  const establecerMenu = (abrir) => {
    const escritorio = esEscritorio();
    const abierto = escritorio ? false : abrir;

    botonMenu.setAttribute("aria-expanded", String(abierto));
    botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    enlacesMenu.inert = !escritorio && !abierto;

    iconoAbrir.classList.toggle("hidden", abierto);
    iconoCerrar.classList.toggle("hidden", !abierto);

    enlacesMenu.classList.toggle("-translate-y-full", !abierto);
    enlacesMenu.classList.toggle("opacity-0", !abierto);
    enlacesMenu.classList.toggle("pointer-events-none", !abierto);
    enlacesMenu.classList.toggle("translate-y-0", abierto);
    enlacesMenu.classList.toggle("opacity-100", abierto);
    enlacesMenu.classList.toggle("pointer-events-auto", abierto);

    mostrarItems(escritorio || abierto, !escritorio && abierto);

    document.documentElement.classList.toggle("overflow-hidden", abierto);
    document.body.classList.toggle("overflow-hidden", abierto);

    if (window.lenis) {
      if (abierto) {
        window.lenis.stop();
      } else {
        window.lenis.start();
      }
    }
  };

  establecerMenu(false);

  botonMenu.addEventListener("click", () => establecerMenu(!menuAbierto()));

  itemsMenu.forEach((enlace) => {
    enlace.addEventListener("click", () => {
      if (menuAbierto()) {
        establecerMenu(false);
      }
    });
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuAbierto()) {
      establecerMenu(false);
      botonMenu.focus();
    }
  });

  let anchoPrevio = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== anchoPrevio) {
      anchoPrevio = window.innerWidth;
      establecerMenu(menuAbierto());
    }
  });
}

if (cabecera) {
  const actualizarCabecera = () => {
    cabecera.dataset.scrolling = String(window.scrollY > 2);
  };

  window.addEventListener("scroll", actualizarCabecera, { passive: true });
  actualizarCabecera();
}

let finAnimacionInicio = 0;

const obtenerScrollActual = () => {
  if (window.lenis && typeof window.lenis.scroll === "number") {
    return window.lenis.scroll;
  }
  return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
};

const actualizarProgresoScroll = (scroll = obtenerScrollActual()) => {
  if (!setProgresoX) return;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progreso = Math.min(1, Math.max(0, scroll / maxScroll));
  setProgresoX(progreso);
};

const moverFondo = (scroll) => {
  if (fondo) {
    fondo.style.backgroundPositionY = `${-Math.max(0, scroll - finAnimacionInicio)}px`;
  }
  actualizarProgresoScroll(scroll);
};

ScrollTrigger.create({
  start: 0,
  end: "max",
  onUpdate: (self) => moverFondo(self.scroll()),
  onRefresh: (self) => moverFondo(self.scroll()),
});

window.addEventListener("scroll", () => actualizarProgresoScroll(), { passive: true });
window.addEventListener("resize", () => actualizarProgresoScroll(), { passive: true });

const movimiento = gsap.matchMedia();

movimiento.add("(prefers-reduced-motion: no-preference)", () => {
  const lenis = new Lenis({ lerp: 0.1 });
  window.lenis = lenis;

  lenis.on("scroll", ({ scroll }) => {
    ScrollTrigger.update();
    actualizarProgresoScroll(scroll);
  });

  const actualizarLenis = (tiempo) => lenis.raf(tiempo * 1000);
  gsap.ticker.add(actualizarLenis);
  gsap.ticker.lagSmoothing(0);

  if (manchas.length) {
    const lineaTiempo = gsap.timeline({
      scrollTrigger: {
        trigger: "#inicio",
        start: "top top",
        end: "+=250%",
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          finAnimacionInicio = self.end;
          moverFondo(self.scroll());
        },
      },
    });

    manchas.forEach((mancha, i) => {
      const giro = Number(mancha.dataset.giro);

      lineaTiempo.fromTo(
        mancha,
        { y: () => window.innerHeight * 1.3, rotation: giro - 60 },
        { y: 0, rotation: giro, duration: 1, ease: "power2.out" },
        i * 0.7
      );

      lineaTiempo.fromTo(
        mancha,
        { scale: 0.7 },
        { scale: 1, duration: 0.6, ease: "back.out(3)" },
        i * 0.7 + 0.45
      );
    });

    lineaTiempo.to({}, { duration: 0.6 });
  }

  let intervaloMarquesina = null;
  let enTransicion = false;
  let marquesinaActiva = false;

  if (seccionPresentacion && marquesinaPista) {
    const todasLasFotos = Array.from(marquesinaPista.children);

    const obtenerFotosVisibles = () => todasLasFotos.slice(0, fotosVisiblesPorAncho());

    gsap.set(todasLasFotos, { y: 0, opacity: 1 });
    gsap.set(obtenerFotosVisibles(), { y: 68, opacity: 0 });

    const avanzarFoto = () => {
      if (!marquesinaActiva || enTransicion || !marquesinaPista.firstElementChild) return;
      enTransicion = true;

      const primeraFoto = marquesinaPista.firstElementChild;
      const anchoPaso = primeraFoto.getBoundingClientRect().width;

      gsap.to(marquesinaPista, {
        x: -anchoPaso,
        duration: 0.28,
        ease: "power2.inOut",
        onComplete: () => {
          gsap.set(primeraFoto, { y: 0, opacity: 1 });
          marquesinaPista.appendChild(primeraFoto);
          gsap.set(marquesinaPista, { x: 0 });
          enTransicion = false;
        },
      });
    };

    const iniciarBucleMarquesina = () => {
      if (marquesinaActiva || intervaloMarquesina !== null) return;
      marquesinaActiva = true;
      intervaloMarquesina = window.setInterval(avanzarFoto, 2200);
    };

    const detenerBucleMarquesina = () => {
      marquesinaActiva = false;
      if (intervaloMarquesina !== null) {
        window.clearInterval(intervaloMarquesina);
        intervaloMarquesina = null;
      }
    };

    const animarEntrada = () => {
      const visibles = obtenerFotosVisibles();
      gsap.killTweensOf(visibles);
      gsap.set(visibles, { y: 68, opacity: 0 });
      gsap.to(visibles, {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.16,
        ease: "power3.out",
        onComplete: iniciarBucleMarquesina,
      });
    };

    const animarSalida = () => {
      detenerBucleMarquesina();
      const visibles = obtenerFotosVisibles();
      gsap.killTweensOf(visibles);
      gsap.to(visibles, {
        y: 68,
        opacity: 0,
        duration: 0.55,
        stagger: { each: 0.14, from: "start" },
        ease: "power2.in",
      });
    };

    ScrollTrigger.create({
      trigger: seccionPresentacion,
      start: "top top",
      onEnter: animarEntrada,
      onEnterBack: animarEntrada,
      onLeaveBack: animarSalida,
    });
  }

  actualizarProgresoScroll();

  return () => {
    marquesinaActiva = false;
    if (intervaloMarquesina !== null) {
      window.clearInterval(intervaloMarquesina);
    }
    finAnimacionInicio = 0;
    gsap.ticker.remove(actualizarLenis);
    lenis.destroy();
    window.lenis = null;
  };
});

movimiento.add("(prefers-reduced-motion: reduce)", () => {
  finAnimacionInicio = 0;

  manchas.forEach((mancha) => {
    gsap.set(mancha, { rotation: Number(mancha.dataset.giro) });
  });

  actualizarProgresoScroll();
});

document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
  enlace.addEventListener("click", (evento) => {
    if (!window.lenis) {
      return;
    }

    const identificador = enlace.getAttribute("href");
    const destino = identificador === "#inicio" ? 0 : document.querySelector(identificador);

    if (destino === null) {
      return;
    }

    evento.preventDefault();
    window.lenis.scrollTo(destino, { duration: 1.6 });
  });
});

window.addEventListener("load", () => {
  ScrollTrigger.refresh();
  actualizarProgresoScroll();
});