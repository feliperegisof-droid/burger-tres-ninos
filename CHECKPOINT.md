# CHECKPOINT — Burger Tres Niños (24 dic 2026)

> **Punto de retorno**: Fase 6 (seguridad) publicada — login de administrador, token de API y pedidos por POST.

## Estado actual — TODO PUBLICADO Y VERIFICADO

### Infraestructura
- **Carta (frontend)**: **Cloudflare Pages** — https://burger-tres-ninos.pages.dev (URL principal, sin GitHub)
  - Repo local: `burger-tres-ninos/` (branch `master`, último commit `5954ce0`)
  - GitHub Pages (`feliperegisof-droid.github.io/burger-tres-ninos/`) sigue activo como respaldo
  - Despliegue automático desde Git (push a master → deploy)
  - **URL limpia**: la mesa del QR se lee al cargar y se quita de la barra de direcciones
    (`history.replaceState` + `sessionStorage` para refrescos); el pedido va por POST
- **API (backend)**: Render (plan gratis) — https://burger-tres-ninos-api.onrender.com
  - Repo local: `burger-tres-ninos-api/` (branch `master`, último commit `2ff29c7`)
  - Versión desplegada: **v4.3.0** (PostgreSQL gratis, blueprint `render.yaml`)
  - Auto-deploy activado (push a master → deploy)
  - CORS permite: `burger-tres-ninos.pages.dev`, `feliperegisof-droid.github.io`, localhost
    (cabeceras `Authorization` y `X-Token-Sitio`)

### Páginas
| Página | URL |
|---|---|
| Carta (63 platos, 7 categorías) | `/index.html` |
| Login de administrador | `/login.html` (Cloudflare: `/login`) |
| QRs por mesa (1–20, descarga PNG) | `/mesas.html` (protegido) |
| Cocina (3 estados + sonido ding-dong) | `/cocina.html` (protegido) |
| Historial de pedidos (filtros, CSV) | `/historial.html` (protegido) |

### Funcionalidad completada
1. **Fase 1** — Carta con logo, alérgenos FontAwesome, teléfono 624 061 788 clicable
2. **Fase 2** — Pedido con mesa (1–20) y nombre; comanda en la carta
3. **Fase 3** — Pantalla de cocina: pendiente → preparación → listo; sonido ding-dong (WebAudio); polling 5s
4. **Fase 4** — PostgreSQL en Render (migración desde JSON; capa dual en `server.js`)
5. **Fase 5** — Historial de pedidos: "Quitar"/"Limpiar" **archivan** (borrado lógico); `/historial.html` con totales, filtros (hoy/ayer/7d/30d/todo + rango libre), CSV y borrado definitivo
6. **Fase 6 (seguridad)** — Login de administrador (`tresniños`) para Cocina/Historial/QRs; token de sitio (`X-Token-Sitio`) para crear pedidos; rutas admin exigen `Authorization: Bearer` (token HMAC de 24 h); login limitado a 10 intentos/min

### Seguridad (Fase 6, v4.3.0)
- **Login**: `POST /api/login` con `ADMIN_CLAVE` → token HMAC-SHA256 (caduca 24 h, `crypto.timingSafeEqual`)
- **Carta pública**: solo lee; para crear pedido envía `X-Token-Sitio` (debe coincidir con la env var `TOKEN_SITIO`)
- **Rutas admin** (GET/PATCH/DELETE de pedidos e historial): cabecera `Authorization: Bearer <token>`
- **Frontend**: `js/auth.js` (sesión en localStorage, `Auth.fetch` añade Authorization y vuelve al login con 401), botón "Salir" en las 3 páginas admin, `login.html` con ojo de contraseña y vuelta a la página pedida (`?ir=`)
- **Cache-busting**: scripts con `?v=4.3.x` (evita servir JS antiguo desde caché)
- **Pendiente en Render**: fijar las env vars `ADMIN_CLAVE=tresniños`, `SECRETO` (valor fuerte) y `TOKEN_SITIO=bn-sitio-2026`. Hoy funcionan con los valores por defecto de `server.js` — cambiarlos endurece la seguridad (Dashboard de Render → Settings → Environment)

### Pruebas (todas en verde al guardar este checkpoint)
- Local JSON: **48/48** (`test.ps1`, incluye 12 checks de seguridad)
- Local PostgreSQL (pg-mem): **40/40** (`test-pg-local.js`)
- Migración tabla vieja→nueva: **10/10** (`test-migracion.js`)
- Producción: **27/27** (`test-produccion.ps1`, login + 401 + CORS Authorization)
- E2E navegador local: ✅ sin sesión → login, login `tresniños` → cocina conectada, historial, 20 QRs, pedido con `X-Token-Sitio` → aparece en cocina, "Salir" borra la sesión
- E2E navegador producción: ✅ mismo flujo completo en `burger-tres-ninos.pages.dev` + Render v4.3.0; producción limpia (0 pedidos, 0 historial)
- Incidencias resueltas en la Fase 6:
  - `Auth.fetch` no añadía `Authorization` → 401 perpetuo en cocina (fix en `js/auth.js`)
  - `destino()` del login no aceptaba `?ir=cocina` sin `.html` (Cloudflare redirige URL)
  - Caché del navegador servía `config.js` antiguo → cache-busting `?v=`

### Incidencias resueltas
- Deploy v4.2.0 falló: `CREATE INDEX` sobre columna `archivado` se ejecutaba antes del `ALTER TABLE` → reordenado en `preparar()` (fix v4.2.1)
- PowerShell 5.1: arrays JSON de 1 elemento → función `ALista` con `return , $lista` + envoltorios `@(...)`

### Servidores locales
- Estático: `python -m http.server 8123` (cwd: `burger-tres-ninos/`)
- API: `node server.js` puerto 3001 (cwd: `burger-tres-ninos-api/`)

---

## Hecho — Mudanza a Cloudflare Pages (Opción 2) ✅
- Carta publicada en **https://burger-tres-ninos.pages.dev** (sin GitHub en la URL)
- GitHub Pages sigue activo como respaldo
- CORS actualizado en API (v4.2.2) — permite el nuevo origen
- QRs regenerados con la nueva URL (fix de `BASE` para URLs sin .html)
- E2E verificado: carta → pedido → cocina → historial, todo desde la nueva URL
- Resumen de URLs nuevas:
  | Página | URL nueva |
  |---|---|
  | Carta | `https://burger-tres-ninos.pages.dev/` |
  | QRs | `https://burger-tres-ninos.pages.dev/mesas.html` |
  | Cocina | `https://burger-tres-ninos.pages.dev/cocina.html` |
  | Historial | `https://burger-tres-ninos.pages.dev/historial.html` |

### Opciones futuras
- **Opción 1**: dominio propio ~10-15€/año → el QR mostraría p.ej. `burgertresninos.es` (Cloudflare vende dominios desde el dashboard)
- Apagar GitHub Pages si ya no se quiere respaldo (opcional)

### Otras ideas pendientes
- Pantalla "Tu pedido" para el cliente (seguimiento en tiempo real)
- Panel de edición de la carta (de momento: `js/menu.js` editable a mano)

---

## Comandos útiles para volver
```powershell
# Arrancar locales
cd "C:\Users\ASUS\Documents\Default Project\burger-tres-ninos"      ; python -m http.server 8123
cd "C:\Users\ASUS\Documents\Default Project\burger-tres-ninos-api"  ; node server.js

# Tests
cd burger-tres-ninos-api
powershell -ExecutionPolicy Bypass -File test.ps1             # 48 checks
node test-pg-local.js                                          # 40 checks
node test-migracion.js                                         # 10 checks
powershell -ExecutionPolicy Bypass -File test-produccion.ps1  # 27 checks

# Estado de producción
node -e "fetch('https://burger-tres-ninos-api.onrender.com/api/salud').then(r=>r.text()).then(console.log)"
```
