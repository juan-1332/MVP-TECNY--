// Tecny++ — Tienda Virtual Interactiva (Vanilla JS puro)
// Carga data/inventario.json con fetch, async/await y try/catch + Carrito interactivo

const LOW_STOCK_THRESHOLD = 5;
const CART_STORAGE_KEY = "tecny_cart_v1";

// Mapa de fotografías locales y categoría por id_producto (sin alterar inventario.json)
const PRODUCT_MEDIA = {
  "LOG-001": { img: "img/mx-mouse.jpg", categoria: "Mouse" },
  "LOG-002": { img: "img/mouse-gamer.jpg", categoria: "Mouse" },
  "LOG-003": { img: "img/mouse-gamer.jpg", categoria: "Mouse" },
  "LOG-004": { img: "img/mouse-gamer.jpg", categoria: "Mouse" },
  "LOG-005": { img: "img/mouse-pebble.jpg", categoria: "Mouse" },
  "LOG-006": { img: "img/mx-mouse.jpg", categoria: "Mouse" },
  "LOG-007": { img: "img/teclado.jpg", categoria: "Teclados" },
  "LOG-008": { img: "img/teclado.jpg", categoria: "Teclados" },
  "LOG-009": { img: "img/teclado.jpg", categoria: "Combos" },
  "LOG-010": { img: "img/teclado.jpg", categoria: "Combos" },
  "LOG-011": { img: "img/combo-gamer.jpg", categoria: "Combos" },
  "LOG-012": { img: "img/audifonos.jpg", categoria: "Audio" },
  "LOG-013": { img: "img/audifonos.jpg", categoria: "Audio" },
  "LOG-014": { img: "img/audifonos.jpg", categoria: "Audio" },
  "LOG-015": { img: "img/webcam.jpg", categoria: "Webcam" },
};

const state = {
  productos: [],
  busqueda: "",
  proveedor: "todos",
  categoria: "Todas",
  orden: "default",
  carrito: cargarCarritoLocal(),
};

let toastTimer = null;

const formatCOP = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

function cargarCarritoLocal() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarCarritoLocal() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.carrito));
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

function getMediaInfo(idProducto) {
  return (
    PRODUCT_MEDIA[idProducto] || {
      img: "img/mx-mouse.jpg",
      categoria: "Tecnología",
    }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  initStore();
});

async function initStore() {
  const statusEl = document.getElementById("estado-tienda");
  const buscadorEl = document.getElementById("buscador");
  const proveedorEl = document.getElementById("filtro-proveedor");
  const ordenEl = document.getElementById("orden-productos");

  configurarEventosCarrito();

  try {
    const response = await fetch("data/inventario.json");
    if (!response.ok) {
      throw new Error(`No se pudo leer inventario.json (HTTP ${response.status})`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("El formato de inventario.json no es una lista válida.");
    }

    state.productos = data.map((item) => ({
      ...item,
      ...getMediaInfo(item.id_producto),
    }));
    statusEl.hidden = true;

    poblarCategorias(state.productos);
    poblarProveedores(proveedorEl, state.productos);
    renderCatalogo();
    renderCarrito();

    buscadorEl.addEventListener("input", (event) => {
      state.busqueda = event.target.value.trim().toLowerCase();
      renderCatalogo();
    });

    proveedorEl.addEventListener("change", (event) => {
      state.proveedor = event.target.value;
      renderCatalogo();
    });

    ordenEl.addEventListener("change", (event) => {
      state.orden = event.target.value;
      renderCatalogo();
    });
  } catch (error) {
    console.error("Error al inicializar la tienda Tecny++:", error);
    statusEl.hidden = false;
    statusEl.className = "status-banner status-banner--error";
    statusEl.textContent =
      "No fue posible cargar el catálogo. Abre el proyecto desde un servidor local (ej. Live Server) y verifica data/inventario.json.";
  }
}

function poblarCategorias(productos) {
  const tabsEl = document.getElementById("categorias-tabs");
  const categorias = ["Todas", ...new Set(productos.map((p) => p.categoria))];
  tabsEl.innerHTML = "";

  categorias.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      cat === state.categoria ? "category-tab category-tab--active" : "category-tab";
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.categoria = cat;
      poblarCategorias(state.productos);
      renderCatalogo();
    });
    tabsEl.appendChild(btn);
  });
}

function poblarProveedores(selectEl, productos) {
  const proveedoresUnicos = [...new Set(productos.map((item) => item.proveedor))];
  proveedoresUnicos.forEach((prov) => {
    const option = document.createElement("option");
    option.value = prov;
    option.textContent = prov;
    selectEl.appendChild(option);
  });
}

function obtenerProductosFiltrados() {
  const filtrados = state.productos.filter((item) => {
    const coincideTexto =
      !state.busqueda ||
      item.producto.toLowerCase().includes(state.busqueda) ||
      item.id_producto.toLowerCase().includes(state.busqueda) ||
      item.proveedor.toLowerCase().includes(state.busqueda) ||
      item.categoria.toLowerCase().includes(state.busqueda);

    const coincideProveedor =
      state.proveedor === "todos" || item.proveedor === state.proveedor;

    const coincideCategoria =
      state.categoria === "Todas" || item.categoria === state.categoria;

    return coincideTexto && coincideProveedor && coincideCategoria;
  });

  const copia = [...filtrados];
  if (state.orden === "precio-asc") {
    copia.sort((a, b) => a.valor_venta - b.valor_venta);
  } else if (state.orden === "precio-desc") {
    copia.sort((a, b) => b.valor_venta - a.valor_venta);
  } else if (state.orden === "stock-asc") {
    copia.sort((a, b) => a.cantidad_existente - b.cantidad_existente);
  }

  return copia;
}

function renderCatalogo() {
  const gridEl = document.getElementById("catalogo");
  const metaEl = document.getElementById("catalogo-meta");
  const productos = obtenerProductosFiltrados();

  gridEl.innerHTML = "";
  metaEl.textContent = `Mostrando ${productos.length} de ${state.productos.length} productos`;

  if (productos.length === 0) {
    const empty = document.createElement("div");
    empty.className = "status-banner";
    empty.textContent = "No se encontraron productos con los filtros seleccionados.";
    gridEl.appendChild(empty);
    return;
  }

  const maxStock = state.productos.reduce(
    (max, item) => Math.max(max, item.cantidad_existente),
    1
  );

  const fragment = document.createDocumentFragment();

  productos.forEach((item) => {
    const esStockBajo = item.cantidad_existente <= LOW_STOCK_THRESHOLD;
    const porcentajeStock = Math.min(
      100,
      Math.round((item.cantidad_existente / maxStock) * 100)
    );
    const enCarrito = state.carrito.find((c) => c.id_producto === item.id_producto);
    const cantEnCarrito = enCarrito ? enCarrito.cantidad : 0;
    const sinCupo = cantEnCarrito >= item.cantidad_existente;

    const card = document.createElement("article");
    card.className = esStockBajo ? "product-card product-card--low" : "product-card";

    // Imagen del producto + badges superpuestos
    const media = document.createElement("div");
    media.className = "product-media";

    const img = document.createElement("img");
    img.className = "product-media__img";
    img.src = item.img;
    img.alt = item.producto;
    img.loading = "lazy";

    const badgesOverlay = document.createElement("div");
    badgesOverlay.className = "product-media__badges";

    const catTag = document.createElement("span");
    catTag.className = "category-chip-tag";
    catTag.textContent = item.categoria;

    const badge = document.createElement("span");
    badge.className = esStockBajo ? "badge badge--low" : "badge badge--ok";
    badge.textContent = esStockBajo
      ? `Últimas ${item.cantidad_existente} uds.`
      : `Stock: ${item.cantidad_existente}`;

    badgesOverlay.append(catTag, badge);
    media.append(img, badgesOverlay);

    // Contenido de la tarjeta
    const content = document.createElement("div");
    content.className = "product-content";

    const top = document.createElement("div");
    top.className = "product-card__top";
    const idSpan = document.createElement("span");
    idSpan.className = "product-id";
    idSpan.textContent = item.id_producto;
    const provSpan = document.createElement("span");
    provSpan.className = "product-provider";
    provSpan.textContent = item.proveedor;
    top.append(idSpan, provSpan);

    const title = document.createElement("h2");
    title.className = "product-name";
    title.textContent = item.producto;

    // Barra visual de stock
    const meter = document.createElement("div");
    meter.className = "stock-meter";
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = esStockBajo
      ? "bar-fill bar-fill--orange-coral"
      : "bar-fill bar-fill--purple-pink";
    fill.style.width = `${Math.max(8, porcentajeStock)}%`;
    track.appendChild(fill);
    meter.appendChild(track);

    // Pie con precio y botón de agregar al carrito
    const footer = document.createElement("div");
    footer.className = "product-card__footer";

    const priceBlock = document.createElement("div");
    priceBlock.className = "price-block";

    const priceLabel = document.createElement("span");
    priceLabel.className = "price-label";
    priceLabel.textContent = "Precio";

    const priceVal = document.createElement("strong");
    priceVal.className = "price-value";
    priceVal.textContent = formatCOP(item.valor_venta);
    priceBlock.append(priceLabel, priceVal);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-add-cart";
    addBtn.disabled = sinCupo;
    addBtn.textContent = sinCupo
      ? "Máx. stock"
      : cantEnCarrito > 0
      ? `Agregar (${cantEnCarrito})`
      : "+ Agregar";
    addBtn.addEventListener("click", () => agregarAlCarrito(item));

    footer.append(priceBlock, addBtn);

    content.append(top, title, meter, footer);
    card.append(media, content);
    fragment.appendChild(card);
  });

  gridEl.appendChild(fragment);
}

// ============================================================================
// Lógica del Carrito de Compras
// ============================================================================
function configurarEventosCarrito() {
  const abrirBtn = document.getElementById("abrir-carrito");
  const cerrarBtn = document.getElementById("cerrar-carrito");
  const backdrop = document.getElementById("cart-backdrop");
  const vaciarBtn = document.getElementById("vaciar-carrito");
  const finalizarBtn = document.getElementById("finalizar-compra");

  abrirBtn.addEventListener("click", () => toggleDrawer(true));
  cerrarBtn.addEventListener("click", () => toggleDrawer(false));
  backdrop.addEventListener("click", () => toggleDrawer(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") toggleDrawer(false);
  });

  vaciarBtn.addEventListener("click", () => {
    if (state.carrito.length === 0) return;
    state.carrito = [];
    guardarCarritoLocal();
    renderCarrito();
    renderCatalogo();
    mostrarToast("Carrito vaciado.");
  });

  finalizarBtn.addEventListener("click", () => {
    if (state.carrito.length === 0) return;
    const total = state.carrito.reduce(
      (sum, item) => sum + item.valor_venta * item.cantidad,
      0
    );
    const ordenId = `TEC-${Math.floor(1000 + Math.random() * 9000)}`;
    state.carrito = [];
    guardarCarritoLocal();
    renderCarrito();
    renderCatalogo();
    toggleDrawer(false);
    mostrarToast(`¡Pedido ${ordenId} confirmado por ${formatCOP(total)}! Gracias por comprar en Tecny++.`);
  });
}

function toggleDrawer(abrir) {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  drawer.hidden = !abrir;
  backdrop.hidden = !abrir;
}

function agregarAlCarrito(producto) {
  const existente = state.carrito.find(
    (c) => c.id_producto === producto.id_producto
  );

  if (existente) {
    if (existente.cantidad >= producto.cantidad_existente) {
      mostrarToast("Alcanzaste el límite de stock disponible para este producto.");
      return;
    }
    existente.cantidad += 1;
  } else {
    state.carrito.push({
      id_producto: producto.id_producto,
      producto: producto.producto,
      valor_venta: producto.valor_venta,
      cantidad_existente: producto.cantidad_existente,
      img: producto.img,
      cantidad: 1,
    });
  }

  guardarCarritoLocal();
  renderCarrito();
  renderCatalogo();
  mostrarToast(`Agregado: ${producto.producto}`);
}

function actualizarCantidadCarrito(idProducto, delta) {
  const item = state.carrito.find((c) => c.id_producto === idProducto);
  if (!item) return;

  const nuevaCantidad = item.cantidad + delta;
  if (nuevaCantidad <= 0) {
    state.carrito = state.carrito.filter((c) => c.id_producto !== idProducto);
  } else if (nuevaCantidad <= item.cantidad_existente) {
    item.cantidad = nuevaCantidad;
  } else {
    mostrarToast("No hay más unidades disponibles en inventario.");
    return;
  }

  guardarCarritoLocal();
  renderCarrito();
  renderCatalogo();
}

function eliminarDelCarrito(idProducto) {
  state.carrito = state.carrito.filter((c) => c.id_producto !== idProducto);
  guardarCarritoLocal();
  renderCarrito();
  renderCatalogo();
}

function renderCarrito() {
  const itemsEl = document.getElementById("cart-items");
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("finalizar-compra");

  const totalUnidades = state.carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const totalPrecio = state.carrito.reduce(
    (sum, item) => sum + item.valor_venta * item.cantidad,
    0
  );

  countEl.textContent = String(totalUnidades);
  totalEl.textContent = formatCOP(totalPrecio);
  checkoutBtn.disabled = state.carrito.length === 0;

  itemsEl.innerHTML = "";

  if (state.carrito.length === 0) {
    const empty = document.createElement("div");
    empty.className = "status-banner";
    empty.textContent = "Tu carrito está vacío. Agrega productos del catálogo para comenzar.";
    itemsEl.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  state.carrito.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const thumb = document.createElement("img");
    thumb.className = "cart-item__thumb";
    thumb.src = item.img || getMediaInfo(item.id_producto).img;
    thumb.alt = item.producto;

    const info = document.createElement("div");
    info.className = "cart-item__info";

    const name = document.createElement("span");
    name.className = "cart-item__name";
    name.textContent = item.producto;

    const price = document.createElement("span");
    price.className = "cart-item__price";
    price.textContent = formatCOP(item.valor_venta * item.cantidad);

    const controls = document.createElement("div");
    controls.className = "cart-item__controls";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", `Quitar una unidad de ${item.producto}`);
    minusBtn.addEventListener("click", () =>
      actualizarCantidadCarrito(item.id_producto, -1)
    );

    const qty = document.createElement("span");
    qty.className = "qty-val";
    qty.textContent = String(item.cantidad);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", `Sumar una unidad de ${item.producto}`);
    plusBtn.addEventListener("click", () =>
      actualizarCantidadCarrito(item.id_producto, 1)
    );

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "cart-remove";
    removeBtn.textContent = "Quitar";
    removeBtn.addEventListener("click", () => eliminarDelCarrito(item.id_producto));

    controls.append(minusBtn, qty, plusBtn, removeBtn);
    info.append(name, price, controls);
    row.append(thumb, info);
    fragment.appendChild(row);
  });

  itemsEl.appendChild(fragment);
}

function mostrarToast(mensaje) {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = mensaje;
  toastEl.hidden = false;

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3000);
}
