/* =========================================================
   BURGER TRES NIÑOS — Pantalla de cocina (Fase 3)
   Consulta el API cada 5 segundos y pinta los pedidos.
   ========================================================= */

const $k = (sel) => document.querySelector(sel);

const Cocina = {
  conocidos: new Set(),                    // ids ya vistos (no suenan al cargar)
  flash: new Map(),                        // id -> timestamp hasta el que parpadea
  sonido: localStorage.getItem("cocina_sonido") === "1",
  ctx: null,
  fallos: 0,
  yaCargado: false,

  init() {
    this.pintarReloj();
    setInterval(() => this.pintarReloj(), 1000);

    this.montarEventos();
    this.restaurarSonido();
    this.consultar();
    setInterval(() => this.consultar(), 5000);

    // Si la pantalla se queda dormia, al volver a verla consulta al instante
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) this.consultar();
    });
  },

  /* ---------- Reloj ---------- */
  pintarReloj() {
    $k("#reloj").textContent = new Date().toLocaleTimeString("es-ES",
      { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  },

  /* ---------- Sonido ---------- */
  restaurarSonido() {
    this.actualizarBotonSonido();
    $k("#aviso-sonido").hidden = this.sonido;
  },

  actualizarBotonSonido() {
    const btn = $k("#btn-sonido");
    btn.classList.toggle("activado", this.sonido);
    $k("#sonido-txt").textContent = this.sonido ? "Sonido ON" : "Sonido OFF";
  },

  async activarSonido() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.sonido = true;
    localStorage.setItem("cocina_sonido", "1");
    $k("#aviso-sonido").hidden = true;
    this.actualizarBotonSonido();
    this.timbre(); // confirmación audible
  },

  timbre() {
    if (!this.sonido || !this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    [880, 660, 880].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gan = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      const inicio = t + i * 0.22;
      gan.gain.setValueAtTime(0.0001, inicio);
      gan.gain.exponentialRampToValueAtTime(0.35, inicio + 0.02);
      gan.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.18);
      osc.connect(gan).connect(this.ctx.destination);
      osc.start(inicio);
      osc.stop(inicio + 0.2);
    });
  },

  /* ---------- Consulta al servidor ---------- */
  async consultar() {
    try {
      const resp = await fetch(`${API_URL}/api/pedidos`);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const pedidos = await resp.json();

      this.fallos = 0;
      this.conexionOk();

      const ahora = Date.now();
      pedidos.forEach(p => {
        if (!this.conocidos.has(p.id)) {
          this.conocidos.add(p.id);
          if (this.yaCargado) {
            this.flash.set(p.id, ahora + 8000);
            this.timbre();
          }
        }
      });
      this.yaCargado = true;

      this.pintar(pedidos);
    } catch (e) {
      this.fallos++;
      if (this.fallos >= 2) this.conexionFallos();
    }
  },

  conexionOk() {
    const el = $k("#conexion");
    el.classList.remove("off");
    el.innerHTML = '<i class="fa-solid fa-circle"></i> Conectado';
  },

  conexionFallos() {
    const el = $k("#conexion");
    el.classList.add("off");
    el.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Sin conexión';
  },

  /* ---------- Pintado ---------- */
  hace(iso) {
    const seg = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
    if (seg < 60) return `hace ${seg} s`;
    const min = Math.floor(seg / 60);
    if (min < 60) return `hace ${min} min`;
    return `hace ${Math.floor(min / 60)} h`;
  },

  pintar(pedidos) {
    const lista = $k("#lista");

    const conteo = { pendiente: 0, preparacion: 0, listo: 0 };
    pedidos.forEach(p => conteo[p.estado]++);
    $k("#n-pend").textContent = conteo.pendiente;
    $k("#n-prep").textContent = conteo.preparacion;
    $k("#n-listo").textContent = conteo.listo;

    if (pedidos.length === 0) {
      lista.innerHTML = `
        <div class="cocina-vacio" id="vacio">
          <i class="fa-solid fa-check-double"></i>
          <p>Sin pedidos en cocina</p>
        </div>`;
      return;
    }

    lista.innerHTML = pedidos.map(p => {
      const hora = new Date(p.creadoEn).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
      const esNuevo = (this.flash.get(p.id) || 0) > Date.now();

      let pie = "";
      if (p.estado === "pendiente") {
        pie = `<span class="estado-txt">Pendiente</span>
               <button class="accion accion-prep" data-id="${p.id}" data-acc="preparacion" type="button">
                 <i class="fa-solid fa-fire"></i> Empezar
               </button>`;
      } else if (p.estado === "preparacion") {
        pie = `<span class="estado-txt">En preparación</span>
               <button class="accion accion-listo" data-id="${p.id}" data-acc="listo" type="button">
                 <i class="fa-solid fa-circle-check"></i> Listo
               </button>`;
      } else {
        pie = `<span class="estado-txt">Listo ✓</span>
               <button class="accion accion-quitar" data-id="${p.id}" data-acc="quitar" type="button">
                 <i class="fa-solid fa-trash"></i> Quitar
               </button>`;
      }

      const lineas = p.items.map(it => `
        <div class="linea">
          <span class="linea-cant">${it.cantidad}×</span>
          <span class="linea-nombre">${escapar(it.nombre)}
            ${it.notas ? `<span class="linea-nota"><i class="fa-solid fa-pen"></i> ${escapar(it.notas)}</span>` : ""}
          </span>
        </div>`).join("");

      return `
        <article class="pedido ${p.estado} ${esNuevo ? "nuevo" : ""}">
          <div class="pedido-cab">
            <span class="pedido-mesa">MESA ${p.mesa}</span>
            <span class="pedido-nombre">${escapar(p.nombre)}</span>
            <span class="pedido-hora">${hora}<small>${this.hace(p.creadoEn)}</small></span>
          </div>
          <div class="pedido-cuerpo">${lineas}</div>
          <div class="pedido-pie">
            <span class="pedido-total">${p.total.toLocaleString("es-ES")}€</span>
            ${pie}
          </div>
        </article>`;
    }).join("");
  },

  /* ---------- Eventos ---------- */
  montarEventos() {
    $k("#btn-sonido").addEventListener("click", () => this.activarSonido());
    $k("#aviso-sonido").addEventListener("click", () => this.activarSonido());

    $k("#btn-limpiar").addEventListener("click", async () => {
      if (!confirm("¿Borrar TODOS los pedidos de la lista?")) return;
      try {
        await fetch(`${API_URL}/api/pedidos`, { method: "DELETE" });
        this.conocidos.clear();
        this.flash.clear();
        await this.consultar();
      } catch { this.conexionFallos(); }
    });

    $k("#lista").addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-acc]");
      if (!btn) return;
      const { id, acc } = btn.dataset;
      try {
        if (acc === "quitar") {
          await fetch(`${API_URL}/api/pedidos/${id}`, { method: "DELETE" });
        } else {
          await fetch(`${API_URL}/api/pedidos/${id}/estado`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado: acc })
          });
        }
        await this.consultar();
      } catch { this.conexionFallos(); }
    });
  }
};

/* ---------- Utilidades ---------- */
function escapar(txt) {
  const div = document.createElement("div");
  div.textContent = txt;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => Cocina.init());
