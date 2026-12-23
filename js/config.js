/* =========================================================
   Configuración de la API de pedidos
   - Local (localhost): servidor local en el puerto 3001
   - Publicado: servidor en Render
   ========================================================= */

const API_URL = (
  location.hostname === "localhost" ||
  location.hostname === "127.0.0.1"
)
  ? "http://localhost:3001"
  : "https://burger-tres-ninos-api.onrender.com"; // ← URL de Render (se confirma al desplegar)
