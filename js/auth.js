/* =========================================================
   BURGER TRES NIÑOS — Sesión de administrador
   Guarda el token de login y lo añade a las llamadas a la API.
   ========================================================= */

const Auth = {
  CLAVE: "bn-admin-token",

  token() {
    try { return localStorage.getItem(this.CLAVE); } catch { return null; }
  },

  guardar(token) {
    try { localStorage.setItem(this.CLAVE, token); } catch {}
  },

  cerrar() {
    try { localStorage.removeItem(this.CLAVE); } catch {}
  },

  /* Cabeceras con el token para las llamadas admin */
  cabeceras(extra = {}) {
    const h = { ...extra };
    const t = this.token();
    if (t) h["Authorization"] = `Bearer ${t}`;
    return h;
  },

  /* Manda al login si no hay sesión (guarda a dónde volver) */
  irALogin() {
    const aqui = (location.pathname.split("/").pop() || "index.html").split("?")[0];
    location.href = `login.html?ir=${encodeURIComponent(aqui)}`;
  },

  /* Comprueba la sesión al abrir una página admin; false si redirige */
  proteger() {
    if (!this.token()) {
      this.irALogin();
      return false;
    }
    return true;
  },

  /* fetch envuelto: añade el token de admin y, si la API responde 401,
     vuelve al login (la sesión ha caducado o es inválida) */
  async fetch(url, opciones = {}) {
    const resp = await fetch(url, {
      ...opciones,
      headers: this.cabeceras(opciones.headers || {})
    });
    if (resp.status === 401) {
      this.cerrar();
      this.irALogin();
      throw new Error("Sesión caducada");
    }
    return resp;
  },

  /* Botón "Salir" estándar en las páginas admin */
  montarSalir(btn) {
    if (btn) btn.addEventListener("click", () => {
      this.cerrar();
      location.href = "login.html";
    });
  }
};
