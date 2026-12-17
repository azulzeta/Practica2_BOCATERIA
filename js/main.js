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
const titulo1960 = document.getElementById("titulo-1960");
const textoHistoria = document.getElementById("texto-historia");
const textoHistoriaOriginal = textoHistoria ? textoHistoria.textContent.trim().replace(/\s+/g, " ") : "";
const fotosOriginales = marquesinaPista ? Array.from(marquesinaPista.children) : [];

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

const tramosFijos = new Map();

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

const desplazamientoFondo = (scroll) => {
  let fijo = 0;

  tramosFijos.forEach(({ inicio, fin }) => {
    fijo += Math.min(Math.max(scroll - inicio, 0), fin - inicio);
  });

  return Math.max(0, scroll - fijo);
};

const moverFondo = (scroll) => {
  if (fondo) {
    fondo.style.backgroundPositionY = `${-desplazamientoFondo(scroll)}px`;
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

const fijarAlturaTexto = () => {
  if (!textoHistoria || !textoHistoriaOriginal) return;
  const previo = textoHistoria.textContent;
  textoHistoria.style.minHeight = "";
  textoHistoria.textContent = textoHistoriaOriginal;
  textoHistoria.style.minHeight = `${textoHistoria.offsetHeight}px`;
  textoHistoria.textContent = previo;
};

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
          tramosFijos.set("inicio", { inicio: self.start, fin: self.end });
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

  actualizarProgresoScroll();

  return () => {
    tramosFijos.delete("inicio");
    gsap.ticker.remove(actualizarLenis);
    lenis.destroy();
    window.lenis = null;
  };
});

movimiento.add("(prefers-reduced-motion: reduce)", () => {
  tramosFijos.clear();

  manchas.forEach((mancha) => {
    gsap.set(mancha, { rotation: Number(mancha.dataset.giro) });
  });

  if (titulo1960) gsap.set(titulo1960, { opacity: 1, y: 0, rotation: -2 });
  if (textoHistoria && textoHistoriaOriginal) textoHistoria.textContent = textoHistoriaOriginal;

  actualizarProgresoScroll();
});

const presentacion = gsap.matchMedia();

presentacion.add(
  {
    movil: "(max-width: 1023px)",
    ipad: "(min-width: 1024px) and (max-width: 1439px)",
    escritorio: "(min-width: 1440px)",
    conMovimiento: "(prefers-reduced-motion: no-preference)",
  },
  (contexto) => {
    if (!contexto.conditions.conMovimiento || !seccionPresentacion || !marquesinaPista) {
      return;
    }

    let intervaloMarquesina = null;
    let temporizadorTexto = null;
    let enTransicion = false;
    let marquesinaActiva = false;
    let marquesinaLista = false;
    let textoEnVista = false;
    let textoMostrado = false;
    const estadoEscritura = { indice: 0 };

    const fotos = Array.from(marquesinaPista.children);
    const visibles = fotos.slice(0, fotosVisiblesPorAncho());
    const fuera = fotos.slice(fotosVisiblesPorAncho());

    const limpiarTemporizadorTexto = () => {
      if (temporizadorTexto !== null) {
        window.clearTimeout(temporizadorTexto);
        temporizadorTexto = null;
      }
    };

    const restaurarOrdenFotos = () => {
      gsap.killTweensOf(marquesinaPista);
      fotosOriginales.forEach((foto) => marquesinaPista.appendChild(foto));
      gsap.set(marquesinaPista, { x: 0 });
      enTransicion = false;
    };

    const detenerBucleMarquesina = () => {
      marquesinaActiva = false;
      if (intervaloMarquesina !== null) {
        window.clearInterval(intervaloMarquesina);
        intervaloMarquesina = null;
      }
    };

    const avanzarFoto = () => {
      if (!marquesinaActiva || enTransicion || !marquesinaPista.firstElementChild) return;
      enTransicion = true;

      const primeraFoto = marquesinaPista.firstElementChild;
      const anchoPaso = primeraFoto.getBoundingClientRect().width;

      gsap.to(marquesinaPista, {
        x: -anchoPaso,
        duration: 0.34,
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
      intervaloMarquesina = window.setInterval(avanzarFoto, 2600);
    };

    const mostrarStickerYTexto = () => {
      if (titulo1960) {
        gsap.killTweensOf(titulo1960);
        gsap.fromTo(
          titulo1960,
          { y: 18, rotation: -4, opacity: 0 },
          { y: 0, rotation: -2, opacity: 1, duration: 0.28, ease: "power3.out" }
        );
      }

      if (textoHistoria && textoHistoriaOriginal) {
        gsap.killTweensOf(estadoEscritura);
        estadoEscritura.indice = 0;
        textoHistoria.textContent = "";

        gsap.to(estadoEscritura, {
          indice: textoHistoriaOriginal.length,
          duration: 3.6,
          ease: "none",
          onUpdate: () => {
            textoHistoria.textContent = textoHistoriaOriginal.slice(0, Math.round(estadoEscritura.indice));
          },
        });
      }
    };

    const ocultarStickerYTexto = () => {
      limpiarTemporizadorTexto();
      textoMostrado = false;

      if (titulo1960) {
        gsap.killTweensOf(titulo1960);
        gsap.to(titulo1960, { y: 18, rotation: -4, opacity: 0, duration: 0.3, ease: "power2.in" });
      }

      if (textoHistoria) {
        gsap.killTweensOf(estadoEscritura);
        estadoEscritura.indice = 0;
        textoHistoria.textContent = "";
      }
    };

    const intentarMostrarTexto = () => {
      if (textoMostrado || !marquesinaLista || !textoEnVista) return;
      textoMostrado = true;
      mostrarStickerYTexto();
    };

    const cambiarEstadoMarquesina = (lista) => {
      marquesinaLista = lista;

      if (lista) {
        iniciarBucleMarquesina();
        intentarMostrarTexto();
      } else {
        detenerBucleMarquesina();
        restaurarOrdenFotos();
        ocultarStickerYTexto();
      }
    };

    fijarAlturaTexto();
    window.addEventListener("resize", fijarAlturaTexto, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fijarAlturaTexto();
        ScrollTrigger.refresh();
      });
    }

    gsap.set(fotos, { y: 0, opacity: 1 });
    gsap.set(visibles, { y: 68, opacity: 0 });
    gsap.set(fuera, { y: 0, opacity: 1 });

    if (titulo1960) {
      gsap.set(titulo1960, { y: 18, rotation: -4, opacity: 0 });
    }
    if (textoHistoria) {
      textoHistoria.textContent = "";
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        textoEnVista = entradas[0].isIntersecting;
        if (textoEnVista) {
          intentarMostrarTexto();
        }
      },
      { threshold: 0.2 }
    );

    if (textoHistoria) {
      observador.observe(textoHistoria);
    }

    const revelado = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: {
        trigger: seccionPresentacion,
        start: "top top",
        end: "+=90%",
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          tramosFijos.set("presentacion", { inicio: self.start, fin: self.end });
          moverFondo(self.scroll());
        },
        onUpdate: (self) => {
          const lista = self.progress >= 0.99;
          if (lista !== marquesinaLista) {
            cambiarEstadoMarquesina(lista);
          }
        },
      },
    });

    revelado.to(visibles, { y: 0, opacity: 1, duration: 1, stagger: 0.5 });

    return () => {
      observador.disconnect();
      limpiarTemporizadorTexto();
      detenerBucleMarquesina();
      restaurarOrdenFotos();
      tramosFijos.delete("presentacion");
      window.removeEventListener("resize", fijarAlturaTexto);

      if (textoHistoria && textoHistoriaOriginal) {
        gsap.killTweensOf(estadoEscritura);
        textoHistoria.style.minHeight = "";
        textoHistoria.textContent = textoHistoriaOriginal;
      }
    };
  }
);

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