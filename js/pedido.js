/* =========================================================
   BURGER TRES NIÑOS — Comanda desde el móvil (Fase 2)
   ========================================================= */

const $c = (sel) => document.querySelector(sel);

const Comanda = {
  items: [],          // { nombre, precio, cantidad, notas }
  mesa: null,         // número de mesa (del QR o elegida)

  /* ---------- Inicio ---------- */
  init() {
    const params = new URLSearchParams(location.search);
    const mesaParam = Number(params.get("mesa"));

    if (Number.isInteger(mesaParam) && mesaParam >= 1 && mesaParam <= 20) {
      this.mesa = mesaParam;
      // La guardamos en la pestaña para que un refresco no la pierda
      try { sessionStorage.setItem("mesa", String(mesaParam)); } catch {}
    } else if (!params.has("mesa")) {
      // Sin mesa en el enlace (refresco): recuperar la de esta pestaña
      try {
        const guardada = Number(sessionStorage.getItem("mesa"));
        if (Number.isInteger(guardada) && guardada >= 1 && guardada <= 20) this.mesa = guardada;
      } catch {}
    }

    // La mesa NO se queda en la barra de direcciones:
    // el número viaja solo en memoria y el pedido se envía por POST
    if (params.has("mesa")) {
      history.replaceState(null, "", location.pathname + location.hash);
    }

    if (this.mesa) {
      $c("#mesa-badge").hidden = false;
      $c("#mesa-numero").textContent = this.mesa;
    }

    // Si no vino en el QR, dejamos elegir mesa en la comanda
    $c("#campo-mesa").hidden = !!this.mesa;
    const select = $c("#pedido-mesa");
    select.innerHTML = Array.from({ length: 20 }, (_, i) =>
      `<option value="${i + 1}">Mesa ${i + 1}</option>`).join("");

    this.montarEventos();
    this.pintar();
  },

  montarEventos() {
    // Añadir platos (delegación sobre la carta)
    document.getElementById("carta").addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-anadir");
      if (!btn) return;
      this.anadir(btn.dataset.nombre, Number(btn.dataset.precio));
      btn.classList.add("pulsado");
      setTimeout(() => btn.classList.remove("pulsado"), 250);
    });

    // Abrir / cerrar comanda
    $c("#abrir-carrito").addEventListener("click", () => this.abrir());
    $c("#carrito-cerrar").addEventListener("click", () => this.cerrar());
    $c("#carrito-modal").addEventListener("click", (e) => {
      if (e.target.id === "carrito-modal") this.cerrar();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$c("#carrito-modal").hidden) this.cerrar();
    });

    // Cantidades (delegación dentro de la lista)
    $c("#carrito-lista").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-accion]");
      if (!btn) return;
      const i = Number(btn.dataset.i);
      if (btn.dataset.accion === "mas") this.items[i].cantidad++;
      if (btn.dataset.accion === "menos") {
        this.items[i].cantidad--;
        if (this.items[i].cantidad <= 0) this.items.splice(i, 1);
      }
      this.pintar();
    });

    // Notas por línea
    $c("#carrito-lista").addEventListener("input", (e) => {
      if (e.target.matches("input[data-nota]")) {
        this.items[Number(e.target.dataset.nota)].notas = e.target.value;
      }
    });

    $c("#enviar-pedido").addEventListener("click", () => this.enviar());
    $c("#seguir-pidiendo").addEventListener("click", () => {
      $c("#carrito-exito").hidden = true;
      $c("#carrito-form").hidden = false;
      this.cerrar();
    });
    $c("#ver-carta").addEventListener("click", () => {
      $c("#carrito-exito").hidden = true;
      $c("#carrito-form").hidden = false;
      this.cerrar();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  },

  /* ---------- Lógica ---------- */
  anadir(nombre, precio) {
    const existente = this.items.find(i => i.nombre === nombre && i.precio === precio);
    if (existente) existente.cantidad++;
    else this.items.push({ nombre, precio, cantidad: 1, notas: "" });
    this.pintar();
  },

  total() {
    return Math.round(this.items.reduce((s, i) => s + i.cantidad * i.precio, 0) * 100) / 100;
  },

  cantidadTotal() {
    return this.items.reduce((s, i) => s + i.cantidad, 0);
  },

  /* ---------- Pintado ---------- */
  pintar() {
    const n = this.cantidadTotal();
    const barra = $c("#comanda-barra");
    barra.hidden = n === 0 && $c("#carrito-modal").hidden;
    $c("#barra-cantidad").textContent = n === 1 ? "1 artículo" : `${n} artículos`;
    $c("#barra-total").textContent = (Math.round(this.total() * 100) / 100).toLocaleString("es-ES") + "€";

    const lista = $c("#carrito-lista");
    lista.innerHTML = this.items.map((it, i) => `
      <li class="carrito-linea">
        <div class="linea-principal">
          <div class="cant">
            <button type="button" data-accion="menos" data-i="${i}" aria-label="Quitar uno"><i class="fa-solid fa-minus"></i></button>
            <span>${it.cantidad}</span>
            <button type="button" data-accion="mas" data-i="${i}" aria-label="Añadir uno"><i class="fa-solid fa-plus"></i></button>
          </div>
          <span class="linea-nombre">${it.nombre}</span>
          <span class="linea-precio">${(it.cantidad * it.precio).toLocaleString("es-ES")}€</span>
        </div>
        <input type="text" class="linea-nota" data-nota="${i}" maxlength="120"
          placeholder="Nota (ej: sin cebolla)" value="${(it.notas || "").replace(/"/g, "&quot;")}">
      </li>`).join("");

    $c("#carrito-vacio").hidden = this.items.length > 0;
    $c("#carrito-total").textContent = (Math.round(this.total() * 100) / 100).toLocaleString("es-ES") + "€";
    $c("#carrito-mesa").textContent = this.mesa ? `Pedido para la Mesa ${this.mesa}` : "Elige tu mesa abajo";

    const btn = $c("#enviar-pedido");
    btn.disabled = this.items.length === 0;
    btn.classList.toggle("btn-deshabilitado", this.items.length === 0);
  },

  abrir() {
    $c("#carrito-error").hidden = true;
    $c("#carrito-form").hidden = false;
    $c("#carrito-exito").hidden = true;
    $c("#carrito-modal").hidden = false;
    $c("#comanda-barra").hidden = true;
    this.pintar();
  },

  cerrar() {
    $c("#carrito-modal").hidden = true;
    this.pintar();
  },

  /* ---------- Envío ---------- */
  async enviar() {
    const errorEl = $c("#carrito-error");
    errorEl.hidden = true;

    if (this.items.length === 0) return;

    const mesa = this.mesa || Number($c("#pedido-mesa").value);
    const nombre = $c("#pedido-nombre").value.trim();

    if (nombre.length < 2) {
      errorEl.textContent = "Escribe tu nombre (mínimo 2 letras)";
      errorEl.hidden = false;
      $c("#pedido-nombre").focus();
      return;
    }

    const btn = $c("#enviar-pedido");
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

    try {
      const resp = await fetch(`${API_URL}/api/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Token-Sitio": TOKEN_SITIO },
        body: JSON.stringify({
          mesa,
          nombre,
          items: this.items.map(i => ({
            nombre: i.nombre,
            cantidad: i.cantidad,
            precio: i.precio,
            notas: i.notas || undefined
          }))
        })
      });

      const datos = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        throw new Error(datos.error || "No se pudo enviar el pedido");
      }

      // Éxito
      const hora = new Date(datos.creadoEn).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
      $c("#exito-detalle").innerHTML =
        `<strong>Mesa ${datos.mesa}</strong> · ${datos.nombre} · ${hora}<br>` +
        `${this.cantidadTotal()} artículos · ${this.total().toLocaleString("es-ES")}€`;

      $c("#carrito-form").hidden = true;
      $c("#carrito-exito").hidden = false;

      this.items = [];
      $c("#pedido-nombre").value = "";
      this.pintar();
    } catch (err) {
      errorEl.textContent = err.message.includes("fetch") || err.message === "Failed to fetch"
        ? "Sin conexión con el restaurante. Comprueba tu internet e inténtalo otra vez."
        : err.message;
      errorEl.hidden = false;
    } finally {
      btn.disabled = this.items.length === 0;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Enviar pedido a cocina';
      this.pintar();
    }
  }
};

document.addEventListener("DOMContentLoaded", () => Comanda.init());
