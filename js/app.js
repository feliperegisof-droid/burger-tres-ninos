/* =========================================================
   BURGER TRES NIÑOS — App de la carta (Fase 1)
   ========================================================= */

const $ = (sel) => document.querySelector(sel);

/* ---------- Utilidades ---------- */
function formatearPrecio(p) {
  return p.toLocaleString("es-ES") + "€";
}

function iconosAlergenos(alergenos) {
  if (!alergenos || !alergenos.length) return "";
  return `
    <span class="alergenos">
      ${alergenos.map(a => {
        const info = ALERGENOS[a];
        if (!info) return "";
        return `<span class="alergeno" title="${info.label}"><i class="fa-solid ${info.icon}"></i></span>`;
      }).join("")}
    </span>`;
}

function botonesAnadir(plato) {
  if (plato.precios) {
    return `<div class="anadir-fila">${plato.precios.map(p => `
      <button class="btn-anadir" type="button"
        data-nombre="${plato.nombre} ${p.tamano}" data-precio="${p.precio}">
        <i class="fa-solid fa-plus"></i> ${p.tamano} · ${formatearPrecio(p.precio)}
      </button>`).join("")}</div>`;
  }
  return `<div class="anadir-fila">
    <button class="btn-anadir" type="button" data-nombre="${plato.nombre}" data-precio="${plato.precio}">
      <i class="fa-solid fa-plus"></i> Añadir · ${formatearPrecio(plato.precio)}
    </button>
  </div>`;
}

function pintarPlato(plato) {
  let precios = "";
  if (plato.precios) {
    precios = plato.precios.map(p =>
      `<span class="precio"><small>${p.tamano}</small> ${formatearPrecio(p.precio)}</span>`
    ).join('<span class="precio-sep">/</span>');
  } else {
    precios = `<span class="precio">${formatearPrecio(plato.precio)}</span>`;
  }

  const complementos = plato.complementos ? `
    <ul class="complementos">
      ${plato.complementos.map(c => `
        <li>
          <span class="comp-nombre">${c.nombre}</span>
          <span class="comp-precio">+${formatearPrecio(c.precio)}</span>
          ${iconosAlergenos(c.alergenos)}
        </li>`).join("")}
    </ul>` : "";

  return `
    <li class="plato ${plato.destacado ? "destacado" : ""}">
      <div class="plato-linea">
        <span class="plato-nombre">
          ${plato.destacado ? '<i class="fa-solid fa-star estrella"></i>' : ""}
          ${plato.nombre}
        </span>
        <span class="puntos" aria-hidden="true"></span>
        <span class="plato-precios">${precios}</span>
      </div>
      ${plato.descripcion ? `<p class="plato-desc">${plato.descripcion}</p>` : ""}
      ${iconosAlergenos(plato.alergenos)}
      ${botonesAnadir(plato)}
      ${complementos}
    </li>`;
}

function pintarCategoria(cat) {
  let cuerpo = "";

  if (cat.subcategorias) {
    cuerpo = cat.subcategorias.map(sub => {
      const titulo = sub.nombre
        ? `<h3 class="subtitulo"><i class="fa-solid ${sub.icono || "fa-utensils"}"></i> ${sub.nombre}</h3>`
        : "";
      return `${titulo}<ul class="platos">${sub.platos.map(pintarPlato).join("")}</ul>`;
    }).join("");
  } else {
    cuerpo = `<ul class="platos">${cat.platos.map(pintarPlato).join("")}</ul>`;
  }

  return `
    <section class="categoria" id="${cat.id}">
      <h2 class="categoria-titulo">
        <i class="fa-solid ${cat.icono}"></i> ${cat.nombre}
      </h2>
      ${cuerpo}
    </section>`;
}

/* ---------- Render ---------- */
function pintarNavegacion() {
  $("#cats").innerHTML = CARTA.map(cat =>
    `<a class="cat-chip" href="#${cat.id}" data-cat="${cat.id}">
      <i class="fa-solid ${cat.icono}"></i> ${cat.nombre}
    </a>`).join("");
}

function pintarCarta() {
  $("#carta").innerHTML = CARTA.map(pintarCategoria).join("");
}

function pintarLeyenda() {
  $("#leyenda-lista").innerHTML = Object.entries(ALERGENOS).map(([clave, info]) => `
    <li>
      <span class="alergeno"><i class="fa-solid ${info.icon}"></i></span>
      ${info.label}
    </li>`).join("");
}

/* ---------- Chip activo al hacer scroll ---------- */
function vigilarCategorias() {
  const chips = document.querySelectorAll(".cat-chip");
  const secciones = document.querySelectorAll(".categoria");

  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach(e => {
      if (e.isIntersecting) {
        chips.forEach(c => c.classList.toggle("activo", c.dataset.cat === e.target.id));
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });

  secciones.forEach(s => observer.observe(s));
}

/* ---------- Modal QR ---------- */
function urlCarta() {
  return location.href.split("#")[0];
}

function generarQR() {
  const contenedor = $("#qr-contenedor");
  try {
    const qr = qrcode(0, "M");
    qr.addData(urlCarta());
    qr.make();
    contenedor.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
  } catch (err) {
    contenedor.innerHTML = `<p class="qr-error">No se pudo generar el QR: ${err.message}</p>`;
  }
}

function montarModalQR() {
  const modal = $("#qr-modal");

  $("#qr-fab").addEventListener("click", () => {
    modal.hidden = false;
    if (!$("#qr-contenedor").innerHTML) generarQR();
  });

  const cerrar = () => { modal.hidden = true; };
  $("#qr-cerrar").addEventListener("click", cerrar);
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrar(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) cerrar(); });

  $("#qr-imprimir").addEventListener("click", () => window.print());

  $("#qr-copiar").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(urlCarta());
      btn.innerHTML = '<i class="fa-solid fa-check"></i> ¡Copiado!';
    } catch {
      prompt("Copia el enlace:", urlCarta());
    }
    setTimeout(() => {
      btn.innerHTML = '<i class="fa-solid fa-link"></i> Copiar enlace';
    }, 2000);
  });
}

/* ---------- Logo de cabecera ---------- */
function montarLogo() {
  const img = document.getElementById("hero-logo");
  const texto = document.getElementById("hero-texto");
  if (!img || !texto) return;

  const fallback = () => {
    img.remove();
    texto.hidden = false;
  };

  img.addEventListener("error", fallback);
  if (img.complete && img.naturalWidth === 0) fallback();
}

/* ---------- Inicio ---------- */
document.addEventListener("DOMContentLoaded", () => {
  montarLogo();
  pintarNavegacion();
  pintarCarta();
  pintarLeyenda();
  vigilarCategorias();
  montarModalQR();
});
