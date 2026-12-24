# CHECKPOINT — Burger Tres Niños (24 dic 2026)

> **Punto de retorno**: antes de mudar la carta a otro hosting (Opción 2) para ocultar la URL de GitHub.

## Estado actual — TODO PUBLICADO Y VERIFICADO

### Infraestructura
- **Carta (frontend)**: GitHub Pages — https://feliperegisof-droid.github.io/burger-tres-ninos/
  - Repo local: `burger-tres-ninos/` (branch `master`, último commit `6ea3e89`)
- **API (backend)**: Render (plan gratis) — https://burger-tres-ninos-api.onrender.com
  - Repo local: `burger-tres-ninos-api/` (branch `master`, último commit `578efab`)
  - Versión desplegada: **v4.2.1** (PostgreSQL gratis, blueprint `render.yaml`)
  - Auto-deploy activado (push a master → deploy)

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
- Local JSON: **36/36** (`test.ps1`)
- Local PostgreSQL (pg-mem): **32/32** (`test-pg-local.js`)
- Migración tabla vieja→nueva: **9/9** (`test-migracion.js`)
- Producción: **18/18** (`test-produccion.ps1`)
- E2E navegador producción: ✅ (historial: 4 pedidos, 54,90 €, filtros, CSV, 0 errores)
- Producción limpia: 0 pedidos vivos, 0 historial

### Incidencias resueltas
- Deploy v4.2.0 falló: `CREATE INDEX` sobre columna `archivado` se ejecutaba antes del `ALTER TABLE` → reordenado en `preparar()` (fix v4.2.1)
- PowerShell 5.1: arrays JSON de 1 elemento → función `ALista` con `return , $lista` + envoltorios `@(...)`

### Servidores locales
- Estático: `python -m http.server 8123` (cwd: `burger-tres-ninos/`)
- API: `node server.js` puerto 3001 (cwd: `burger-tres-ninos-api/`)

---

## Pendiente — Siguiente paso inmediato
**Opción 2 elegida**: mudar la carta a un hosting con subdominio neutral (Netlify `*.netlify.app` o Cloudflare Pages `*.pages.dev`) para que el QR **no muestre `feliperegisof-droid.github.io`**.

- Pendiente de decidir: **Netlify** vs **Cloudflare Pages** (ambos gratis)
- La API de Render no cambia (solo el frontend)
- Tras mudanza: actualizar `BASE` en `mesas.html`, comprobar CORS en el API, regenerar QRs y verificar E2E
- Alternativa futura (Opción 1): dominio propio ~10-15€/año → el QR mostraría p.ej. `burgertresninos.es`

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
