/* =========================================================
   BURGER TRES NIÑOS — Datos de la carta
   Fase 1: carta web + QR
   Para cambiar platos o precios, edita este archivo.
   ========================================================= */

const RESTAURANTE = {
  nombre: "Burger Tres Niños",
  telefono: "624061788",
  lema: "Pedidos y reparto a domicilio"
};

/* Leyenda de alérgenos (iconos FontAwesome) */
const ALERGENOS = {
  gluten:      { label: "Cereales del gluten",   icon: "fa-wheat-awn" },
  crustaceos:  { label: "Crustáceos",            icon: "fa-shrimp" },
  huevo:       { label: "Huevos",                icon: "fa-egg" },
  pescado:     { label: "Pescado",               icon: "fa-fish" },
  cacahuetes:  { label: "Cacahuetes",            icon: "fa-cookie" },
  frutosSecos: { label: "Frutos secos",          icon: "fa-tree" },
  soja:        { label: "Soja",                  icon: "fa-leaf" },
  lacteos:     { label: "Lácteos",               icon: "fa-cheese" },
  moluscos:    { label: "Moluscos",              icon: "fa-water" },
  apio:        { label: "Apio",                  icon: "fa-carrot" },
  mostaza:     { label: "Mostaza",               icon: "fa-bottle-droplet" },
  sesamo:      { label: "Semillas de sésamo",    icon: "fa-seedling" },
  altramucos:  { label: "Altramucos",            icon: "fa-feather" },
  sulfitos:    { label: "Sulfitos",              icon: "fa-wine-bottle" }
};

/* Carta */
const CARTA = [
  {
    id: "pizzas",
    nombre: "Pizzas",
    icono: "fa-pizza-slice",
    platos: [
      { nombre: "Jamón York y Queso", precio: 6, alergenos: ["gluten", "lacteos"] },
      { nombre: "4 Quesos", precio: 6, alergenos: ["gluten", "lacteos"] },
      { nombre: "Atún y Bacon", precio: 6, alergenos: ["gluten", "pescado"] },
      { nombre: "Gamba con Alioli", precio: 10, alergenos: ["gluten", "crustaceos", "huevo"] },
      { nombre: "Kebab", precio: 10, alergenos: ["gluten", "mostaza", "sesamo"] },
      { nombre: "Barbacoa", precio: 10, alergenos: ["gluten", "lacteos"] }
    ]
  },
  {
    id: "montaditos",
    nombre: "Montaditos",
    icono: "fa-cookie-bite",
    platos: [
      { nombre: "Gamba Alioli", precio: 3.5, alergenos: ["gluten", "crustaceos", "huevo"] },
      { nombre: "Lomo", precio: 2.5, alergenos: ["gluten"] },
      { nombre: "Piripi", precio: 4, alergenos: ["gluten", "lacteos"] },
      { nombre: "Jamón y Tomate", precio: 2, alergenos: ["gluten"] },
      { nombre: "Pollo con Alioli", precio: 2.5, alergenos: ["gluten", "huevo"] },
      { nombre: "Carne Mechá", precio: 2.5, alergenos: ["gluten"] },
      { nombre: "Mini Serranito", precio: 4, alergenos: ["gluten", "lacteos"] },
      { nombre: "Presa Ibérica", precio: 5, alergenos: ["gluten"] }
    ]
  },
  {
    id: "bocadillos",
    nombre: "Bocadillos",
    icono: "fa-hotdog",
    platos: [
      { nombre: "Lomo cerdo Super America", precio: 4, descripcion: "Jamón york, bacon, queso y verdura", alergenos: ["gluten", "lacteos"] },
      { nombre: "Pechuga de Pollo Super America", precio: 4, descripcion: "Jamón york, queso, bacon y verdura", alergenos: ["gluten", "lacteos"] },
      { nombre: "Pan Serranito", precio: 5, descripcion: "Lomo, pimiento, huevo y jamón", alergenos: ["gluten", "huevo"] },
      { nombre: "Pan Campero", precio: 4.5, descripcion: "Hamburguesa, jamón, queso, lechuga y tomate", alergenos: ["gluten", "lacteos"] },
      { nombre: "Pan Bresa", precio: 4.5, descripcion: "Huevo, bacon, queso, jamón york, lechuga y tomate", alergenos: ["gluten", "huevo", "lacteos"] },
      { nombre: "Pan Pechuga", precio: 4.5, descripcion: "Pechuga, jamón york, queso, lechuga y tomate", alergenos: ["gluten", "lacteos"] }
    ]
  },
  {
    id: "burguer",
    nombre: "Burguer",
    icono: "fa-burger",
    platos: [
      { nombre: "Simple", precio: 2, alergenos: ["gluten"] },
      { nombre: "Burguer con Queso", precio: 3.5, alergenos: ["gluten", "lacteos"] },
      { nombre: "Burguer Especial", precio: 4, alergenos: ["gluten", "lacteos"] },
      { nombre: "Burguer Super America", precio: 4.5, alergenos: ["gluten", "lacteos"] },
      { nombre: "Burguer Doble", precio: 3.5, alergenos: ["gluten", "lacteos"] },
      { nombre: "Doble Super America", precio: 5, alergenos: ["gluten", "lacteos"] },
      { nombre: "Chicken", precio: 2.5, alergenos: ["gluten", "huevo"] },
      { nombre: "Chicken Completa", precio: 3.5, alergenos: ["gluten", "huevo", "lacteos"] },
      { nombre: "Turi Burguer", precio: 8, alergenos: ["gluten", "lacteos", "huevo", "sesamo"] },
      {
        nombre: "Crea tu propia SMACH BURGUER",
        precio: 6,
        descripcion: "180 g de carne de ternera aliñada artesanalmente y pan brioche",
        destacado: true,
        alergenos: ["gluten", "lacteos", "huevo"],
        complementos: [
          { nombre: "Bacon", precio: 1, alergenos: [] },
          { nombre: "Cheddar", precio: 1, alergenos: ["lacteos"] },
          { nombre: "Gouda", precio: 1, alergenos: ["lacteos"] },
          { nombre: "Huevo", precio: 1, alergenos: ["huevo"] },
          { nombre: "Verdura", precio: 1, alergenos: [] }
        ]
      }
    ]
  },
  {
    id: "varios",
    nombre: "Varios",
    icono: "fa-plate-wheat",
    platos: [
      { nombre: "Capsalon", precios: [{ tamano: "MED", precio: 5 }, { tamano: "GRAND", precio: 7 }], alergenos: ["gluten", "lacteos"] },
      { nombre: "Perrito Caliente", precio: 2, alergenos: ["gluten", "mostaza", "sulfitos"] },
      { nombre: "Salchipapas", precio: 4, descripcion: "Salchichas con patatas", alergenos: ["mostaza"] },
      { nombre: "Huevo a la Americana", precio: 2.5, alergenos: ["huevo"] },
      { nombre: "Sándwich", precio: 1.5, alergenos: ["gluten", "mostaza"] },
      { nombre: "Sándwich Vegetal", precio: 2, alergenos: ["gluten"] },
      { nombre: "Tacos", precio: 6, alergenos: ["gluten", "mostaza"] }
    ]
  },
  {
    id: "bebidas",
    nombre: "Bebidas",
    icono: "fa-glass-water",
    subcategorias: [
      {
        nombre: null,
        platos: [
          { nombre: "Coca-Cola", precio: 1.5, alergenos: [] },
          { nombre: "Coca-Cola Zero", precio: 1.5, alergenos: [] },
          { nombre: "Fanta Limón", precio: 1.5, alergenos: [] },
          { nombre: "Fanta Naranja", precio: 1.5, alergenos: [] },
          { nombre: "Nestea", precio: 1.5, alergenos: [] },
          { nombre: "Aquarius", precio: 1.5, alergenos: [] },
          { nombre: "Agua Pequeña", precio: 1, alergenos: [] },
          { nombre: "Agua Grande", precio: 1.5, alergenos: [] },
          { nombre: "Zumo de Piña", precio: 1.5, alergenos: [] },
          { nombre: "Zumo de Melocotón", precio: 1.5, alergenos: [] },
          { nombre: "Biofrutas Tropical", precio: 1.5, alergenos: [] },
          { nombre: "Biofrutas Pacífico", precio: 1.5, alergenos: [] },
          { nombre: "Batido (Fresa, Vainilla o Chocolate)", precio: 1.5, alergenos: ["lacteos"] }
        ]
      },
      {
        nombre: "Cervezas",
        icono: "fa-beer",
        platos: [
          { nombre: "Tercio de Cerveza", precio: 2, alergenos: ["gluten"] },
          { nombre: "Caña", precio: 1.5, alergenos: ["gluten"] },
          { nombre: "Tubo de Cerveza", precio: 1.5, alergenos: ["gluten"] },
          { nombre: "Copa de Cerveza", precio: 2, alergenos: ["gluten"] },
          { nombre: "Cubatas", precio: 5, alergenos: ["gluten"] }
        ]
      }
    ]
  },
  {
    id: "complementos",
    nombre: "Complementos",
    icono: "fa-bacon",
    platos: [
      { nombre: "Patatas Foster", precio: 3.5, alergenos: ["lacteos"] },
      { nombre: "Patatas Fritas", precio: 2, alergenos: [] },
      { nombre: "Patatas Gajo", precio: 3.5, alergenos: [] },
      { nombre: "Patatas Bravas", precio: 3.5, alergenos: [] },
      { nombre: "Alitas (4 ud.)", precio: 3.5, alergenos: ["mostaza"] },
      { nombre: "Nuggets (6 ud.)", precio: 3, alergenos: ["gluten", "huevo"] },
      { nombre: "Tiras KFC", precio: 4, alergenos: ["gluten", "mostaza"] },
      { nombre: "Croquetas", precio: 4, alergenos: ["gluten", "lacteos"] }
    ]
  }
];
