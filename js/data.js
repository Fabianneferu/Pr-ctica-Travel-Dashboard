/**
 * data.js — TravelDashboard
 * Array de destinos con toda la información estática de la aplicación.
 * Cada objeto representa un destino turístico con los campos:
 *   id, ciudad, pais, precio (€/persona), imagen (URL pública Unsplash),
 *   descripcion, estrellas (1–5), categoria, plazas
 */

const destinos = [
  {
    id: 1,
    ciudad: "Santorini",
    pais: "Grecia",
    precio: 1290,
    imagen: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80",
    descripcion: "Islas volcánicas con casas blancas y cúpulas azules sobre el mar Egeo. Puestas de sol legendarias en Oia, vinos de uva Assyrtiko y playas de arena negra.",
    estrellas: 5,
    categoria: "playa",
    plazas: 8
  },
  {
    id: 2,
    ciudad: "Kioto",
    pais: "Japón",
    precio: 2150,
    imagen: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80",
    descripcion: "Capital cultural de Japón con más de 1600 templos budistas y 400 santuarios sintoístas. Geishas en Gion, jardines zen y la ruta de los mil torii en Fushimi Inari.",
    estrellas: 5,
    categoria: "cultural",
    plazas: 12
  },
  {
    id: 3,
    ciudad: "Torres del Paine",
    pais: "Chile",
    precio: 1870,
    imagen: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80",
    descripcion: "Parque Nacional en la Patagonia chilena con glaciares azul turquesa, montañas graníticas imponentes y fauna salvaje única: pumas, cóndores y guanacos.",
    estrellas: 5,
    categoria: "aventura",
    plazas: 6
  },
  {
    id: 4,
    ciudad: "Marrakech",
    pais: "Marruecos",
    precio: 680,
    imagen: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80",
    descripcion: "La ciudad roja. Laberintos de la medina, zoco de las tenerías, palacio de Bahía y la hipnótica plaza Djemaa el-Fna con encantadores de serpientes y narradores.",
    estrellas: 4,
    categoria: "cultural",
    plazas: 15
  },
  {
    id: 5,
    ciudad: "Reykjavik",
    pais: "Islandia",
    precio: 1540,
    imagen: "https://images.unsplash.com/photo-1531168556467-80aace0d0144?w=800&q=80",
    descripcion: "Capital más septentrional del mundo. Auroras boreales en invierno, géiseres y cascadas todo el año. La laguna geotermal Azul y las playas de arena negra son imprescindibles.",
    estrellas: 5,
    categoria: "aventura",
    plazas: 10
  },
  {
    id: 6,
    ciudad: "Bali",
    pais: "Indonesia",
    precio: 950,
    imagen: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    descripcion: "Isla de los dioses. Arrozales en terrazas de Tegallalang, templos flotantes en el lago Bratan, junglas de monos sagrados y surf de clase mundial en Uluwatu.",
    estrellas: 4,
    categoria: "playa",
    plazas: 20
  },
  {
    id: 7,
    ciudad: "Chamonix",
    pais: "Francia",
    precio: 1380,
    imagen: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80",
    descripcion: "Capital mundial del alpinismo a los pies del Mont Blanc. Esquí de alta montaña, senderismo por glaciares, el teleférico del Aiguille du Midi y vistas a 3842 metros.",
    estrellas: 4,
    categoria: "montaña",
    plazas: 9
  },
  {
    id: 8,
    ciudad: "Cartagena",
    pais: "Colombia",
    precio: 790,
    imagen: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    descripcion: "Ciudad amurallada del Caribe colonial con casas de colores, balcones floridos y música vallenata. Ciudad Vieja Patrimonio UNESCO e islas del Rosario con snorkel cristalino.",
    estrellas: 4,
    categoria: "cultural",
    plazas: 14
  },
  {
    id: 9,
    ciudad: "Dubrovnik",
    pais: "Croacia",
    precio: 1120,
    imagen: "https://images.unsplash.com/photo-1555990793-da11153b2473?w=800&q=80",
    descripcion: "La perla del Adriático. Murallas medievales con vistas al mar, calles de mármol de la Stradun, kayak entre las islas Elaphiti y excursiones a la isla Lokrum.",
    estrellas: 4,
    categoria: "ciudad",
    plazas: 11
  },
  {
    id: 10,
    ciudad: "Lofoten",
    pais: "Noruega",
    precio: 1680,
    imagen: "https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80",
    descripcion: "Archipiélago ártico de fiordos dramáticos, aldeas de pescadores en rorbuer rojos, playas de arena blanca y cielos sin noche en verano. Pesca del bacalao milenaria.",
    estrellas: 5,
    categoria: "montaña",
    plazas: 7
  },
  {
    id: 11,
    ciudad: "Seúl",
    pais: "Corea del Sur",
    precio: 1260,
    imagen: "https://images.unsplash.com/photo-1540202404-a2f29016b523?w=800&q=80",
    descripcion: "Metrópolis futurista donde coexisten palacios de la dinastía Joseon y rascacielos de cristal. Street food de Myeongdong, K-beauty, hanok de Bukchon y la montaña Bukhansan.",
    estrellas: 4,
    categoria: "ciudad",
    plazas: 18
  },
  {
    id: 12,
    ciudad: "Zanzibar",
    pais: "Tanzania",
    precio: 1090,
    imagen: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=80",
    descripcion: "Isla de las especias en el Índico. Aguas turquesas con delfines, Stone Town patrimonio árabe-swahili, plantaciones de clavo y canela, y dhows al atardecer de naranja.",
    estrellas: 4,
    categoria: "playa",
    plazas: 13
  }
];
