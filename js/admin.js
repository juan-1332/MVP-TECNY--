// Tecny++ — Dashboard Administrativo (Vanilla JS puro)
// Carga data/inventario.json y data/ventas.json con fetch, async/await y try/catch
// Calcula métricas, anillos visuales, Top 5 interactivo, alertas, proyección y barras DOM usando reduce() y sort()

const LOW_STOCK_THRESHOLD = 5;
const DAYS_IN_MONTH = 30;
const DAYS_IN_WEEK = 7;

const PRODUCT_THUMBS = {
  "LOG-001": "img/mx-mouse.jpg",
  "LOG-002": "img/mouse-gamer.jpg",
  "LOG-003": "img/mouse-gamer.jpg",
  "LOG-004": "img/mouse-gamer.jpg",
  "LOG-005": "img/mouse-pebble.jpg",
  "LOG-006": "img/mx-mouse.jpg",
  "LOG-007": "img/teclado.jpg",
  "LOG-008": "img/teclado.jpg",
  "LOG-009": "img/teclado.jpg",
  "LOG-010": "img/teclado.jpg",
  "LOG-011": "img/combo-gamer.jpg",
  "LOG-012": "img/audifonos.jpg",
  "LOG-013": "img/audifonos.jpg",
  "LOG-014": "img/audifonos.jpg",
  "LOG-015": "img/webcam.jpg",
};

let productosAnalizadosCache = [];
let metricaTop5Activa = "ingresos";

const formatCOP = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

const formatNumber = (valor, decimals = 0) =>
  new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(valor);

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
});

async function initDashboard() {
  const statusEl = document.getElementById("estado-admin");
  const buscadorEl = document.getElementById("buscador-admin");
  const top5TabsEl = document.getElementById("top5-tabs");

  try {
    const [invRes, ventasRes] = await Promise.all([
      fetch("data/inventario.json"),
      fetch("data/ventas.json"),
    ]);

    if (!invRes.ok || !ventasRes.ok) {
      throw new Error(
        `Error HTTP al cargar datos (inventario: ${invRes.status}, ventas: ${ventasRes.status})`
      );
    }

    const [inventario, ventas] = await Promise.all([
      invRes.json(),
      ventasRes.json(),
    ]);

    if (!Array.isArray(inventario) || !Array.isArray(ventas)) {
      throw new Error("Los archivos JSON deben contener arreglos válidos.");
    }

    statusEl.hidden = true;

    const analisis = cruzarDatos(inventario, ventas);
    productosAnalizadosCache = analisis.porProducto;

    renderKPIs(analisis.kpis);
    renderGauges(analisis.kpis, analisis.porProducto);
    renderTop5(analisis.porProducto, metricaTop5Activa);
    renderVerticalChart(analisis.porProducto);
    renderAlertasStock(analisis.porProducto);
    renderProyeccionResumen(analisis.kpis);
    renderProyeccionBarras(analisis.porProducto);
    renderTablaDetalle(analisis.porProducto);

    // Tabs interactivos del Top 5
    top5TabsEl.querySelectorAll(".seg-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        metricaTop5Activa = btn.dataset.metric;
        top5TabsEl
          .querySelectorAll(".seg-tab")
          .forEach((b) => b.classList.toggle("seg-tab--active", b === btn));
        renderTop5(productosAnalizadosCache, metricaTop5Activa);
      });
    });

    // Buscador global del dashboard (filtra proyección y tabla completa)
    buscadorEl.addEventListener("input", (event) => {
      const q = event.target.value.trim().toLowerCase();
      const filtrados = !q
        ? productosAnalizadosCache
        : productosAnalizadosCache.filter(
            (item) =>
              item.producto.toLowerCase().includes(q) ||
              item.id_producto.toLowerCase().includes(q) ||
              item.proveedor.toLowerCase().includes(q)
          );
      renderProyeccionBarras(filtrados);
      renderTablaDetalle(filtrados);
    });
  } catch (error) {
    console.error("Error al inicializar el dashboard Tecny++:", error);
    statusEl.hidden = false;
    statusEl.className = "status-banner status-banner--error";
    statusEl.textContent =
      "No se pudieron cargar los datos del dashboard. Abre el proyecto con un servidor local (ej. Live Server) y verifica data/inventario.json y data/ventas.json.";
  }
}

function cruzarDatos(inventario, ventas) {
  const invMap = inventario.reduce((acc, item) => {
    acc[item.id_producto] = item;
    return acc;
  }, {});

  const ventasPorId = ventas.reduce((acc, venta) => {
    const id = venta.id_producto;
    if (!acc[id]) {
      acc[id] = { transacciones: 0, unidades: 0, ingresos: 0 };
    }
    acc[id].transacciones += 1;
    acc[id].unidades += Number(venta.cantidad) || 0;
    acc[id].ingresos += Number(venta.total) || 0;
    return acc;
  }, {});

  const porProducto = inventario.map((prod) => {
    const resumen = ventasPorId[prod.id_producto] || {
      transacciones: 0,
      unidades: 0,
      ingresos: 0,
    };
    const costoTotal = resumen.unidades * prod.valor_compra;
    const utilidadBruta = resumen.ingresos - costoTotal;
    const margenPct =
      prod.valor_venta > 0
        ? ((prod.valor_venta - prod.valor_compra) / prod.valor_venta) * 100
        : 0;
    const demandaSemanal = (resumen.unidades / DAYS_IN_MONTH) * DAYS_IN_WEEK;
    const semanasCobertura =
      demandaSemanal > 0 ? prod.cantidad_existente / demandaSemanal : Infinity;

    return {
      ...prod,
      thumb: PRODUCT_THUMBS[prod.id_producto] || "img/mx-mouse.jpg",
      transacciones: resumen.transacciones,
      unidades_vendidas: resumen.unidades,
      ingresos: resumen.ingresos,
      costo_total: costoTotal,
      utilidad_bruta: utilidadBruta,
      margen_pct: margenPct,
      demanda_semanal: demandaSemanal,
      semanas_cobertura: semanasCobertura,
    };
  });

  const totales = ventas.reduce(
    (acc, venta) => {
      const prod = invMap[venta.id_producto];
      const costoUnit = prod ? prod.valor_compra : 0;
      acc.ventasTotales += Number(venta.total) || 0;
      acc.unidadesVendidas += Number(venta.cantidad) || 0;
      acc.costoTotal += (Number(venta.cantidad) || 0) * costoUnit;
      return acc;
    },
    { ventasTotales: 0, unidadesVendidas: 0, costoTotal: 0 }
  );

  const transacciones = ventas.length;
  const ticketPromedio = transacciones > 0 ? totales.ventasTotales / transacciones : 0;
  const utilidadBruta = totales.ventasTotales - totales.costoTotal;
  const margenGlobal =
    totales.ventasTotales > 0 ? (utilidadBruta / totales.ventasTotales) * 100 : 0;

  return {
    porProducto,
    kpis: {
      transacciones,
      ventasTotales: totales.ventasTotales,
      unidadesVendidas: totales.unidadesVendidas,
      ticketPromedio,
      utilidadBruta,
      margenGlobal,
    },
  };
}

function renderKPIs(kpis) {
  const container = document.getElementById("kpi-grid");
  container.innerHTML = "";

  const tarjetas = [
    {
      label: "Ventas Totales",
      value: formatCOP(kpis.ventasTotales),
      sub: `${kpis.transacciones} transacciones`,
      dot: "kpi-dot--pink",
    },
    {
      label: "Unidades Vendidas",
      value: formatNumber(kpis.unidadesVendidas),
      sub: `${formatNumber(kpis.unidadesVendidas / Math.max(1, kpis.transacciones), 2)} uds / venta`,
      dot: "kpi-dot--orange",
    },
    {
      label: "Ticket Promedio",
      value: formatCOP(kpis.ticketPromedio),
      sub: "Ingreso por compra",
      dot: "kpi-dot--purple",
    },
    {
      label: "Utilidad Bruta",
      value: formatCOP(kpis.utilidadBruta),
      sub: "Ingresos − costos",
      dot: "kpi-dot--magenta",
    },
    {
      label: "Margen Global",
      value: `${formatNumber(kpis.margenGlobal, 2)}%`,
      sub: "Rentabilidad bruta",
      dot: "kpi-dot--coral",
    },
  ];

  const fragment = document.createDocumentFragment();
  tarjetas.forEach((kpi) => {
    const card = document.createElement("article");
    card.className = "kpi-card";

    const label = document.createElement("div");
    label.className = "kpi-card__label";

    const dot = document.createElement("span");
    dot.className = `kpi-dot ${kpi.dot}`;
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = kpi.label;
    label.append(dot, text);

    const value = document.createElement("strong");
    value.className = "kpi-card__value";
    value.textContent = kpi.value;

    const sub = document.createElement("span");
    sub.className = "kpi-card__sub";
    sub.textContent = kpi.sub;

    card.append(label, value, sub);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

function renderGauges(kpis, productos) {
  const container = document.getElementById("gauges-grid");
  container.innerHTML = "";

  const top5Ingresos = [...productos]
    .sort((a, b) => b.ingresos - a.ingresos)
    .slice(0, 5)
    .reduce((sum, p) => sum + p.ingresos, 0);

  const pctTop5 =
    kpis.ventasTotales > 0 ? (top5Ingresos / kpis.ventasTotales) * 100 : 0;

  const ingOficina = productos
    .filter((p) => p.proveedor === "Logitech Colombia")
    .reduce((sum, p) => sum + p.ingresos, 0);
  const pctOficina =
    kpis.ventasTotales > 0 ? (ingOficina / kpis.ventasTotales) * 100 : 0;

  const saludables = productos.filter(
    (p) => p.cantidad_existente > LOW_STOCK_THRESHOLD
  ).length;
  const pctStockSano =
    productos.length > 0 ? (saludables / productos.length) * 100 : 0;

  const gauges = [
    {
      title: "Margen Bruto",
      sub: "Rentabilidad global",
      pct: kpis.margenGlobal,
      color: "#8b2cf5",
    },
    {
      title: "Peso Top 5",
      sub: "Concentración ingresos",
      pct: pctTop5,
      color: "#ff2e55",
    },
    {
      title: "Línea Oficina",
      sub: "Logitech Colombia",
      pct: pctOficina,
      color: "#d91eff",
    },
    {
      title: "Stock Saludable",
      sub: `${saludables} de ${productos.length} productos`,
      pct: pctStockSano,
      color: "#ff8c42",
    },
  ];

  const fragment = document.createDocumentFragment();

  gauges.forEach((g) => {
    const deg = Math.min(360, Math.max(0, (g.pct / 100) * 360));

    const card = document.createElement("div");
    card.className = "gauge-card";

    const ring = document.createElement("div");
    ring.className = "gauge-ring";
    ring.style.background = `conic-gradient(${g.color} 0deg ${deg}deg, #1f1140 ${deg}deg 360deg)`;

    const inner = document.createElement("div");
    inner.className = "gauge-ring__inner";
    inner.textContent = `${Math.round(g.pct)}%`;
    ring.appendChild(inner);

    const title = document.createElement("span");
    title.className = "gauge-title";
    title.textContent = g.title;

    const sub = document.createElement("span");
    sub.className = "gauge-sub";
    sub.textContent = g.sub;

    card.append(ring, title, sub);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

function renderTop5(productos, metric = "ingresos") {
  const container = document.getElementById("top5-ranking");
  container.innerHTML = "";

  const top5 = [...productos]
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, 5);

  const maxVal = top5.reduce((max, item) => Math.max(max, item[metric]), 1);
  const gradientes = [
    "bar-fill--pink-orange",
    "bar-fill--purple-pink",
    "bar-fill--orange-coral",
    "bar-fill--purple-pink",
    "bar-fill--pink-orange",
  ];

  const fragment = document.createDocumentFragment();

  top5.forEach((item, index) => {
    const pct = Math.round((item[metric] / maxVal) * 100);

    const row = document.createElement("div");
    row.className = "bar-item";

    const header = document.createElement("div");
    header.className = "bar-item__header";

    const title = document.createElement("span");
    title.className = "bar-item__title";
    const rank = document.createElement("span");
    rank.className = "bar-item__rank";
    rank.textContent = `#${index + 1}`;
    title.append(rank, document.createTextNode(item.producto));

    const val = document.createElement("span");
    val.className = "bar-item__value";
    val.textContent =
      metric === "unidades_vendidas"
        ? `${item.unidades_vendidas} uds`
        : formatCOP(item[metric]);

    header.append(title, val);

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = `bar-fill ${gradientes[index % gradientes.length]}`;
    fill.style.width = `${Math.max(6, pct)}%`;
    track.appendChild(fill);

    const meta = document.createElement("div");
    meta.className = "bar-item__meta";
    const metaLeft = document.createElement("span");
    metaLeft.textContent = `${item.id_producto} · ${item.unidades_vendidas} uds vendidas`;
    const metaRight = document.createElement("span");
    metaRight.textContent = `Utilidad: ${formatCOP(item.utilidad_bruta)} (${formatNumber(item.margen_pct, 1)}%)`;
    meta.append(metaLeft, metaRight);

    row.append(header, track, meta);
    fragment.appendChild(row);
  });

  container.appendChild(fragment);
}

function renderVerticalChart(productos) {
  const container = document.getElementById("grafico-barras");
  container.innerHTML = "";

  const top8 = [...productos]
    .sort((a, b) => b.utilidad_bruta - a.utilidad_bruta)
    .slice(0, 8);

  const maxUtil = top8.reduce((max, item) => Math.max(max, item.utilidad_bruta), 1);
  const clases = ["vchart-bar--pink", "vchart-bar--orange", "vchart-bar--purple"];

  const fragment = document.createDocumentFragment();

  top8.forEach((item, index) => {
    const heightPct = Math.max(8, Math.round((item.utilidad_bruta / maxUtil) * 100));
    const miles = Math.round(item.utilidad_bruta / 1000);

    const col = document.createElement("div");
    col.className = "vchart-col";
    col.title = `${item.producto}: ${formatCOP(item.utilidad_bruta)}`;

    const val = document.createElement("span");
    val.className = "vchart-val";
    val.textContent = `$${miles}k`;

    const barWrap = document.createElement("div");
    barWrap.className = "vchart-bar-wrap";

    const bar = document.createElement("div");
    bar.className = `vchart-bar ${clases[index % clases.length]}`;
    bar.style.height = `${heightPct}%`;
    barWrap.appendChild(bar);

    const label = document.createElement("span");
    label.className = "vchart-label";
    label.textContent = item.id_producto.replace("LOG-", "L");

    col.append(val, barWrap, label);
    fragment.appendChild(col);
  });

  container.appendChild(fragment);
}

function renderAlertasStock(productos) {
  const container = document.getElementById("alertas-stock");
  container.innerHTML = "";

  const alertas = [...productos]
    .filter((item) => item.cantidad_existente <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.cantidad_existente - b.cantidad_existente);

  if (alertas.length === 0) {
    const ok = document.createElement("div");
    ok.className = "status-banner";
    ok.textContent = "No hay productos con inventario bajo en este momento.";
    container.appendChild(ok);
    return;
  }

  const fragment = document.createDocumentFragment();

  alertas.forEach((item) => {
    const card = document.createElement("div");
    card.className = "alert-item";

    const top = document.createElement("div");
    top.className = "alert-item__top";

    const name = document.createElement("span");
    name.className = "alert-item__name";
    name.textContent = `${item.id_producto} — ${item.producto}`;

    const badge = document.createElement("span");
    badge.className = "badge badge--low";
    badge.textContent = `${item.cantidad_existente} uds`;

    top.append(name, badge);

    const meta = document.createElement("p");
    meta.className = "alert-item__meta";
    const coberturaTexto = Number.isFinite(item.semanas_cobertura)
      ? `${formatNumber(item.semanas_cobertura, 1)} sem. de cobertura`
      : "Sin demanda reciente";
    meta.textContent = `Proveedor: ${item.proveedor} · Ventas mes: ${item.unidades_vendidas} uds · ${coberturaTexto}`;

    card.append(top, meta);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

function renderProyeccionResumen(kpis) {
  const container = document.getElementById("proyeccion-resumen");
  container.innerHTML = "";

  const unidSem = (kpis.unidadesVendidas / DAYS_IN_MONTH) * DAYS_IN_WEEK;
  const ingSem = (kpis.ventasTotales / DAYS_IN_MONTH) * DAYS_IN_WEEK;
  const utilSem = (kpis.utilidadBruta / DAYS_IN_MONTH) * DAYS_IN_WEEK;

  const pills = [
    { label: "Unidades / sem", value: `~${formatNumber(unidSem, 1)}` },
    { label: "Ingresos / sem", value: formatCOP(ingSem) },
    { label: "Utilidad / sem", value: formatCOP(utilSem) },
  ];

  const fragment = document.createDocumentFragment();
  pills.forEach((pill) => {
    const box = document.createElement("div");
    box.className = "forecast-pill";

    const label = document.createElement("span");
    label.className = "forecast-pill__label";
    label.textContent = pill.label;

    const val = document.createElement("strong");
    val.className = "forecast-pill__value";
    val.textContent = pill.value;

    box.append(label, val);
    fragment.appendChild(box);
  });

  container.appendChild(fragment);
}

function renderProyeccionBarras(productos) {
  const container = document.getElementById("proyeccion-barras");
  container.innerHTML = "";

  if (productos.length === 0) {
    const empty = document.createElement("div");
    empty.className = "status-banner";
    empty.textContent = "Sin coincidencias en la proyección.";
    container.appendChild(empty);
    return;
  }

  const topDemanda = [...productos]
    .sort((a, b) => b.demanda_semanal - a.demanda_semanal)
    .slice(0, 6);

  const maxDemanda = topDemanda.reduce(
    (max, item) => Math.max(max, item.demanda_semanal),
    1
  );

  const fragment = document.createDocumentFragment();

  topDemanda.forEach((item) => {
    const pct = Math.round((item.demanda_semanal / maxDemanda) * 100);
    const alertaCobertura = item.semanas_cobertura < 4;

    const row = document.createElement("div");
    row.className = "bar-item";

    const header = document.createElement("div");
    header.className = "bar-item__header";

    const title = document.createElement("span");
    title.className = "bar-item__title";
    title.textContent = `${item.id_producto} · ${item.producto}`;

    const val = document.createElement("span");
    val.className = "bar-item__value";
    val.textContent = `${formatNumber(item.demanda_semanal, 2)} uds/sem`;

    header.append(title, val);

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = alertaCobertura
      ? "bar-fill bar-fill--orange-coral"
      : "bar-fill bar-fill--purple-pink";
    fill.style.width = `${Math.max(8, pct)}%`;
    track.appendChild(fill);

    const meta = document.createElement("div");
    meta.className = "bar-item__meta";
    const left = document.createElement("span");
    left.textContent = `Stock actual: ${item.cantidad_existente} uds`;
    const right = document.createElement("span");
    right.textContent = Number.isFinite(item.semanas_cobertura)
      ? `Cobertura: ${formatNumber(item.semanas_cobertura, 1)} sem.`
      : "Cobertura: N/A";
    meta.append(left, right);

    row.append(header, track, meta);
    fragment.appendChild(row);
  });

  container.appendChild(fragment);
}

function renderTablaDetalle(productos) {
  const tbody = document.getElementById("tabla-detalle");
  tbody.innerHTML = "";

  if (productos.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = "No hay productos que coincidan con el filtro.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  const ordenados = [...productos].sort((a, b) => b.ingresos - a.ingresos);
  const fragment = document.createDocumentFragment();

  ordenados.forEach((item) => {
    const tr = document.createElement("tr");
    const esBajo = item.cantidad_existente <= LOW_STOCK_THRESHOLD;

    // Celda producto con miniatura
    const tdProd = document.createElement("td");
    const prodBox = document.createElement("div");
    prodBox.className = "table-prod";

    const img = document.createElement("img");
    img.className = "table-prod__img";
    img.src = item.thumb;
    img.alt = item.producto;
    img.loading = "lazy";

    const nameWrap = document.createElement("div");
    const name = document.createElement("div");
    name.className = "table-prod__name";
    name.textContent = item.producto;
    const sub = document.createElement("div");
    sub.className = "card-subtitle";
    sub.textContent = `${item.id_producto} · ${item.proveedor}`;
    nameWrap.append(name, sub);

    prodBox.append(img, nameWrap);
    tdProd.appendChild(prodBox);

    // Stock badge
    const tdStock = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = esBajo ? "badge badge--low" : "badge badge--ok";
    badge.textContent = `${item.cantidad_existente} uds`;
    tdStock.appendChild(badge);

    // Unidades vendidas
    const tdUnid = document.createElement("td");
    tdUnid.className = "table-num";
    tdUnid.textContent = formatNumber(item.unidades_vendidas);

    // Ingresos
    const tdIng = document.createElement("td");
    tdIng.className = "table-num";
    tdIng.textContent = formatCOP(item.ingresos);

    // Utilidad
    const tdUtil = document.createElement("td");
    tdUtil.className = "table-num";
    tdUtil.textContent = formatCOP(item.utilidad_bruta);

    // Margen
    const tdMargen = document.createElement("td");
    tdMargen.textContent = `${formatNumber(item.margen_pct, 1)}%`;

    // Demanda semanal
    const tdDem = document.createElement("td");
    tdDem.textContent = `${formatNumber(item.demanda_semanal, 2)} uds`;

    tr.append(tdProd, tdStock, tdUnid, tdIng, tdUtil, tdMargen, tdDem);
    fragment.appendChild(tr);
  });

  tbody.appendChild(fragment);
}
