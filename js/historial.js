/* =========================================================
   BURGER TRES NIÑOS — Historial de pedidos
   Consulta /api/historial, calcula totales y exporta CSV.
   ========================================================= */

const $h = (sel) => document.querySelector(sel);

const Historial = {
  desde: null,   // Date o null (sin límite)
  hasta: null,
  datos: [],
  temporizador: null,

  init() {
    // Página de administrador: sin sesión, al login
    if (!Auth.proteger()) return;
    Auth.montarSalir($h("#btn-salir"));

    this.montarEventos();
    this.ponerFechasInputs();
    this.cargar();
    this.temporizador = setInterval(() => this.cargar(), 30000);
  },

  /* ---------- Rangos de fechas ---------- */
  inicioDelDia(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); },
  finDelDia(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999); },

  aplicarPreset(nombre) {
    const hoy = new Date();
    if (nombre === "hoy")        { this.desde = this.inicioDelDia(hoy);              this.hasta = this.finDelDia(hoy); }
    else if (nombre === "ayer")  { const a = new Date(hoy); a.setDate(a.getDate() - 1);
                                   this.desde = this.inicioDelDia(a);                 this.hasta = this.finDelDia(a); }
    else if (nombre === "semana"){ const s = new Date(hoy); s.setDate(s.getDate() - 6);
                                   this.desde = this.inicioDelDia(s);                 this.hasta = this.finDelDia(hoy); }
    else if (nombre === "mes")   { const m = new Date(hoy); m.setDate(m.getDate() - 29);
                                   this.desde = this.inicioDelDia(m);                 this.hasta = this.finDelDia(hoy); }
    else                         { this.desde = null;                                 this.hasta = null; }

    document.querySelectorAll(".preset").forEach(b =>
      b.classList.toggle("activo", b.dataset.preset === nombre));
    this.ponerFechasInputs();
    this.cargar();
  },

  ponerFechasInputs() {
    const aIso = d => d ? d.toISOString().slice(0, 10) : "";
    $h("#desde").value = aIso(this.desde);
    $h("#hasta").value = aIso(this.hasta);
  },

  desdeInputs() {
    const vD = $h("#desde").value, vH = $h("#hasta").value;
    if (!vD && !vH) { this.desde = null; this.hasta = null; return; }
    if (vD) { const [a, m, d] = vD.split("-").map(Number); this.desde = new Date(a, m - 1, d); }
    else this.desde = null;
    if (vH) { const [a, m, d] = vH.split("-").map(Number); this.hasta = this.finDelDia(new Date(a, m - 1, d)); }
    else this.hasta = null;
    document.querySelectorAll(".preset").forEach(b => b.classList.remove("activo"));
  },

  /* ---------- Carga ---------- */
  async cargar() {
    const params = new URLSearchParams();
    if (this.desde) params.set("desde", this.desde.toISOString());
    if (this.hasta) params.set("hasta", this.hasta.toISOString());

    try {
      const resp = await Auth.fetch(`${API_URL}/api/historial?${params.toString()}`);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      this.datos = await resp.json();
      this.pintarResumen();
      this.pintarLista();
    } catch (e) {
      $h("#lista").innerHTML =
        `<div class="hist-vacio"><i class="fa-solid fa-triangle-exclamation"></i>
         <p>No se pudo conectar con el servidor. Revisa la conexión.</p></div>`;
    }
  },

  /* ---------- Resumen ---------- */
  pintarResumen() {
    const n = this.datos.length;
    const facturado = this.datos.reduce((s, p) => s + p.total, 0);

    const platos = new Map();
    this.datos.forEach(p => p.items.forEach(it => {
      platos.set(it.nombre, (platos.get(it.nombre) || 0) + it.cantidad);
    }));
    let top = null, topUds = 0;
    platos.forEach((uds, nom) => { if (uds > topUds) { topUds = uds; top = nom; } });

    const eur = v => v.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

    $h("#d-pedidos").textContent = n;
    $h("#d-facturado").textContent = eur(facturado);
    $h("#d-ticket").textContent = eur(n ? facturado / n : 0);
    $h("#d-top").textContent = top ? `${top} (${topUds} ud)` : "—";
    $h("#d-top").title = top || "";
  },

  /* ---------- Lista agrupada por día ---------- */
  escapar(txt) {
    const div = document.createElement("div");
    div.textContent = txt;
    return div.innerHTML;
  },

  pintarLista() {
    const lista = $h("#lista");

    if (this.datos.length === 0) {
      lista.innerHTML =
        `<div class="hist-vacio" id="vacio">
           <i class="fa-solid fa-clock-rotate-left"></i>
           <p>No hay pedidos en este periodo</p>
         </div>`;
      return;
    }

    const eur = v => v.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
    const grupos = new Map();

    this.datos.forEach(p => {
      const f = new Date(p.creadoEn);
      const clave = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
      if (!grupos.has(clave)) grupos.set(clave, []);
      grupos.get(clave).push(p);
    });

    let html = "";
    for (const [clave, pedidos] of grupos) {
      const [a, m, d] = clave.split("-").map(Number);
      const fecha = new Date(a, m - 1, d);
      const totalDia = pedidos.reduce((s, p) => s + p.total, 0);
      const titulo = fecha.toLocaleDateString("es-ES",
        { weekday: "long", day: "numeric", month: "long", year: "numeric" });

      html += `<div class="dia-cab">
                 <i class="fa-solid fa-calendar-day"></i>
                 <h2>${titulo}</h2>
                 <span>${pedidos.length} pedido${pedidos.length > 1 ? "s" : ""} · ${eur(totalDia)}</span>
               </div>`;

      html += pedidos.map(p => {
        const hora = new Date(p.creadoEn).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
        const lineas = p.items.map(it => `
          <div class="hp-linea">
            <span class="cant">${it.cantidad}×</span>
            <span class="nom">${this.escapar(it.nombre)}
              ${it.notas ? `<span class="hp-notas"><i class="fa-solid fa-pen"></i> ${this.escapar(it.notas)}</span>` : ""}
            </span>
            <span class="imp">${eur(it.cantidad * it.precio)}</span>
          </div>`).join("");

        return `
          <article class="hist-pedido">
            <div class="hp-cab">
              <span class="hp-hora">${hora}</span>
              <span class="hp-mesa">MESA ${p.mesa}</span>
              <span class="hp-nombre">${this.escapar(p.nombre)}</span>
              <span class="hp-total">${eur(p.total)}</span>
            </div>
            <div class="hp-lineas">${lineas}</div>
            <div class="hp-pie">
              <span class="estado"><i class="fa-solid fa-circle-check"></i> ${this.escapar(p.estado)}</span>
              <span>${this.escapar(p.id)}</span>
              <button class="borrar" data-id="${p.id}" type="button" title="Borrar definitivamente">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </article>`;
      }).join("");
    }

    lista.innerHTML = html;
  },

  /* ---------- Exportar CSV ---------- */
  exportarCSV() {
    if (this.datos.length === 0) { alert("No hay pedidos que exportar en este periodo."); return; }

    const filas = [["Fecha", "Hora", "Mesa", "Cliente", "Plato", "Cantidad", "Precio", "Notas", "Total pedido"]];
    this.datos.slice().reverse().forEach(p => {
      const f = new Date(p.creadoEn);
      const fecha = f.toLocaleDateString("es-ES");
      const hora = f.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
      p.items.forEach((it, i) => {
        filas.push([
          fecha, hora, p.mesa, p.nombre,
          it.nombre, it.cantidad, it.precio,
          it.notas || "",
          i === 0 ? p.total : ""
        ]);
      });
    });

    const csv = "\uFEFF" + filas
      .map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    const isoLocal = d => d
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
      : "";
    const rango = this.desde
      ? `${isoLocal(this.desde)}_${this.hasta ? isoLocal(this.hasta) : "abierto"}`
      : "todo";
    enlace.download = `historial-burger-tres-ninos-${rango}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  },

  /* ---------- Eventos ---------- */
  montarEventos() {
    $h("#presets").addEventListener("click", e => {
      const btn = e.target.closest(".preset");
      if (btn) this.aplicarPreset(btn.dataset.preset);
    });

    $h("#btn-aplicar").addEventListener("click", () => { this.desdeInputs(); this.cargar(); });
    $h("#btn-refrescar").addEventListener("click", () => this.cargar());
    $h("#btn-csv").addEventListener("click", () => this.exportarCSV());

    $h("#btn-vaciar").addEventListener("click", async () => {
      const n = this.datos.length;
      if (!confirm(`¿Borrar DEFINITIVAMENTE el historial${this.desde ? " de este periodo" : ""}?\n\nEsta acción no se puede deshacer.`)) return;
      try {
        let url = `${API_URL}/api/historial`;
        if (this.desde) url += `?desde=${this.desde.toISOString()}`;
        await Auth.fetch(url, { method: "DELETE" });
        await this.cargar();
      } catch { alert("No se pudo conectar con el servidor."); }
    });

    $h("#lista").addEventListener("click", async e => {
      const btn = e.target.closest("button.borrar");
      if (!btn) return;
      if (!confirm("¿Borrar este pedido del historial definitivamente?")) return;
      try {
        await Auth.fetch(`${API_URL}/api/historial/${btn.dataset.id}`, { method: "DELETE" });
        await this.cargar();
      } catch { alert("No se pudo conectar con el servidor."); }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => Historial.init());
