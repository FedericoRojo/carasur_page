import type { Catalog } from "@/lib/cotizador/types";

/*
 * Datos de ejemplo que replican el prototipo original.
 * Cuando exista el panel de administración, estos registros van a vivir
 * en la base de datos y `getCotizadorCatalog()` los va a leer desde ahí.
 */

/** Foto provisoria compartida por todas las líneas hasta tener una propia para cada una. */
const LINE_PHOTO = "/casa.png";

/** Foto de prueba para ver cómo se renderizan las opciones con imagen en Personalización. */
const OPTION_PHOTO = "/casa.png";

export const seedCatalog: Catalog = {
  defaultLineId: "premium",

  lines: [
    {
      id: "essence",
      name: "Essence",
      pricePerDimension: 1050,
      photo: LINE_PHOTO,
      description: "Diseño funcional y eficiente, con configuraciones optimizadas y soluciones constructivas de alta calidad.",
      active: true,
    },
    {
      id: "select",
      name: "Select",
      pricePerDimension: 1250,
      photo: LINE_PHOTO,
      description:
        "Equilibrio entre diseño, confort y prestaciones, con mayor nivel de equipamiento y posibilades de personalización.",
      active: true,
    },
    {
      id: "premium",
      name: "Premium",
      pricePerDimension: 1500,
      photo: LINE_PHOTO,
      description: "Máximo estándar de calidad, diseño y confort, con terminaciones superiores, mayor nivel de detalle y soluciones arquitectónicas exclusivas.",
      active: true,
    },
  ],

  characteristics: [
    { id: "piso", title: "Piso", description: "Terminación de solados interiores.", active: true },
    { id: "aberturas", title: "Aberturas", description: "Carpintería exterior.", active: true },
    { id: "vidriado", title: "Vidriado", description: "Vidrios de las aberturas.", active: true },
    { id: "iluminacion", title: "Iluminación", description: "Iluminación arquitectónica.", active: true },
    { id: "aislacion", title: "Aislación", description: "Tabiquería y aislación.", active: true },
  ],

  options: [
    {
      id: "piso-ceramico",
      characteristicId: "piso",
      title: "Piso Cerámico",
      photo: OPTION_PHOTO,
      description: "Piso cerámico estándar.",
      active: true,
    },
    {
      id: "piso-porcelanato",
      characteristicId: "piso",
      title: "Piso Porcelanato",
      photo: OPTION_PHOTO,
      description: "Reemplaza el cerámico tradicional por porcelanato rectificado de gran formato.",
      active: true,
    },
    {
      id: "aberturas-blancas",
      characteristicId: "aberturas",
      title: "Aberturas blancas",
      description: "Aberturas de aluminio blancas.",
      active: true,
    },
    {
      id: "aberturas-negras",
      characteristicId: "aberturas",
      title: "Aberturas negras alta prestación",
      description: "Aberturas negras de alta prestación.",
      active: true,
    },
    {
      id: "vidrio-simple",
      characteristicId: "vidriado",
      title: "Vidrio simple 4mm",
      description: "Vidrio simple estándar.",
      active: true,
    },
    {
      id: "vidrio-dvh",
      characteristicId: "vidriado",
      title: "Doble Vidriado Hermético (DVH)",
      description: "Reemplaza el vidrio simple estándar mejorando la aislación acústica y térmica.",
      active: true,
    },
    {
      id: "iluminacion-estandar",
      characteristicId: "iluminacion",
      title: "Iluminación convencional",
      description: "Bocas de iluminación estándar.",
      active: true,
    },
    {
      id: "iluminacion-led",
      characteristicId: "iluminacion",
      title: "Tiras LED arquitectónicas",
      description: "Iluminación lineal indirecta empotrada en cielorrasos y bajo muebles.",
      active: true,
    },
    {
      id: "aislacion-estandar",
      characteristicId: "aislacion",
      title: "Aislación térmica estándar",
      description: "Aislación continua estándar.",
      active: true,
    },
    {
      id: "aislacion-reforzada",
      characteristicId: "aislacion",
      title: "Aislación termoacústica reforzada",
      description: "Tabiquería y aislación termoacústica reforzada.",
      active: true,
    },
  ],

  lineCharacteristics: [
    // Essence
    { lineId: "essence", includedOptionId: "piso-ceramico", showInCotizador: true },
    { lineId: "essence", includedOptionId: "aberturas-blancas", showInCotizador: false },
    { lineId: "essence", includedOptionId: "vidrio-simple", showInCotizador: true },
    { lineId: "essence", includedOptionId: "iluminacion-estandar", showInCotizador: true },
    { lineId: "essence", includedOptionId: "aislacion-estandar", showInCotizador: false },
    // Select
    { lineId: "select", includedOptionId: "piso-porcelanato", showInCotizador: false },
    { lineId: "select", includedOptionId: "aberturas-blancas", showInCotizador: false },
    { lineId: "select", includedOptionId: "vidrio-dvh", showInCotizador: false },
    { lineId: "select", includedOptionId: "iluminacion-estandar", showInCotizador: true },
    { lineId: "select", includedOptionId: "aislacion-reforzada", showInCotizador: false },
    // Premium
    { lineId: "premium", includedOptionId: "piso-porcelanato", showInCotizador: false },
    { lineId: "premium", includedOptionId: "aberturas-negras", showInCotizador: false },
    { lineId: "premium", includedOptionId: "vidrio-dvh", showInCotizador: false },
    { lineId: "premium", includedOptionId: "iluminacion-led", showInCotizador: false },
    { lineId: "premium", includedOptionId: "aislacion-reforzada", showInCotizador: false },
  ],

  extras: [
    {
      id: "salamandra",
      title: "Salamandra de alto rendimiento",
      description:
        "Salamandra conectada e instalada con conducto enlosado de ventilación y tiraje superior completo.",
      price: 3000,
      priceType: "fixed",
      active: true,
    },
    {
      id: "deck",
      title: "Deck exterior",
      description: "Expansión de superficie descubierta en madera tratada/WPC.",
      price: 150,
      priceType: "per_m2",
      active: true,
    },
    {
      id: "deck-pergola",
      title: "Deck + Pérgola",
      description: "Expansión de superficie semi-cubierta en madera tratada/WPC con pérgola.",
      price: 250,
      priceType: "per_m2",
      active: true,
    },
    {
      id: "calefaccion",
      title: "Sistema de calefacción eléctrica con radiadores",
      description:
        "Circuito independiente de radiadores eléctricos para acondicionamiento invernal homogéneo.",
      price: 8000,
      priceType: "fixed",
      active: true,
    },
  ],

  lineExtras: [{ lineId: "premium", extraId: "calefaccion" }],

  surfaceConfig: { id: "default", minValue: 20, increment: 10 },
};
