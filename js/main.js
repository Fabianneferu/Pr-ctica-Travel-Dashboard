/**
 * main.js — TravelDashboard
 * Toda la lógica de la aplicación:
 *   - Renderizado de tarjetas
 *   - Búsqueda en tiempo real
 *   - Filtros (categoría, precio, estrellas)
 *   - Estadísticas dinámicas
 *   - Modal de detalle
 *   - Dark/Light mode con persistencia en localStorage
 *   - Menú hamburguesa para móvil
 *   - Año en footer
 */

/* =====================================================================
   SELECTORES DEL DOM
   Se obtienen una vez al inicio para no repetir querySelector
===================================================================== */
const cardsGrid       = document.getElementById('cardsGrid');
const noResults       = document.getElementById('noResults');
const resultsCount    = document.getElementById('resultsCount');

// Filtros
const searchInput     = document.getElementById('searchInput');
const filterCategoria = document.getElementById('filterCategoria');
const filterPrecioMin = document.getElementById('filterPrecioMin');
const filterPrecioMax = document.getElementById('filterPrecioMax');
const filterEstrellas = document.getElementById('filterEstrellas');
const resetFilters    = document.getElementById('resetFilters');

// Estadísticas
const statTotalVal    = document.getElementById('statTotalVal');
const statBaratoVal   = document.getElementById('statBaratoVal');
const statTopVal      = document.getElementById('statTopVal');
const statPlayaVal    = document.getElementById('statPlayaVal');
const statCulturalVal = document.getElementById('statCulturalVal');

// Modal
const modalOverlay    = document.getElementById('modalOverlay');
const modalClose      = document.getElementById('modalClose');
const modalImage      = document.getElementById('modalImage');
const modalCategoria  = document.getElementById('modalCategoria');
const modalTitle      = document.getElementById('modalTitle');
const modalPais       = document.getElementById('modalPais');
const modalPrecio     = document.getElementById('modalPrecio');
const modalStars      = document.getElementById('modalStars');
const modalDesc       = document.getElementById('modalDesc');
const modalPlazas     = document.getElementById('modalPlazas');
const modalLocation   = document.getElementById('modalLocation');
const modalReservar   = document.getElementById('modalReservar');

// Dark mode
const themeToggle     = document.getElementById('themeToggle');
const themeIcon       = document.getElementById('themeIcon');

// Sidebar / hamburguesa
const sidebar         = document.getElementById('sidebar');
const sidebarOverlay  = document.getElementById('sidebarOverlay');
const hamburgerBtn    = document.getElementById('hamburgerBtn');

// Footer
const footerYear      = document.getElementById('footerYear');

/* =====================================================================
   ESTADO GLOBAL de la aplicación
===================================================================== */
let destinoActual = null; // El destino que está abierto en el modal

/* =====================================================================
   UTILIDADES
===================================================================== */

/**
 * Genera la cadena de estrellas (★/☆) según el número
 * @param {number} num - Número de estrellas (1–5)
 * @returns {string} - Cadena HTML de estrellas
 */
function renderEstrellas(num) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += i <= num ? '★' : '☆';
  }
  return html;
}

/**
 * Capitaliza la primera letra de un string
 */
function capitalizar(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Formatea un número como precio en euros
 */
function formatPrecio(precio) {
  return precio.toLocaleString('es-ES') + ' €';
}

/**
 * Devuelve el emoji correspondiente a cada categoría
 */
function emojiCategoria(categoria) {
  const emojis = {
    playa: '🏖',
    montaña: '⛰',
    cultural: '🏛',
    aventura: '🧗',
    ciudad: '🏙'
  };
  return emojis[categoria] || '📍';
}

/* =====================================================================
   RENDERIZADO DE TARJETAS
===================================================================== */

/**
 * Crea el elemento HTML de una tarjeta de destino.
 * Utiliza una función generadora para evitar código repetido.
 * @param {Object} destino - Objeto destino del array data.js
 * @returns {HTMLElement} - Elemento <article> de la tarjeta
 */
function crearTarjeta(destino) {
  const article = document.createElement('article');
  article.className = 'card';
  article.setAttribute('role', 'button');
  article.setAttribute('tabindex', '0');
  article.setAttribute('aria-label', `Ver detalles de ${destino.ciudad}, ${destino.pais}`);

  article.innerHTML = `
    <div class="card__image-wrap">
      <img
        src="${destino.imagen}"
        alt="Fotografía de ${destino.ciudad}, ${destino.pais}"
        class="card__image"
        loading="lazy"
      />
      <span class="card__badge">${emojiCategoria(destino.categoria)} ${capitalizar(destino.categoria)}</span>
      <span class="card__plazas">${destino.plazas} plazas</span>
    </div>
    <div class="card__body">
      <h3 class="card__title">${destino.ciudad}</h3>
      <p class="card__pais">📍 ${destino.pais}</p>
      <div class="card__stars" aria-label="${destino.estrellas} de 5 estrellas">${renderEstrellas(destino.estrellas)}</div>
    </div>
    <div class="card__footer">
      <div>
        <span class="card__precio">${formatPrecio(destino.precio)}</span>
        <span class="card__precio-label">por persona</span>
      </div>
      <button class="card__btn" aria-label="Ver detalles de ${destino.ciudad}">
        Ver detalles
      </button>
    </div>
  `;

  // Evento clic en la tarjeta → abrir modal
  article.addEventListener('click', () => abrirModal(destino));

  // Accesibilidad: abrir con Enter o Espacio (la tarjeta actúa como botón)
  article.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrirModal(destino);
    }
  });

  return article;
}

/**
 * Renderiza en el DOM el array de destinos filtrado.
 * Gestiona también el mensaje de "sin resultados".
 * @param {Array} lista - Array de objetos destino a mostrar
 */
function renderizarTarjetas(lista) {
  // Limpiar grid actual
  cardsGrid.innerHTML = '';

  if (lista.length === 0) {
    noResults.hidden = false;
    resultsCount.textContent = 'Sin resultados para los filtros aplicados.';
    return;
  }

  noResults.hidden = true;
  resultsCount.textContent = `${lista.length} destino${lista.length !== 1 ? 's' : ''} encontrado${lista.length !== 1 ? 's' : ''}.`;

  // Crear y añadir cada tarjeta con delay en animación
  lista.forEach((destino, index) => {
    const tarjeta = crearTarjeta(destino);
    tarjeta.style.animationDelay = `${index * 0.05}s`;
    cardsGrid.appendChild(tarjeta);
  });
}

/* =====================================================================
   FILTRADO Y BÚSQUEDA
===================================================================== */

/**
 * Lee todos los filtros activos y devuelve el array filtrado.
 * @returns {Array} - Array de destinos que cumplen los filtros
 */
function obtenerDestinosFiltrados() {
  const textoBusqueda = searchInput.value.trim().toLowerCase();
  const categoria     = filterCategoria.value;
  const precioMin     = parseFloat(filterPrecioMin.value) || 0;
  const precioMax     = parseFloat(filterPrecioMax.value) || Infinity;
  const estrellasMín  = parseInt(filterEstrellas.value) || 0;

  return destinos.filter(dest => {
    // Filtro de texto (ciudad o país)
    const coincideTexto =
      dest.ciudad.toLowerCase().includes(textoBusqueda) ||
      dest.pais.toLowerCase().includes(textoBusqueda);

    // Filtro de categoría
    const coincideCategoria = categoria === '' || dest.categoria === categoria;

    // Filtro de precio
    const coincidePrecio = dest.precio >= precioMin && dest.precio <= precioMax;

    // Filtro de estrellas
    const coincideEstrellas = dest.estrellas >= estrellasMín;

    return coincideTexto && coincideCategoria && coincidePrecio && coincideEstrellas;
  });
}

/**
 * Función principal que aplica filtros, re-renderiza tarjetas
 * y actualiza las estadísticas.
 */
function aplicarFiltros() {
  const filtrados = obtenerDestinosFiltrados();
  renderizarTarjetas(filtrados);
  actualizarEstadisticas(filtrados);
}

/* =====================================================================
   ESTADÍSTICAS
===================================================================== */

/**
 * Calcula y muestra las estadísticas según el array recibido.
 * Se llama cada vez que cambian los filtros.
 * @param {Array} lista - Array de destinos actualmente visibles
 */
function actualizarEstadisticas(lista) {
  // Total
  statTotalVal.textContent = lista.length;

  if (lista.length === 0) {
    statBaratoVal.textContent = '–';
    statTopVal.textContent    = '–';
    statPlayaVal.textContent  = '–';
    statCulturalVal.textContent = '–';
    return;
  }

  // Más barato
  const masBarato = lista.reduce((prev, curr) => curr.precio < prev.precio ? curr : prev);
  statBaratoVal.textContent = `${masBarato.ciudad} (${formatPrecio(masBarato.precio)})`;

  // Mejor valorado (mayor estrellas; en empate, mayor precio como criterio secundario)
  const mejorValorado = lista.reduce((prev, curr) =>
    curr.estrellas > prev.estrellas ||
    (curr.estrellas === prev.estrellas && curr.precio > prev.precio)
      ? curr : prev
  );
  statTopVal.textContent = `${mejorValorado.ciudad} (${renderEstrellas(mejorValorado.estrellas)})`;

  // Por categoría (playa y cultural)
  const playas    = lista.filter(d => d.categoria === 'playa').length;
  const culturales = lista.filter(d => d.categoria === 'cultural').length;
  statPlayaVal.textContent   = playas;
  statCulturalVal.textContent = culturales;
}

/* =====================================================================
   MODAL
===================================================================== */

/**
 * Abre el modal con los datos del destino seleccionado.
 * @param {Object} destino - Objeto destino
 */
function abrirModal(destino) {
  destinoActual = destino;

  // Rellenar contenido del modal
  modalImage.src              = destino.imagen;
  modalImage.alt              = `Fotografía de ${destino.ciudad}, ${destino.pais}`;
  modalCategoria.textContent  = `${emojiCategoria(destino.categoria)} ${capitalizar(destino.categoria)}`;
  modalTitle.textContent      = destino.ciudad;
  modalPais.textContent       = `📍 ${destino.pais}`;
  modalPrecio.textContent     = formatPrecio(destino.precio);
  modalStars.textContent      = renderEstrellas(destino.estrellas);
  modalStars.setAttribute('aria-label', `${destino.estrellas} de 5 estrellas`);
  modalDesc.textContent       = destino.descripcion;
  modalPlazas.textContent     = destino.plazas;
  modalLocation.textContent   = `${destino.ciudad}, ${destino.pais}`;

  // Mostrar modal
  modalOverlay.hidden = false;
  document.body.style.overflow = 'hidden'; // Bloquear scroll del fondo

  // Poner foco en el botón de cerrar (accesibilidad)
  setTimeout(() => modalClose.focus(), 50);
}

/**
 * Cierra el modal y restaura el scroll.
 */
function cerrarModal() {
  modalOverlay.hidden = true;
  document.body.style.overflow = '';
  destinoActual = null;
}

// Botón cerrar (×)
modalClose.addEventListener('click', cerrarModal);

// Cerrar al hacer clic en el overlay (fuera del modal)
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) cerrarModal();
});

// Cerrar con tecla ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalOverlay.hidden) {
    cerrarModal();
  }
});

// Botón "Reservar ahora" (demo)
modalReservar.addEventListener('click', () => {
  if (destinoActual) {
    alert(`¡Reserva iniciada para ${destinoActual.ciudad}!\n\nEn una app real, aquí se abriría el formulario de reserva.`);
  }
});

/* =====================================================================
   DARK / LIGHT MODE
===================================================================== */

/**
 * Aplica el tema indicado y guarda la preferencia en localStorage.
 * @param {string} tema - 'dark' o 'light'
 */
function aplicarTema(tema) {
  if (tema === 'dark') {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    themeIcon.textContent = '☀️';
    themeToggle.setAttribute('aria-label', 'Cambiar a modo claro');
  } else {
    document.body.classList.remove('dark-mode');
    document.body.classList.add('light-mode');
    themeIcon.textContent = '🌙';
    themeToggle.setAttribute('aria-label', 'Cambiar a modo oscuro');
  }
  localStorage.setItem('travelDashboardTema', tema);
}

// Toggle al hacer clic
themeToggle.addEventListener('click', () => {
  const esDark = document.body.classList.contains('dark-mode');
  aplicarTema(esDark ? 'light' : 'dark');
});

/* =====================================================================
   MENÚ HAMBURGUESA (MÓVIL)
===================================================================== */

/**
 * Abre o cierra el sidebar en pantallas pequeñas.
 */
function toggleSidebar() {
  const estaAbierto = sidebar.classList.contains('open');

  if (estaAbierto) {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    hamburgerBtn.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  } else {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
    hamburgerBtn.classList.add('open');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
  }
}

hamburgerBtn.addEventListener('click', toggleSidebar);

// Cerrar sidebar al hacer clic en el overlay
sidebarOverlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
  hamburgerBtn.classList.remove('open');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
});

// Cerrar sidebar al hacer clic en un enlace del menú (navegación en móvil)
document.querySelectorAll('.sidebar__link').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('open');
      sidebarOverlay.classList.remove('active');
      hamburgerBtn.classList.remove('open');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
    }
  });
});

/* =====================================================================
   EVENTOS DE FILTROS
   Todos los filtros llaman a aplicarFiltros() → re-renderizado reactivo
===================================================================== */

// Búsqueda en tiempo real (al escribir)
searchInput.addEventListener('input', aplicarFiltros);

// Select de categoría
filterCategoria.addEventListener('change', aplicarFiltros);

// Inputs de precio
filterPrecioMin.addEventListener('input', aplicarFiltros);
filterPrecioMax.addEventListener('input', aplicarFiltros);

// Select de estrellas mínimas
filterEstrellas.addEventListener('change', aplicarFiltros);

// Botón reset: limpia todos los campos y vuelve a renderizar
resetFilters.addEventListener('click', () => {
  searchInput.value        = '';
  filterCategoria.value    = '';
  filterPrecioMin.value    = '';
  filterPrecioMax.value    = '';
  filterEstrellas.value    = '0';
  aplicarFiltros();
});

/* =====================================================================
   INICIALIZACIÓN
   Se ejecuta cuando el DOM está listo
===================================================================== */

/**
 * Función de arranque principal.
 * Aplica tema guardado, renderiza tarjetas y estadísticas iniciales,
 * y rellena el año del footer.
 */
function init() {
  // 1. Aplicar tema guardado (o por defecto 'light')
  const temaGuardado = localStorage.getItem('travelDashboardTema') || 'light';
  aplicarTema(temaGuardado);

  // 2. Renderizar todas las tarjetas sin filtros
  aplicarFiltros();

  // 3. Año actual en el footer
  footerYear.textContent = new Date().getFullYear();
}

// Ejecutar init cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', init);
