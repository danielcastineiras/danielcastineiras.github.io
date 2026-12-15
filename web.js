// Menú en móvil
const hamburguesa = document.querySelector(".hamburguesa");
hamburguesa.addEventListener("click", () => {
  const abierto = hamburguesa.getAttribute("aria-expanded") !== "true";
  hamburguesa.setAttribute("aria-expanded", abierto);
  document.querySelector(".menu").classList.toggle("abierto", abierto);
});

// "Load more": muestra las piezas restantes
const mas = document.getElementById("mas");
if (mas) {
  mas.addEventListener("click", () => {
    document.querySelectorAll(".tarjeta.extra").forEach((t) => t.classList.remove("extra"));
    mas.parentElement.hidden = true;
    try { sessionStorage.setItem("mas", "1"); } catch (error) { /* no se recordará */ }
  });
  // al volver atrás desde un proyecto, las piezas ya desplegadas siguen a la vista
  try {
    const tipo = performance.getEntriesByType("navigation")[0];
    if (tipo && tipo.type === "back_forward" && sessionStorage.getItem("mas") === "1") mas.click();
  } catch (error) { /* se queda como estaba */ }
}

// Al bajar, las miniaturas y las imágenes de proyecto aparecen fundiéndose y subiendo un poco.
// Solo se ocultan las que están fuera de la pantalla; sin JavaScript se ven todas desde el principio.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const aparecer = (el) => {
    // las de una misma fila entran una detrás de otra
    const columna = Math.round((el.offsetLeft - el.parentElement.firstElementChild.offsetLeft) / (el.offsetWidth || 1));
    el.style.transitionDelay = `${Math.max(0, columna) * 90}ms`;
    el.classList.remove("espera");
  };
  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      vigia.unobserve(target);
      const imagen = target.matches("img") ? target : target.querySelector("img");
      // si la imagen aún no ha llegado, se espera para no fundir un hueco vacío
      if (!imagen || imagen.complete) return aparecer(target);
      imagen.addEventListener("load", () => aparecer(target), { once: true });
      imagen.addEventListener("error", () => aparecer(target), { once: true });
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".tarjeta, .p-fija, .p-columna > *, .fila-serie a").forEach((el) => {
    // las de "Load more" están sin mostrar todavía: también esperan
    if (!el.classList.contains("extra") && el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("disolver", "espera");
    vigia.observe(el);
  });
}

// "Exit" vuelve al listado desde el que se llegó (portada o categoría); si se entra por un enlace suelto, o sin JavaScript, a la portada
const LISTADOS = ["/", "/editorial", "/cover-books", "/advertising"];
const ruta = (p) => { p = p.replace(/\/$/, "") || "/"; return p === "/home" ? "/" : p; };   // /home es la portada con otra dirección
const rutaActual = ruta(location.pathname);
try {
  if (LISTADOS.includes(rutaActual)) sessionStorage.setItem("origen", rutaActual);
  const salir = document.querySelector("[data-salir]");
  // solo si se llegó navegando por la web; si viene de Google u otro sitio, vale la categoría
  const interno = document.referrer.startsWith(location.origin);
  const origen = interno ? sessionStorage.getItem("origen") : null;
  if (salir && LISTADOS.includes(origen)) {
    salir.href = origen;
    // "Next project" sigue el orden del listado de origen (si el proyecto está en él)
    const siguiente = document.querySelector("[data-siguientes]");
    const porListado = siguiente ? JSON.parse(siguiente.dataset.siguientes) : {};
    if (porListado[origen]) siguiente.href = porListado[origen];
    salir.addEventListener("click", (e) => {
      // si se viene directamente del listado, se vuelve atrás: conserva el scroll y los "Load more" abiertos
      let anterior = "";
      try { anterior = ruta(new URL(document.referrer).pathname); } catch (error) { /* sin referencia */ }
      if (anterior === origen && history.length > 1) { e.preventDefault(); history.back(); }
    });
  }
} catch (error) { /* sin sessionStorage: se usa la categoría */ }
