gsap.registerPlugin(ScrollTrigger);

const cabecera = document.getElementById("cabecera");
const fondo = document.getElementById("fondo-servilleta");
const fondoPista = document.getElementById("fondo-servilleta-pista");
const barraProgresoRelleno = document.getElementById("barra-progreso-relleno");
const botonMenu = document.getElementById("boton-menu");
const iconoAbrir = document.getElementById("icono-menu-abrir");
const iconoCerrar = document.getElementById("icono-menu-cerrar");
const enlacesMenu = document.getElementById("enlaces-menu");
const itemsMenu = document.querySelectorAll(".enlace-menu");
const manchas = gsap.utils.toArray("[data-mancha]");
const seccionPresentacion = document.getElementById("presentacion");
const bloquePresentacion = document.getElementById("bloque-presentacion");
const marquesinaPista = document.getElementById("marquesina-pista");
const titulo1960 = document.getElementById("titulo-1960");
const textoHistoria = document.getElementById("texto-historia");
const textoHistoriaOriginal = textoHistoria ? textoHistoria.textContent.trim().replace(/\s+/g, " ") : "";
const seccionCarta = document.getElementById("carta");
const escenarioCarta = document.getElementById("carta-escenario");
const tarjetasCarta = gsap.utils.toArray(".carta-tarjeta");
const seccionGaleria = document.getElementById("galeria");
const manchasGaleria = gsap.utils.toArray("[data-mancha-galeria]");
const seccionServilleta = document.getElementById("servilleta");
const seccionTablero = document.getElementById("tablero");
const botonesIngredientes = gsap.utils.toArray(".boton-ingredientes");
const modalIngredientes = document.getElementById("ingredientes-modal");
const modalIngredientesCerrar = document.getElementById("ingredientes-cerrar");
const modalIngredientesNombre = document.getElementById("ingredientes-nombre");
const modalIngredientesLista = document.getElementById("ingredientes-lista");

const setProgresoX = barraProgresoRelleno
  ? gsap.quickSetter(barraProgresoRelleno, "scaleX")
  : null;

[...manchas, ...manchasGaleria].forEach((mancha) => {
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

let secuenciaPresentacionBloqueando = false;
let modalCartaAbierto = false;
let navegacionDirectaActiva = false;
let temporizadorNavegacionDirecta = null;

const sincronizarEstadoScroll = () => {
  const menuEstaAbierto = botonMenu && botonMenu.getAttribute("aria-expanded") === "true";
  const debeBloquear = Boolean(menuEstaAbierto || secuenciaPresentacionBloqueando || modalCartaAbierto);

  document.documentElement.classList.toggle("overflow-hidden", debeBloquear);
  document.body.classList.toggle("overflow-hidden", debeBloquear);

  if (window.lenis) {
    if (debeBloquear) {
      window.lenis.stop();
    } else {
      window.lenis.start();
    }
  }
};

const scrollBloqueado = (evento) => {
  if (secuenciaPresentacionBloqueando) return true;
  if (!modalCartaAbierto) return false;
  return !(evento.target instanceof Element && evento.target.closest("#ingredientes-tarjeta"));
};

window.addEventListener(
  "wheel",
  (evento) => {
    if (scrollBloqueado(evento)) {
      evento.preventDefault();
    }
  },
  { passive: false }
);

window.addEventListener(
  "touchmove",
  (evento) => {
    if (scrollBloqueado(evento)) {
      evento.preventDefault();
    }
  },
  { passive: false }
);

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
    sincronizarEstadoScroll();
  };

  establecerMenu(false);

  botonMenu.addEventListener("click", () => establecerMenu(!menuAbierto()));

  itemsMenu.forEach((enlace) => {
    enlace.addEventListener("click", () => {
      const href = enlace.getAttribute("href") || "";
      if (menuAbierto()) {
        establecerMenu(false);
      }
      if (href === "index.html" || href === "./index.html" || href === "/") {
        window.scrollTo({ top: 0, behavior: "instant" });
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

const FACTOR_FONDO = 0.3;
const SUAVIZADO_FONDO = 0.1;
const ESCALA_TESELA = 1.3;

let altoTesela = 0;
let desplazamientoFondoObjetivo = 0;
let desplazamientoFondoActual = 0;
let anchoMedidoFondo = 0;

const imagenFondo = new Image();

const aplicarFondoY = (valor) => {
  if (!fondoPista || !altoTesela) return;
  fondoPista.style.transform = `translate3d(0, ${-(valor % altoTesela)}px, 0)`;
};

const medirFondo = () => {
  if (!fondo || !fondoPista || !imagenFondo.naturalWidth) return;

  const anchoTesela = Math.max(
    window.innerWidth,
    Math.min(1440, Math.max(1000, fondo.clientHeight * ESCALA_TESELA))
  );

  altoTesela = anchoTesela * (imagenFondo.naturalHeight / imagenFondo.naturalWidth);
  anchoMedidoFondo = window.innerWidth;

  fondoPista.style.backgroundSize = `${anchoTesela}px auto`;
  fondoPista.style.height = `${fondo.clientHeight + altoTesela}px`;

  desplazamientoFondoActual = desplazamientoFondoObjetivo;
  aplicarFondoY(desplazamientoFondoActual);
};

if (fondo && fondoPista) {
  imagenFondo.addEventListener("load", medirFondo, { once: true });
  imagenFondo.src = "media/img/servilleta-fondo.png";

  window.addEventListener("resize", () => {
    if (window.innerWidth !== anchoMedidoFondo) medirFondo();
  });

  window.addEventListener("orientationchange", () => {
    window.setTimeout(medirFondo, 250);
  });

  gsap.ticker.add(() => {
    if (!altoTesela) return;

    const diferencia = desplazamientoFondoObjetivo - desplazamientoFondoActual;
    if (Math.abs(diferencia) < 0.05) return;

    const paso = 1 - Math.pow(1 - SUAVIZADO_FONDO, gsap.ticker.deltaRatio());
    desplazamientoFondoActual += diferencia * paso;
    aplicarFondoY(desplazamientoFondoActual);
  });
}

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
  desplazamientoFondoObjetivo = Math.max(0, scroll - finAnimacionInicio) * FACTOR_FONDO;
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

const obtenerOffsetHeader = () => {
  const altoCabecera = cabecera ? cabecera.offsetHeight : 0;
  return Math.max(96, altoCabecera + 28);
};

const movimiento = gsap.matchMedia();

movimiento.add("(prefers-reduced-motion: no-preference)", () => {
  const lenis = new Lenis({ lerp: 0.1 });
  window.lenis = lenis;
  sincronizarEstadoScroll();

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
  let temporizadorLiberacionScroll = null;
  let enTransicion = false;
  let marquesinaActiva = false;
  let secuenciaCompletada = false;

  const limpiarTemporizadores = () => {
    if (temporizadorLiberacionScroll !== null) {
      window.clearTimeout(temporizadorLiberacionScroll);
      temporizadorLiberacionScroll = null;
    }
  };

  if (seccionPresentacion && marquesinaPista) {
    const DURACION_FOTO = 1.1;
    const SEPARACION_FOTOS = 0.24;
    const duracionRevelado = (cantidad) => DURACION_FOTO + SEPARACION_FOTOS * Math.max(0, cantidad - 1);

    const obtenerFotosActuales = () => Array.from(marquesinaPista.children);
    const obtenerFotosVisibles = () => obtenerFotosActuales().slice(0, fotosVisiblesPorAncho());

    gsap.set(obtenerFotosActuales(), { y: 0, opacity: 1 });
    gsap.set(obtenerFotosVisibles(), { y: 68, opacity: 0 });

    if (titulo1960) {
      gsap.set(titulo1960, { y: 24, rotation: -4, opacity: 0 });
    }
    if (textoHistoria) {
      gsap.set(textoHistoria, { y: 28, opacity: 0 });
    }

    const liberarScrollSecuencia = () => {
      secuenciaPresentacionBloqueando = false;
      sincronizarEstadoScroll();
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
          { y: 24, rotation: -4, opacity: 0 },
          {
            y: 0,
            rotation: -2,
            opacity: 1,
            duration: 0.75,
            delay: 0.2,
            ease: "power3.out",
          }
        );
      }

      if (textoHistoria) {
        gsap.killTweensOf(textoHistoria);
        gsap.fromTo(
          textoHistoria,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            delay: 0.3,
            ease: "power3.out",
          }
        );
      }
    };

    const posicionarBajoHeader = () => {
      const objetivo = bloquePresentacion || seccionPresentacion;
      if (!objetivo) return;
      const rect = objetivo.getBoundingClientRect();
      const offsetSeguridad = obtenerOffsetHeader();
      const deltaY = rect.top - offsetSeguridad;

      if (Math.abs(deltaY) > 2) {
        const scrollDestino = Math.max(0, obtenerScrollActual() + deltaY);
        window.scrollTo(0, scrollDestino);
        if (window.lenis) {
          window.lenis.scrollTo(scrollDestino, { immediate: true });
        }
      }
    };

    const animarEntrada = () => {
      if (secuenciaCompletada || navegacionDirectaActiva) return;

      secuenciaCompletada = true;
      limpiarTemporizadores();
      posicionarBajoHeader();

      secuenciaPresentacionBloqueando = true;
      sincronizarEstadoScroll();

      const todas = obtenerFotosActuales();
      const visibles = obtenerFotosVisibles();
      const fuera = todas.slice(fotosVisiblesPorAncho());
      const duracionTotal = duracionRevelado(visibles.length);

      gsap.killTweensOf(todas);
      gsap.set(fuera, { y: 0, opacity: 1 });
      gsap.set(visibles, { y: 68, opacity: 0 });

      gsap.to(visibles, {
        y: 0,
        opacity: 1,
        duration: DURACION_FOTO,
        stagger: SEPARACION_FOTOS,
        ease: "power3.out",
        onComplete: iniciarBucleMarquesina,
      });

      mostrarStickerYTexto();

      temporizadorLiberacionScroll = window.setTimeout(() => {
        liberarScrollSecuencia();
      }, duracionTotal * 1000 + 250);
    };

    ScrollTrigger.create({
      trigger: bloquePresentacion || seccionPresentacion,
      start: () => `top top+=${obtenerOffsetHeader()}`,
      once: true,
      onEnter: animarEntrada,
    });
  }

  if (seccionCarta && tarjetasCarta.length > 1) {
    gsap.set(tarjetasCarta.slice(1), { xPercent: 100 });

    const duracionTransicion = 0.80;
    const duracionPausa = 0.5;
    const pasosPorTarjeta = duracionTransicion + duracionPausa;
    const duracionTotalTimeline = duracionPausa + (tarjetasCarta.length - 1) * pasosPorTarjeta;

    const timelineCarta = gsap.timeline({
      scrollTrigger: {
        trigger: seccionCarta,
        start: "top top",
        end: () => `+=${Math.round(duracionTotalTimeline * 65)}%`,
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,

        onToggle: (self) => {
          document.documentElement.dataset.carta = String(self.isActive);
          if (cabecera) {
            cabecera.dataset.carta = String(self.isActive);
          }
        },

        onRefresh: (self) => {
          document.documentElement.dataset.carta = String(self.isActive);
          if (cabecera) {
            cabecera.dataset.carta = String(self.isActive);
          }
        },
      },
    });

    timelineCarta.to({}, { duration: duracionPausa });

    tarjetasCarta.slice(1).forEach((tarjeta) => {
      timelineCarta.to(tarjeta, {
        xPercent: 0,
        duration: duracionTransicion,
        ease: "none",
      });

      timelineCarta.to({}, { duration: duracionPausa });
    });
  }

  if (seccionGaleria && manchasGaleria.length) {
    const timelineGaleria = gsap.timeline({
      scrollTrigger: {
        trigger: "#galeria",
        start: "top 80%",
        end: "bottom 35%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    manchasGaleria.forEach((mancha, i) => {
      const giro = Number(mancha.dataset.giro) || 0;

      timelineGaleria.fromTo(
        mancha,
        { y: () => window.innerHeight * 0.45, scale: 0.75, rotation: giro - 45 },
        { y: 0, scale: 1, rotation: giro, duration: 1, ease: "power2.out" },
        i * 0.25
      );
    });
  }

  actualizarProgresoScroll();

  return () => {
    limpiarTemporizadores();
    if (temporizadorNavegacionDirecta !== null) {
      window.clearTimeout(temporizadorNavegacionDirecta);
      temporizadorNavegacionDirecta = null;
    }
    navegacionDirectaActiva = false;
    secuenciaPresentacionBloqueando = false;
    marquesinaActiva = false;
    if (intervaloMarquesina !== null) {
      window.clearInterval(intervaloMarquesina);
    }
    if (textoHistoria && textoHistoriaOriginal) {
      gsap.killTweensOf(textoHistoria);
      gsap.set(textoHistoria, { clearProps: "transform,opacity" });
      textoHistoria.textContent = textoHistoriaOriginal;
    }
    finAnimacionInicio = 0;
    gsap.ticker.remove(actualizarLenis);
    lenis.destroy();
    window.lenis = null;
  };
});

movimiento.add("(prefers-reduced-motion: reduce)", () => {
  secuenciaPresentacionBloqueando = false;
  sincronizarEstadoScroll();
  finAnimacionInicio = 0;

  manchas.forEach((mancha) => {
    gsap.set(mancha, { rotation: Number(mancha.dataset.giro) });
  });

  manchasGaleria.forEach((mancha) => {
    gsap.set(mancha, { rotation: Number(mancha.dataset.giro) || 0, scale: 1, y: 0 });
  });

  if (titulo1960) gsap.set(titulo1960, { opacity: 1, y: 0, rotation: -2 });
  if (textoHistoria && textoHistoriaOriginal) {
    gsap.set(textoHistoria, { opacity: 1, y: 0 });
    textoHistoria.textContent = textoHistoriaOriginal;
  }

  if (escenarioCarta && tarjetasCarta.length) {
    gsap.set(escenarioCarta, { height: "auto", flexDirection: "column", alignItems: "stretch" });
    gsap.set(tarjetasCarta, { position: "relative", inset: "auto", height: "100svh", xPercent: 0 });
  }

  actualizarProgresoScroll();
});

document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
  enlace.addEventListener("click", (evento) => {
    const identificador = enlace.getAttribute("href");
    const destino = identificador === "#inicio" ? 0 : document.querySelector(identificador);

    if (destino === null) {
      return;
    }

    navegacionDirectaActiva = identificador !== "#presentacion";
    secuenciaPresentacionBloqueando = false;
    sincronizarEstadoScroll();

    if (temporizadorNavegacionDirecta !== null) {
      window.clearTimeout(temporizadorNavegacionDirecta);
    }
    temporizadorNavegacionDirecta = window.setTimeout(() => {
      navegacionDirectaActiva = false;
      temporizadorNavegacionDirecta = null;
    }, 2200);

    if (!window.lenis) {
      return;
    }

    evento.preventDefault();
    window.lenis.scrollTo(destino, {
      duration: 1.6,
      onComplete: () => {
        if (temporizadorNavegacionDirecta !== null) {
          window.clearTimeout(temporizadorNavegacionDirecta);
          temporizadorNavegacionDirecta = null;
        }
        navegacionDirectaActiva = false;
      },
    });
  });
});

if (seccionTablero) {
  const piezas = gsap.utils.toArray(".servilleta-chincheta", seccionTablero);

  const posicionarPiezas = () => {
    const estilos = window.getComputedStyle(seccionTablero);
    const margenIzq = parseFloat(estilos.paddingLeft) || 0;
    const margenDer = parseFloat(estilos.paddingRight) || 0;
    const margenVert = margenIzq;

    const limiteIzq = margenIzq;
    const limiteDer = seccionTablero.clientWidth - margenDer;
    const limiteSup = margenVert;
    const limiteInf = seccionTablero.clientHeight - margenVert;

    piezas.forEach((pieza) => {
      const pctX = Math.min(100, Math.max(0, Number(pieza.dataset.x) || 0));
      const pctY = Math.min(100, Math.max(0, Number(pieza.dataset.y) || 0));
      const rotacion = Number(pieza.dataset.rot) || 0;
      pieza.style.zIndex = String(Number(pieza.dataset.z) || 10);

      const w = pieza.offsetWidth;
      const h = pieza.offsetHeight;

      const rad = (Math.abs(rotacion) * Math.PI) / 180;
      const wRot = w * Math.cos(rad) + h * Math.sin(rad);
      const hRot = w * Math.sin(rad) + h * Math.cos(rad);

      const xMin = limiteIzq + (wRot - w) / 2;
      const xMax = limiteDer - (wRot + w) / 2;
      const yMin = limiteSup + (hRot - h) / 2;
      const yMax = limiteInf - (hRot + h) / 2;

      const x = xMin + (pctX / 100) * Math.max(0, xMax - xMin);
      const y = yMin + (pctY / 100) * Math.max(0, yMax - yMin);

      gsap.set(pieza, { x, y, rotation: rotacion });
    });
  };

  posicionarPiezas();

  const movimientoTablero = gsap.matchMedia();

  movimientoTablero.add("(prefers-reduced-motion: no-preference)", () => {
    piezas.forEach((pieza, indice) => {
      gsap.fromTo(
        pieza,
        { opacity: 0, scale: 0.85, yPercent: 10 },
        {
          opacity: 1,
          scale: 1,
          yPercent: 0,
          duration: 0.9,
          delay: (indice % 3) * 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: pieza,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  });

  movimientoTablero.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(piezas, { opacity: 1, scale: 1, yPercent: 0 });
  });

  let temporizadorResizeTablero = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(temporizadorResizeTablero);
    temporizadorResizeTablero = window.setTimeout(() => {
      posicionarPiezas();
      ScrollTrigger.refresh();
    }, 150);
  });

  window.addEventListener("load", posicionarPiezas);
}

window.addEventListener("load", () => {
  ScrollTrigger.refresh();
  actualizarProgresoScroll();
});

if (modalIngredientes && modalIngredientesCerrar && modalIngredientesLista && botonesIngredientes.length) {
  let botonOrigenModal = null;
  let contenedorDesenfocado = null;

  const duracionEfecto = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.35);

  const regionesPagina = () =>
    [document.querySelector("main"), cabecera, document.querySelector("footer")].filter(Boolean);

  const abrirIngredientes = (boton) => {
    if (modalCartaAbierto) return;

    const ingredientes = (boton.dataset.ingredientes || "")
      .split("|")
      .map((texto) => texto.trim())
      .filter(Boolean);

    if (modalIngredientesNombre) {
      modalIngredientesNombre.textContent = boton.dataset.nombre ? ` de ${boton.dataset.nombre}` : "";
    }

    modalIngredientesLista.replaceChildren(
      ...ingredientes.map((texto) => {
        const elemento = document.createElement("li");
        elemento.textContent = texto;
        return elemento;
      })
    );

    botonOrigenModal = boton;
    contenedorDesenfocado = boton.parentElement;
    modalCartaAbierto = true;
    sincronizarEstadoScroll();

    if (contenedorDesenfocado) {
      gsap.killTweensOf(contenedorDesenfocado);
      gsap.to(contenedorDesenfocado, {
        filter: "blur(12px)",
        duration: duracionEfecto(),
        ease: "power2.out",
      });
    }

    regionesPagina().forEach((region) => {
      region.inert = true;
    });

    modalIngredientes.inert = false;
    modalIngredientes.dataset.abierto = "true";

    window.requestAnimationFrame(() => modalIngredientesCerrar.focus({ preventScroll: true }));
  };

  const cerrarIngredientes = () => {
    if (!modalCartaAbierto) return;
    modalCartaAbierto = false;

    modalIngredientes.dataset.abierto = "false";
    modalIngredientes.inert = true;

    regionesPagina().forEach((region) => {
      region.inert = false;
    });

    if (contenedorDesenfocado) {
      gsap.killTweensOf(contenedorDesenfocado);
      gsap.to(contenedorDesenfocado, {
        filter: "blur(0px)",
        duration: duracionEfecto(),
        ease: "power2.out",
        clearProps: "filter",
      });
      contenedorDesenfocado = null;
    }

    sincronizarEstadoScroll();

    if (botonOrigenModal) {
      botonOrigenModal.focus({ preventScroll: true });
      botonOrigenModal = null;
    }
  };

  botonesIngredientes.forEach((boton) => {
    boton.addEventListener("click", () => abrirIngredientes(boton));
  });

  modalIngredientesCerrar.addEventListener("click", cerrarIngredientes);

  modalIngredientes.addEventListener("click", (evento) => {
    if (evento.target === modalIngredientes) {
      cerrarIngredientes();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (!modalCartaAbierto) return;

    if (evento.key === "Escape") {
      cerrarIngredientes();
    }

    if (evento.key === "Tab") {
      evento.preventDefault();
      modalIngredientesCerrar.focus({ preventScroll: true });
    }
  });
}

const botonGanador = document.getElementById("boton-ganador");
const fotoGanadora = document.getElementById("foto-ganadora");
const selloGanador = document.getElementById("sello-ganador");
const itemsGaleria = Array.from(document.querySelectorAll(".galeria-item"));

if (botonGanador && fotoGanadora && selloGanador) {
  const TIEMPO_BLANCO_Y_NEGRO = 5000;
  const otrasFotos = itemsGaleria.filter((item) => item !== fotoGanadora);
  let temporizadorColor = null;
  let animacionGanadorActiva = false;

  botonGanador.addEventListener("click", () => {
    if (animacionGanadorActiva) return;
    animacionGanadorActiva = true;

    if (temporizadorColor !== null) {
      window.clearTimeout(temporizadorColor);
      temporizadorColor = null;
    }

    gsap.killTweensOf(itemsGaleria);
    gsap.killTweensOf(selloGanador);

    gsap.set(fotoGanadora, { filter: "grayscale(0%)" });

    gsap.to(otrasFotos, {
      filter: "grayscale(100%)",
      duration: 0.6,
      ease: "power2.out",
    });

    selloGanador.classList.remove("hidden");

    if (window.lenis) {
      window.lenis.scrollTo(fotoGanadora, {
        offset: -(window.innerHeight - fotoGanadora.offsetHeight) / 2,
        duration: 1.2,
      });
    } else {
      fotoGanadora.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    gsap.fromTo(
      selloGanador,
      {
        scale: 0,
        rotation: -30,
        opacity: 0,
      },
      {
        scale: 1,
        rotation: -8,
        opacity: 1,
        duration: 0.7,
        delay: 0.6,
        ease: "back.out(3)",
      }
    );

    temporizadorColor = window.setTimeout(() => {
      gsap.to(otrasFotos, {
        filter: "grayscale(0%)",
        duration: 1.2,
        ease: "power2.out",
        stagger: 0.04,
        clearProps: "filter",
        onComplete: () => {
          gsap.set(fotoGanadora, { clearProps: "filter" });
          selloGanador.classList.add("hidden");
          animacionGanadorActiva = false;
          temporizadorColor = null;
        },
      });
    }, TIEMPO_BLANCO_Y_NEGRO);
  });
}

const visorServilletero = document.getElementById("visor-servilletero");
const imagenServilleteroEstatico = document.getElementById("imagen-servilletero-estatico");

if (visorServilletero) {
  const mostrarModelo3D = () => {
    visorServilletero.classList.remove("opacity-0");
    visorServilletero.classList.add("opacity-100");

    if (imagenServilleteroEstatico) {
      imagenServilleteroEstatico.classList.add("opacity-0");
      window.setTimeout(() => {
        imagenServilleteroEstatico.remove();
      }, 320);
    }
  };

  const configurarEncuadreServilletero = () => {
    visorServilletero.setAttribute("auto-rotate", "");
    visorServilletero.setAttribute("auto-rotate-delay", "0");
    visorServilletero.setAttribute("rotation-per-second", "22deg");
    visorServilletero.setAttribute("disable-zoom", "");
    visorServilletero.setAttribute("disable-pan", "");
    visorServilletero.setAttribute("interaction-prompt", "none");
    visorServilletero.setAttribute("min-camera-orbit", "-Infinity 58deg 175%");
    visorServilletero.setAttribute("max-camera-orbit", "Infinity 92deg 175%");
    visorServilletero.cameraOrbit = "0deg 78deg 175%";
    visorServilletero.fieldOfView = "46deg";
    visorServilletero.jumpCameraToGoal();
    mostrarModelo3D();
  };

  visorServilletero.addEventListener("pointerdown", () => {
    visorServilletero.setAttribute("interaction-prompt", "none");
  });

  if (visorServilletero.loaded) {
    configurarEncuadreServilletero();
  } else {
    visorServilletero.addEventListener("load", configurarEncuadreServilletero, { once: true });
  }
}

const enlacesSeccionServilleta = [
  { boton: document.getElementById("boton-ver-manchas"), destino: document.getElementById("tablero") },
  { boton: document.getElementById("boton-crear-mancha"), destino: document.getElementById("dibujos") },
];

enlacesSeccionServilleta.forEach(({ boton, destino }) => {
  if (!boton || !destino) return;

  boton.addEventListener("click", () => {
    navegacionDirectaActiva = true;
    secuenciaPresentacionBloqueando = false;
    sincronizarEstadoScroll();

    if (window.lenis) {
      window.lenis.scrollTo(destino, {
        duration: 1.4,
        onComplete: () => {
          navegacionDirectaActiva = false;
        },
      });
    } else {
      destino.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        navegacionDirectaActiva = false;
      }, 1200);
    }
  });
});

const seccionInterludioManchas = document.getElementById("interludio-manchas");

if (seccionInterludioManchas) {
  const gruposInterludio = gsap.utils.toArray("[data-grupo-interludio]", seccionInterludioManchas);
  const movimientoInterludio = gsap.matchMedia();

  movimientoInterludio.add("(prefers-reduced-motion: no-preference)", () => {
    gruposInterludio.forEach((grupo) => {
      const manchasGrupo = gsap.utils.toArray("[data-mancha-interludio]", grupo);

      gsap.fromTo(
        manchasGrupo,
        {
          y: () => window.innerHeight * 0.9,
          rotation: (indice, elemento) => Number(elemento.dataset.giro || 0) - 50,
          scale: 0.8,
        },
        {
          y: 0,
          rotation: (indice, elemento) => Number(elemento.dataset.giro || 0),
          scale: 1,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: grupo,
            start: "top 100%",
            end: "top 35%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      );
    });
  });

  movimientoInterludio.add("(prefers-reduced-motion: reduce)", () => {
    gsap.utils.toArray("[data-mancha-interludio]", seccionInterludioManchas).forEach((mancha) => {
      gsap.set(mancha, { rotation: Number(mancha.dataset.giro || 0) });
    });
  });
}

const lienzoDibujo = document.getElementById("lienzo-dibujo");
const botonActivarDibujo = document.getElementById("activar-dibujo");
const botonBorrarDibujo = document.getElementById("borrar-dibujo");
const botonEnviarDibujo = document.getElementById("boton-enviar-dibujo");
const paletaColores = document.getElementById("paleta-colores");
const colorActual = document.getElementById("color-actual");
const controlTamanoLapiz = document.getElementById("tamano-lapiz");

const seccionDibujos = document.getElementById("dibujos");
const modalDibujoEnviado = document.getElementById("dibujo-enviado-modal");
const modalDibujoEnviadoCerrar = document.getElementById("dibujo-enviado-cerrar");

let limpiarLienzoExterno = null;

if (
  lienzoDibujo &&
  botonActivarDibujo &&
  botonBorrarDibujo &&
  paletaColores &&
  colorActual &&
  controlTamanoLapiz
) {
  const contexto = lienzoDibujo.getContext("2d");

  let dibujando = false;
  let dibujoActivo = false;
  let colorSeleccionado = "#312783";
  let grosorLapiz = Number(controlTamanoLapiz.value);
  let trazoActual = null;

  const trazos = [];

  const CLASES_LLAMADA = ["animate-llamada", "motion-reduce:animate-none"];

  const obtenerPunto = (evento) => {
    const rect = lienzoDibujo.getBoundingClientRect();

    return {
      x: (evento.clientX - rect.left) / rect.width,
      y: (evento.clientY - rect.top) / rect.height,
    };
  };

  const dibujarTrazo = (trazo) => {
    if (!contexto || !trazo.puntos.length) return;

    const rect = lienzoDibujo.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    contexto.beginPath();
    contexto.strokeStyle = trazo.color;
    contexto.lineWidth = trazo.grosor;
    contexto.lineCap = "round";
    contexto.lineJoin = "round";

    contexto.moveTo(
      trazo.puntos[0].x * rect.width,
      trazo.puntos[0].y * rect.height
    );

    trazo.puntos.forEach((punto) => {
      contexto.lineTo(
        punto.x * rect.width,
        punto.y * rect.height
      );
    });

    if (trazo.puntos.length === 1) {
      contexto.lineTo(
        trazo.puntos[0].x * rect.width + 0.1,
        trazo.puntos[0].y * rect.height + 0.1
      );
    }

    contexto.stroke();
  };

  const redibujarLienzo = () => {
    if (!contexto) return;

    const rect = lienzoDibujo.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    if (!rect.width || !rect.height) return;

    lienzoDibujo.width = Math.round(rect.width * dpr);
    lienzoDibujo.height = Math.round(rect.height * dpr);

    contexto.setTransform(dpr, 0, 0, dpr, 0, 0);
    contexto.clearRect(0, 0, rect.width, rect.height);

    trazos.forEach(dibujarTrazo);
  };

  const terminarTrazo = () => {
    dibujando = false;
    trazoActual = null;
  };

  const borrarTodosLosTrazos = () => {
    trazos.length = 0;

    const rect = lienzoDibujo.getBoundingClientRect();
    if (contexto && rect.width && rect.height) {
      contexto.clearRect(0, 0, rect.width, rect.height);
    }

    terminarTrazo();
  };

  limpiarLienzoExterno = borrarTodosLosTrazos;

  const detenerLlamada = () => {
    botonActivarDibujo.classList.remove(...CLASES_LLAMADA);
  };

  const sincronizarEstadoBoligrafo = () => {
    botonActivarDibujo.setAttribute("aria-pressed", String(dibujoActivo));
    botonActivarDibujo.textContent = dibujoActivo
      ? "DESACTIVAR BOLIGRAFO"
      : "ACTIVAR BOLIGRAFO";

    lienzoDibujo.style.pointerEvents = dibujoActivo ? "auto" : "none";
    lienzoDibujo.classList.toggle("cursor-boligrafo", dibujoActivo);

    if (!dibujoActivo) {
      terminarTrazo();
    }
  };

  sincronizarEstadoBoligrafo();

  botonActivarDibujo.addEventListener("animationend", detenerLlamada);

  botonActivarDibujo.addEventListener("click", () => {
    detenerLlamada();
    dibujoActivo = !dibujoActivo;
    sincronizarEstadoBoligrafo();
  });

  if (seccionDibujos) {
    ScrollTrigger.create({
      trigger: seccionDibujos,
      start: "top 65%",
      once: true,
      onEnter: () => {
        if (!dibujoActivo) {
          botonActivarDibujo.classList.add(...CLASES_LLAMADA);
        }
      },
    });
  }

  paletaColores.querySelectorAll("[data-color]").forEach((boton) => {
    boton.addEventListener("click", () => {
      colorSeleccionado = boton.dataset.color || "#312783";
      colorActual.style.backgroundColor = colorSeleccionado;

      paletaColores.querySelectorAll("[data-color]").forEach((otro) => {
        const activo = otro === boton;
        otro.setAttribute("aria-pressed", String(activo));
        otro.classList.remove("ring-2", "ring-azulon");
        otro.classList.add("ring-transparent");
      });
    });
  });

  controlTamanoLapiz.addEventListener("input", () => {
    grosorLapiz = Number(controlTamanoLapiz.value);
  });

  lienzoDibujo.addEventListener("pointerdown", (evento) => {
    if (!dibujoActivo) return;

    evento.preventDefault();

    dibujando = true;
    lienzoDibujo.setPointerCapture(evento.pointerId);

    trazoActual = {
      color: colorSeleccionado,
      grosor: grosorLapiz,
      puntos: [obtenerPunto(evento)],
    };

    trazos.push(trazoActual);
    dibujarTrazo(trazoActual);
  });

  lienzoDibujo.addEventListener("pointermove", (evento) => {
    if (!dibujando || !trazoActual) return;

    evento.preventDefault();

    trazoActual.puntos.push(obtenerPunto(evento));
    dibujarTrazo(trazoActual);
  });

  lienzoDibujo.addEventListener("pointerup", terminarTrazo);
  lienzoDibujo.addEventListener("pointercancel", terminarTrazo);
  lienzoDibujo.addEventListener("lostpointercapture", terminarTrazo);

  botonBorrarDibujo.addEventListener("click", borrarTodosLosTrazos);
  document.addEventListener("dibujo:limpiar", borrarTodosLosTrazos);

  const botonDeshacerDibujo = document.getElementById("deshacer-dibujo");

  if (botonDeshacerDibujo) {
    botonDeshacerDibujo.addEventListener("click", () => {
      if (!trazos.length) return;
      trazos.pop();
      terminarTrazo();
      redibujarLienzo();
    });
  }

  const contenedorLienzo = lienzoDibujo.parentElement;
  if (contenedorLienzo) {
    const observadorLienzo = new ResizeObserver(() => {
      redibujarLienzo();
    });
    observadorLienzo.observe(contenedorLienzo);

    const imagenServilleta = contenedorLienzo.querySelector("img");
    if (imagenServilleta) {
      if (imagenServilleta.complete) {
        redibujarLienzo();
      } else {
        imagenServilleta.addEventListener("load", redibujarLienzo, { once: true });
      }
    }
  }
}

if (botonEnviarDibujo && modalDibujoEnviado && modalDibujoEnviadoCerrar && seccionDibujos) {
  let modalDibujoAbierto = false;

  const duracionEfectoDibujo = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.35;

  const regionesPaginaDibujo = () =>
    [document.querySelector("main"), cabecera, document.querySelector("footer")].filter(Boolean);

  const abrirModalDibujo = () => {
    if (modalDibujoAbierto) return;
    modalDibujoAbierto = true;

    document.documentElement.classList.add("overflow-hidden");
    document.body.classList.add("overflow-hidden");
    if (window.lenis) window.lenis.stop();

    gsap.killTweensOf(seccionDibujos);
    gsap.to(seccionDibujos, {
      filter: "blur(8px)",
      duration: duracionEfectoDibujo(),
      ease: "power2.out",
    });

    regionesPaginaDibujo().forEach((region) => {
      region.inert = true;
    });

    modalDibujoEnviado.inert = false;
    modalDibujoEnviado.dataset.abierto = "true";

    window.requestAnimationFrame(() => modalDibujoEnviadoCerrar.focus({ preventScroll: true }));
  };

  const cerrarModalDibujo = () => {
    if (!modalDibujoAbierto) return;
    modalDibujoAbierto = false;

    modalDibujoEnviado.dataset.abierto = "false";
    modalDibujoEnviado.inert = true;

    regionesPaginaDibujo().forEach((region) => {
      region.inert = false;
    });

    gsap.killTweensOf(seccionDibujos);
    gsap.to(seccionDibujos, {
      filter: "blur(0px)",
      duration: duracionEfectoDibujo(),
      ease: "power2.out",
      clearProps: "filter",
    });

    document.documentElement.classList.remove("overflow-hidden");
    document.body.classList.remove("overflow-hidden");
    if (window.lenis) window.lenis.start();

    if (typeof limpiarLienzoExterno === "function") {
      limpiarLienzoExterno();
    } else {
      document.dispatchEvent(new CustomEvent("dibujo:limpiar"));
    }

    botonEnviarDibujo.focus({ preventScroll: true });
  };

  botonEnviarDibujo.addEventListener("click", abrirModalDibujo);
  modalDibujoEnviadoCerrar.addEventListener("click", cerrarModalDibujo);

  modalDibujoEnviado.addEventListener("click", (evento) => {
    if (evento.target === modalDibujoEnviado) {
      cerrarModalDibujo();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (!modalDibujoAbierto) return;

    if (evento.key === "Escape") {
      cerrarModalDibujo();
    }

    if (evento.key === "Tab") {
      evento.preventDefault();
      modalDibujoEnviadoCerrar.focus({ preventScroll: true });
    }
  });
}

const seccionInterludioFooter = document.getElementById("interludio-manchas-footer");

if (seccionInterludioFooter) {
  const gruposFooter = seccionInterludioFooter.querySelectorAll("[data-grupo-interludio-footer]");
  const reduceMotionFooter = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  gruposFooter.forEach((grupo, indiceGrupo) => {
    const manchasGrupo = grupo.querySelectorAll("[data-mancha-interludio-footer]");
    if (!manchasGrupo.length) return;

    manchasGrupo.forEach((mancha, indiceMancha) => {
      const giroFinal = Number(mancha.dataset.giro) || 0;
      const giroInicial = giroFinal + (indiceMancha % 2 === 0 ? -18 : 18);
      const inicioTrigger = mancha.dataset.inicio || "top 95%";
      const finTrigger = mancha.dataset.fin || "bottom 15%";
      const bajadaInicial = Number(mancha.dataset.bajada) || 55;
      const subidaFinal = Number(mancha.dataset.subida) || -45;

      if (reduceMotionFooter) {
        gsap.set(mancha, { opacity: 1, scale: 1, y: 0, rotation: giroFinal });
        return;
      }

      gsap.fromTo(
        mancha,
        {
          opacity: 0,
          scale: 0.72,
          y: bajadaInicial + indiceGrupo * 6,
          rotation: giroInicial,
        },
        {
          opacity: 0.92,
          scale: 1,
          y: subidaFinal,
          rotation: giroFinal,
          ease: "none",
          scrollTrigger: {
            trigger: grupo,
            start: inicioTrigger,
            end: finTrigger,
            scrub: 0.75 + indiceMancha * 0.25,
          },
        }
      );
    });
  });
}

const seccionInterludioInfo = document.getElementById("interludio-manchas-info");

if (seccionInterludioInfo) {
  const gruposInfo = seccionInterludioInfo.querySelectorAll("[data-grupo-interludio-info]");
  const reduceMotionInfo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  gruposInfo.forEach((grupo) => {
    const manchasGrupo = grupo.querySelectorAll("[data-mancha-interludio-info]");
    if (!manchasGrupo.length) return;

    manchasGrupo.forEach((mancha, indiceMancha) => {
      const giroFinal = Number(mancha.dataset.giro) || 0;
      const giroInicial = giroFinal + (indiceMancha % 2 === 0 ? -16 : 16);
      const inicioTrigger = mancha.dataset.inicio || "top 88%";
      const bajadaInicial = Number(mancha.dataset.bajada) || 40;

      if (reduceMotionInfo) {
        gsap.set(mancha, { opacity: 0.92, scale: 1, y: 0, rotation: giroFinal });
        return;
      }

      gsap.fromTo(
        mancha,
        {
          opacity: 0,
          scale: 0.72,
          y: bajadaInicial,
          rotation: giroInicial,
        },
        {
          opacity: 0.92,
          scale: 1,
          y: 0,
          rotation: giroFinal,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: grupo,
            start: inicioTrigger,
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  });
}

const contenedorMapa = document.getElementById("mapa-local");

if (contenedorMapa && typeof L !== "undefined") {
  const coordenadas = [39.8570, -4.0224];
  const urlRuta = `https://www.google.com/maps/dir/?api=1&destination=${coordenadas[0]},${coordenadas[1]}&travelmode=walking`;

  const abrirRuta = () => {
    window.open(urlRuta, "_blank", "noopener,noreferrer");
  };

  const mapa = L.map(contenedorMapa, {
    center: coordenadas,
    zoom: 16,
    scrollWheelZoom: false,
  });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap",
  }).addTo(mapa);

  const marcador = L.marker(coordenadas)
    .addTo(mapa)
    .bindPopup("<strong>MUCHA MANCHA</strong><br>Plaza de Zocodover, Toledo<br>Clic para ver la ruta")
    .openPopup();

  mapa.on("click", abrirRuta);
  marcador.on("click", abrirRuta);
}

const seccionContenidoInfo = document.getElementById("contenido-informacion");

if (seccionContenidoInfo) {
  const manchasContenido = seccionContenidoInfo.querySelectorAll("[data-mancha-contenido]");
  const reduceMotionContenido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  manchasContenido.forEach((mancha, indiceMancha) => {
    const giroFinal = Number(mancha.dataset.giro) || 0;
    const giroInicial = giroFinal + (indiceMancha % 2 === 0 ? -20 : 20);
    const inicioTrigger = mancha.dataset.inicio || "top 85%";
    const bajadaInicial = Number(mancha.dataset.bajada) || 50;
    const grupo = mancha.closest("[data-grupo-contenido]") || seccionContenidoInfo;

    if (reduceMotionContenido) {
      gsap.set(mancha, { opacity: 0.92, scale: 1, y: 0, rotation: giroFinal });
      return;
    }

    gsap.fromTo(
      mancha,
      {
        opacity: 0,
        scale: 0.7,
        y: bajadaInicial,
        rotation: giroInicial,
      },
      {
        opacity: 0.92,
        scale: 1,
        y: 0,
        rotation: giroFinal,
        duration: 0.7,
        delay: (indiceMancha % 3) * 0.1,
        ease: "back.out(2)",
        scrollTrigger: {
          trigger: grupo,
          start: inicioTrigger,
          toggleActions: "play none none reverse",
        },
      }
    );
  });
}

const contenedorHorario = document.getElementById("horario-contenedor");
const diasHorario = Array.from(document.querySelectorAll("[data-dia-horario]"));

if (contenedorHorario && diasHorario.length) {
  const reduceMotionHorario = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotionHorario) {
    gsap.set(diasHorario, { opacity: 1, y: 0 });
  } else {
    diasHorario.forEach((dia) => {
      gsap.fromTo(
        dia,
        {
          opacity: 0,
          y: 14,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: dia,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }
}

const logoFooterSticker = document.querySelector("[data-sticker-footer]");

if (logoFooterSticker) {
  const movimientoSticker = gsap.matchMedia();

  movimientoSticker.add("(prefers-reduced-motion: no-preference)", () => {
    const estampado = gsap.timeline({
      scrollTrigger: {
        trigger: logoFooterSticker,
        start: "top 90%",
        toggleActions: "play none none reset",
      },
    });

    estampado
      .fromTo(
        logoFooterSticker,
        { opacity: 0, scale: 2.2, rotation: -14 },
        { opacity: 1, scale: 1, rotation: -3, duration: 0.22, ease: "power4.in" }
      )
      .to(logoFooterSticker, { scale: 1.07, duration: 0.08, ease: "power1.out" })
      .to(logoFooterSticker, { scale: 1, rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
  });

  movimientoSticker.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(logoFooterSticker, { opacity: 1, scale: 1, rotation: 0 });
  });
}

const ranurasResenas = Array.from(document.querySelectorAll("[data-ranura]"));
const contenedoresResenas = Array.from(document.querySelectorAll("[data-contenedor]"));
const plantillasResenas = Array.from(document.querySelectorAll("#resenas-plantillas > article"));

if (ranurasResenas.length && contenedoresResenas.length && plantillasResenas.length) {
  const PAUSA_RESENAS = 3;
  const reduceMotionResenas = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resenasMostradas = [];

  const elegirIndiceResena = () => {
    const indices = plantillasResenas.map((_, i) => i);
    const libres = indices.filter((i) => !resenasMostradas.includes(i));
    const candidatas = libres.length ? libres : indices;
    return candidatas[Math.floor(Math.random() * candidatas.length)];
  };

  const indiceInicial = (posicion) =>
    plantillasResenas.findIndex((plantilla) => plantilla.dataset.inicial === String(posicion));

  const crearResena = (contenedor, indice) => {
    const resena = plantillasResenas[indice].cloneNode(true);
    resena.removeAttribute("data-inicial");
    contenedor.appendChild(resena);
    return resena;
  };

  contenedoresResenas.forEach((contenedor, posicion) => {
    const fijo = indiceInicial(posicion);
    const indice = fijo !== -1 ? fijo : elegirIndiceResena();
    resenasMostradas[posicion] = indice;
    crearResena(contenedor, indice);
  });

  if (reduceMotionResenas) {
    contenedoresResenas.forEach((contenedor) => contenedor.classList.remove("opacity-0"));
  } else {
    const puedeRotar = plantillasResenas.length > contenedoresResenas.length;
    let turnoResena = 0;
    let resenasAparecidas = 0;

    const moverRanura = () => {
      const contenedor = contenedoresResenas[turnoResena];
      const saliente = contenedor.firstElementChild;
      const indice = elegirIndiceResena();
      resenasMostradas[turnoResena] = indice;
      const entrante = crearResena(contenedor, indice);

      gsap.to(saliente, {
        xPercent: -115,
        duration: 0.9,
        ease: "power3.inOut",
        onComplete: () => saliente.remove(),
      });

      gsap.fromTo(
        entrante,
        { xPercent: 115 },
        { xPercent: 0, duration: 0.9, ease: "power3.inOut" }
      );

      turnoResena = (turnoResena + 1) % contenedoresResenas.length;
      gsap.delayedCall(PAUSA_RESENAS, moverRanura);
    };

    gsap.set(contenedoresResenas, { opacity: 0, y: 120 });

    ranurasResenas.forEach((ranura, posicion) => {
      ScrollTrigger.create({
        trigger: ranura,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(contenedoresResenas[posicion], {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            onComplete: () => {
              resenasAparecidas += 1;
              if (puedeRotar && resenasAparecidas === contenedoresResenas.length) {
                gsap.delayedCall(PAUSA_RESENAS, moverRanura);
              }
            },
          });
        },
      });
    });
  }
}

const aparicionesImagenes = Array.from(document.querySelectorAll("[data-aparicion-giro]"));
const gruposImagenes = Array.from(document.querySelectorAll("[data-grupo-imagen]"));

if (aparicionesImagenes.length) {
  const reduceMotionImagenes = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotionImagenes) {
    document.querySelectorAll("[data-aparicion-giro], [data-mancha-imagen]").forEach((el) => {
      el.classList.remove("opacity-0");
      if (el.dataset.rotacion) gsap.set(el, { rotation: Number(el.dataset.rotacion) });
    });
  } else {
    aparicionesImagenes.forEach((envoltorio) => {
      const imagen = envoltorio.querySelector("[data-giro-scroll]");
      if (!imagen) return;

      const desdeIzquierda = envoltorio.dataset.lado === "izquierda";
      const sentido = Number(imagen.dataset.sentido) || 1;

      gsap.fromTo(
        envoltorio,
        { opacity: 0, x: desdeIzquierda ? -160 : 160, y: 80 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: envoltorio,
            start: "top 90%",
            end: "top 55%",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        imagen,
        { rotation: -30 * sentido },
        {
          rotation: 30 * sentido,
          ease: "none",
          scrollTrigger: {
            trigger: envoltorio,
            start: "top 90%",
            end: "bottom 10%",
            scrub: true,
          },
        }
      );
    });

    gruposImagenes.forEach((grupo) => {
      const manchasImagen = Array.from(grupo.querySelectorAll("[data-mancha-imagen]"));

      manchasImagen.forEach((mancha) => {
        const rotacion = Number(mancha.dataset.rotacion) || 0;
        const bajada = Number(mancha.dataset.bajada) || 80;
        gsap.set(mancha, { opacity: 0, y: bajada, scale: 0.6, rotation: rotacion - 25 });
      });

      ScrollTrigger.create({
        trigger: grupo,
        start: "top 80%",
        once: true,
        onEnter: () => {
          manchasImagen.forEach((mancha, i) => {
            gsap.to(mancha, {
              opacity: 1,
              y: 0,
              scale: 1,
              rotation: Number(mancha.dataset.rotacion) || 0,
              duration: 0.8,
              delay: i * 0.15,
              ease: "back.out(1.6)",
            });
          });
        },
      });
    });
  }
}