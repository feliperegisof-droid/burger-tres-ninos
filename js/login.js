/* =========================================================
   BURGER TRES NIÑOS — Login de administrador
   ========================================================= */

(function () {
  const $ = (sel) => document.querySelector(sel);

  // Si ya hay sesión, directamente a la página pedida (o a cocina)
  if (Auth.token()) {
    location.replace(destino());
    return;
  }

  /* A dónde volver tras el login (solo páginas nuestras).
     Acepta "cocina" y "cocina.html": Cloudflare Pages redirige las URL
     sin extensión, así que el parámetro puede llegar de las dos formas. */
  function destino() {
    const ir = new URLSearchParams(location.search).get("ir");
    const nombre = String(ir || "").replace(/\.html$/, "");
    const validas = ["cocina", "historial", "mesas", "index"];
    return validas.includes(nombre) ? `${nombre}.html` : "cocina.html";
  }

  /* Mostrar / ocultar contraseña */
  $("#login-ojo").addEventListener("click", () => {
    const input = $("#login-clave");
    const visible = input.type === "text";
    input.type = visible ? "password" : "text";
    $("#login-ojo").innerHTML = visible
      ? '<i class="fa-solid fa-eye"></i>'
      : '<i class="fa-solid fa-eye-slash"></i>';
  });

  /* Enviar */
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const error = $("#login-error");
    const btn = $("#login-enviar");
    error.hidden = true;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Entrando...';

    try {
      const resp = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clave: $("#login-clave").value })
      });
      const datos = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        throw new Error(datos.error || "No se pudo iniciar sesión");
      }

      Auth.guardar(datos.token);
      location.replace(destino());
    } catch (err) {
      error.textContent = err.message.includes("fetch")
        ? "Sin conexión con el restaurante. Inténtalo otra vez."
        : err.message;
      error.hidden = false;
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Entrar';
      $("#login-clave").select();
    }
  });
})();
