# CHECKPOINT — Burger Tres Niños (24 dic 2026)

> **Punto de retorno**: tras mudar la carta a Cloudflare Pages (Opción 2) para ocultar la URL de GitHub.

## Estado actual — TODO PUBLICADO Y VERIFICADO

### Infraestructura
- **Carta (frontend)**: **Cloudflare Pages** — https://burger-tres-ninos.pages.dev (URL principal, sin GitHub)
  - Repo local: `burger-tres-ninos/` (branch `master`, último commit `f730644`)
  - GitHub Pages (`feliperegisof-droid.github.io/burger-tres-ninos/`) sigue activo como respaldo
  - Despliegue automático desde Git (push a master → deploy)
  - **URL limpia**: la mesa del QR se lee al cargar y se quita de la barra de direcciones
    (`history.replaceState` + `sessionStorage` para refrescos); el pedido va por POST
- **API (backend)**: Render (plan gratis) — https://burger-tres-ninos-api.onrender.com
  - Repo local: `burger-tres-ninos-api/` (branch `master`, último commit `2362283`)
  - Versión desplegada: **v4.2.2** (PostgreSQL gratis, blueprint `render.yaml`)
  - Auto-deploy activado (push a master → deploy)
  - CORS permite: `burger-tres-ninos.pages.dev`, `feliperegisof-droid.github.io`, localhost

### Páginas
| Página | URL |
|---|---|
| Carta (63 platos, 7 categorías) | `/index.html` |
| QRs por mesa (1–20, descarga PNG) | `/mesas.html` |
| Cocina (3 estados + sonido ding-dong) | `/cocina.html` |
| Historial de pedidos (filtros, CSV) | `/historial.html` |

### Funcionalidad completada
1. **Fase 1** — Carta con logo, alérgenos FontAwesome, teléfono 624 061 788 clicable
2. **Fase 2** — Pedido con mesa (1–20) y nombre; comanda en la carta
3. **Fase 3** — Pantalla de cocina: pendiente → preparación → listo; sonido ding-dong (WebAudio); polling 5s
4. **Fase 4** — PostgreSQL en Render (migración desde JSON; capa dual en `server.js`)
5. **Fase 5** — Historial de pedidos: "Quitar"/"Limpiar" **archivan** (borrado lógico); `/historial.html` con totales, filtros (hoy/ayer/7d/30d/todo + rango libre), CSV y borrado definitivo

### Pruebas (todas en verde al guardar este checkpoint)
- Local JSON: **37/37** (`test.ps1`, incluye CORS Cloudflare)
- Local PostgreSQL (pg-mem): **32/32** (`test-pg-local.js`)
- Migración tabla vieja→nueva: **9/9** (`test-migracion.js`)
- Producción: **19/19** (`test-produccion.ps1`, incluye CORS Cloudflare)
- E2E navegador producción: ✅ carta 63 platos, pedido → cocina, cocina conectada, 20 QRs con URL correcta, historial conectado, 0 errores
- E2E mesa sin URL (v4): ✅ `?mesa=5` se lee y se limpia al cargar, badge "Mesa 5", POST `{"mesa":5...}`, refresco conserva mesa, pestaña nueva sin QR muestra selector
- Incidencia resuelta: Cloudflare redirige `/mesas.html` → `/mesas` y rompía el cálculo de `BASE` en QRs → fix con `new URL(".", location.href)`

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
powershell -ExecutionPolicy Bypass -File test.ps1             # 36 checks
node test-pg-local.js                                          # 32 checks
node test-migracion.js                                         # 9 checks
powershell -ExecutionPolicy Bypass -File test-produccion.ps1  # 18 checks

# Estado de producción
node -e "fetch('https://burger-tres-ninos-api.onrender.com/api/salud').then(r=>r.text()).then(console.log)"
```
