const botonMenu = document.getElementById("boton-menu");
const enlacesMenu = document.getElementById("enlaces-menu");

function alternarMenu(abrir) {
  enlacesMenu.classList.toggle("hidden", !abrir);
  enlacesMenu.classList.toggle("flex", abrir);
  botonMenu.setAttribute("aria-expanded", String(abrir));
}

botonMenu.addEventListener("click", () => {
  alternarMenu(botonMenu.getAttribute("aria-expanded") !== "true");
});

enlacesMenu.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    alternarMenu(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    alternarMenu(false);
  }
});

const fondoServilleta = document.getElementById("fondo-servilleta");

function actualizarFondoServilleta() {
  if (!fondoServilleta) return;
  const scrollActual = window.scrollY;
  // Solo se desplaza hacia abajo; si scrollActual es 0 o negativo (rebote arriba), se queda en 0
  const offsetY = scrollActual > 0 ? -scrollActual : 0;
  fondoServilleta.style.transform = `translate3d(0, ${offsetY}px, 0)`;
}

window.addEventListener("scroll", actualizarFondoServilleta, { passive: true });
actualizarFondoServilleta();