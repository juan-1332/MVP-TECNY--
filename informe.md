# Informe de Análisis Comercial y de Inventario — Tecny++

**Período analizado:** 1 al 30 de noviembre de 2026 (mes completo, 30 días)  
**Fuentes de datos:** `data/ventas.json` (100 transacciones) y `data/inventario.json` (15 referencias activas)  
**Moneda:** Pesos colombianos (COP)

---

## 1. Métricas Clave

| Métrica | Valor | Detalle |
| :--- | :---: | :--- |
| **Ventas totales (Ingresos)** | **$33.704.000** | 100 transacciones registradas en noviembre 2026 |
| **Total de unidades vendidas** | **140 unidades** | Promedio de 1,40 unidades por transacción |
| **Ticket promedio** | **$337.040** | `$33.704.000 / 100 transacciones` |
| **Costo total de mercancía vendida** | **$23.042.000** | Suma de `cantidad × valor_compra` |
| **Utilidad bruta total** | **$10.662.000** | `Ventas totales - Costo total` |
| **Margen bruto global** | **31,63%** | `(Utilidad bruta / Ventas totales) × 100` |

### Margen y Desempeño por Producto

> El margen porcentual se calcula sobre el precio de venta: `(valor_venta - valor_compra) / valor_venta × 100`.

| ID | Producto | Proveedor | Unid. Vendidas | Ingresos (COP) | Costo Total (COP) | Utilidad Bruta (COP) | Margen (%) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `LOG-001` | Mouse Logitech MX Master 3S Grafito | Logitech Colombia | 12 | $5.998.800 | $4.200.000 | $1.798.800 | 29,99% |
| `LOG-004` | Mouse Gamer Logitech G305 LIGHTSPEED | Logitech G Colombia | 24 | $4.797.600 | $3.240.000 | $1.557.600 | 32,47% |
| `LOG-011` | Combo Gamer Logitech G203 RGB + Pad G240 | Logitech G Colombia | 28 | $4.197.200 | $2.744.000 | $1.453.200 | 34,62% |
| `LOG-015` | Webcam Logitech Brio 300 Full HD 1080p | Logitech Colombia | 8 | $2.639.200 | $1.720.000 | $919.200 | 34,83% |
| `LOG-012` | Audífonos Gamer Logitech G435 LIGHTSPEED | Logitech G Colombia | 7 | $2.449.300 | $1.785.000 | $664.300 | 27,12% |
| `LOG-005` | Mouse Logitech Pebble 2 M350s Bluetooth | Logitech Colombia | 20 | $1.998.000 | $1.240.000 | $758.000 | 37,94% |
| `LOG-002` | Mouse Gamer Logitech G502 HERO 25K | Logitech G Colombia | 7 | $1.749.300 | $1.225.000 | $524.300 | 29,97% |
| `LOG-014` | Diadema Inalámbrica Logitech Zone Vibe 100 | Logitech Colombia | 3 | $1.559.700 | $1.140.000 | $419.700 | 26,91% |
| `LOG-010` | Combo Inalámbrico Logitech MK270 | Logitech Colombia | 11 | $1.406.900 | $902.000 | $504.900 | 35,89% |
| `LOG-006` | Mouse Ergonómico Vertical Logitech Lift | Logitech Colombia | 4 | $1.399.600 | $960.000 | $439.600 | 31,41% |
| `LOG-008` | Teclado Logitech Pebble Keys 2 K380s | Logitech Colombia | 7 | $1.259.300 | $826.000 | $433.300 | 34,41% |
| `LOG-003` | Mouse Gamer Logitech G502 X LIGHTSPEED | Logitech G Colombia | 2 | $1.199.800 | $890.000 | $309.800 | 25,82% |
| `LOG-009` | Combo Logitech Pebble 2 (K380s + M350s) | Logitech Colombia | 4 | $1.159.600 | $780.000 | $379.600 | 32,74% |
| `LOG-007` | Teclado Logitech MX Keys Mini Inalámbrico | Logitech Colombia | 2 | $1.139.800 | $830.000 | $309.800 | 27,18% |
| `LOG-013` | Diadema Gamer Logitech G733 RGB 7.1 | Logitech G Colombia | 1 | $749.900 | $560.000 | $189.900 | 25,32% |
| **Total** | **15 productos** | **2 líneas** | **140** | **$33.704.000** | **$23.042.000** | **$10.662.000** | **31,63%** |

---

## 2. Rankings y Estado de Inventario

### Top 5 de Productos por Ingresos

| Posición | ID | Producto | Ingresos (COP) | Participación Ingresos | Unid. Vendidas |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | `LOG-001` | Mouse Logitech MX Master 3S Grafito | $5.998.800 | 17,80% | 12 |
| 2 | `LOG-004` | Mouse Gamer Logitech G305 LIGHTSPEED | $4.797.600 | 14,23% | 24 |
| 3 | `LOG-011` | Combo Gamer Logitech G203 RGB + Pad G240 | $4.197.200 | 12,45% | 28 |
| 4 | `LOG-015` | Webcam Logitech Brio 300 Full HD 1080p | $2.639.200 | 7,83% | 8 |
| 5 | `LOG-012` | Audífonos Gamer Logitech G435 LIGHTSPEED | $2.449.300 | 7,27% | 7 |

*El Top 5 por ingresos concentra **$20.082.100 COP (59,58%)** de toda la facturación mensual.*

### Top 5 de Productos por Unidades Vendidas

| Posición | ID | Producto | Unidades | Transacciones | Ingresos (COP) |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | `LOG-011` | Combo Gamer Logitech G203 RGB + Pad G240 | **28** | 14 | $4.197.200 |
| 2 | `LOG-004` | Mouse Gamer Logitech G305 LIGHTSPEED | **24** | 16 | $4.797.600 |
| 3 | `LOG-005` | Mouse Logitech Pebble 2 M350s Bluetooth | **20** | 15 | $1.998.000 |
| 4 | `LOG-001` | Mouse Logitech MX Master 3S Grafito | **12** | 12 | $5.998.800 |
| 5 | `LOG-010` | Combo Inalámbrico Logitech MK270 | **11** | 6 | $1.406.900 |

### Producto Más Rentable

- **Mayor utilidad bruta absoluta (en pesos):** `LOG-001` (**Mouse Logitech MX Master 3S Grafito**), con **$1.798.800 COP** de utilidad bruta (16,87% de la utilidad total de la tienda), vendiendo únicamente 12 unidades gracias a su precio unitario de $499.900 y ganancia unitaria de $149.900.
- **Mayor margen porcentual por unidad:** `LOG-005` (**Mouse Logitech Pebble 2 M350s Bluetooth**), con un margen del **37,94%** ($37.900 de ganancia sobre $99.900 de venta), generando $758.000 COP de utilidad total con 20 unidades vendidas.

### Productos con Inventario Bajo (Alerta: `cantidad_existente <= 5`)

| ID | Producto | Stock Actual | Unid. Vendidas (Mes) | Demanda Semanal Est. | Cobertura Estimada | Nivel de Alerta |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `LOG-013` | Diadema Gamer Logitech G733 RGB 7.1 | **2** | 1 | 0,23 unid/sem | 8,70 semanas | Crítica (stock mínimo) |
| `LOG-003` | Mouse Gamer Logitech G502 X LIGHTSPEED | **3** | 2 | 0,47 unid/sem | 6,38 semanas | Alta (stock bajo) |
| `LOG-007` | Teclado Logitech MX Keys Mini Inalámbrico | **4** | 2 | 0,47 unid/sem | 8,51 semanas | Media-Alta (stock bajo) |

> **Observación de rotación:** Aunque estos 3 artículos activan la alerta por umbral físico (`<= 5` unidades), son productos de gama alta con baja rotación mensual. En contraste, los dos productos con **menor cobertura real en semanas** son los de mayor volumen de venta: `LOG-011` (**3,83 semanas** con 25 unidades) y `LOG-004` (**3,93 semanas** con 22 unidades).

---

## 3. Proyección Semanal Simple

> **Aclaración metodológica:** Esta proyección corresponde a una **estimación lineal sencilla** basada únicamente en el ritmo promedio diario de ventas del mes de noviembre de 2026 (`Proyección semanal = (Ventas del mes / 30 días) × 7 días`). **No constituye un modelo predictivo avanzado**, ya que no incorpora estacionalidad (por ejemplo, temporada navideña de diciembre), cambios de precio, campañas promocionales ni quiebres históricos de inventario.

### Proyección Global para la Próxima Semana (7 días)

| Indicador | Resultado Mensual (30 días) | Proyección Semanal Simple (7 días) |
| :--- | :---: | :---: |
| **Unidades estimadas** | 140 unidades | **32,67 unidades** (~33 unidades) |
| **Ingresos estimados** | $33.704.000 | **$7.864.267** |
| **Utilidad bruta estimada** | $10.662.000 | **$2.487.800** |

### Proyección de Demanda Semanal por Producto

| ID | Producto | Unid. Mes | Demanda Semanal Est. | Stock Actual | Cobertura (Semanas) | Prioridad de Reposición |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `LOG-011` | Combo Gamer Logitech G203 RGB + Pad G240 | 28 | **6,53** | 25 | 3,83 | Vigilar (alta rotación) |
| `LOG-004` | Mouse Gamer Logitech G305 LIGHTSPEED | 24 | **5,60** | 22 | 3,93 | Vigilar (alta rotación) |
| `LOG-005` | Mouse Logitech Pebble 2 M350s Bluetooth | 20 | **4,67** | 30 | 6,42 | Estable |
| `LOG-001` | Mouse Logitech MX Master 3S Grafito | 12 | **2,80** | 14 | 5,00 | Moderada |
| `LOG-010` | Combo Inalámbrico Logitech MK270 | 11 | **2,57** | 28 | 10,89 | Estable |
| `LOG-015` | Webcam Logitech Brio 300 Full HD 1080p | 8 | **1,87** | 19 | 10,16 | Estable |
| `LOG-012` | Audífonos Gamer Logitech G435 LIGHTSPEED | 7 | **1,63** | 15 | 9,20 | Estable |
| `LOG-002` | Mouse Gamer Logitech G502 HERO 25K | 7 | **1,63** | 18 | 11,04 | Estable |
| `LOG-008` | Teclado Logitech Pebble Keys 2 K380s | 7 | **1,63** | 20 | 12,27 | Estable |
| `LOG-006` | Mouse Ergonómico Vertical Logitech Lift | 4 | **0,93** | 11 | 11,83 | Estable |
| `LOG-009` | Combo Logitech Pebble 2 (K380s + M350s) | 4 | **0,93** | 16 | 17,20 | Estable |
| `LOG-014` | Diadema Inalámbrica Logitech Zone Vibe 100 | 3 | **0,70** | 12 | 17,14 | Estable |
| `LOG-003` | Mouse Gamer Logitech G502 X LIGHTSPEED | 2 | **0,47** | **3** | 6,38 | Reponer (stock mínimo) |
| `LOG-007` | Teclado Logitech MX Keys Mini Inalámbrico | 2 | **0,47** | **4** | 8,51 | Reponer (stock mínimo) |
| `LOG-013` | Diadema Gamer Logitech G733 RGB 7.1 | 1 | **0,23** | **2** | 8,70 | Reponer (stock mínimo) |

---

## 4. Síntesis Obligatoria

### 5 Hallazgos

1. **Alta concentración de ingresos en el Top 3:** Solo 3 referencias (`LOG-001`, `LOG-004` y `LOG-011`) generan **$14.993.600 COP (44,49% de los ingresos)** y **$4.809.600 COP (45,11% de la utilidad bruta)** del mes.
2. **Los 4 productos populares impulsan el 60% del volumen físico:** `LOG-011` (28), `LOG-004` (24), `LOG-005` (20) y `LOG-001` (12) suman **84 de las 140 unidades vendidas** y concentran **57 de las 100 transacciones**.
3. **Relación inversa entre precio unitario y margen porcentual:** Los productos de entrada y gama media (`LOG-005` con 37,94%, `LOG-010` con 35,89% y `LOG-015` con 34,83%) superan el margen global (31,63%), mientras que las referencias premium de más de $500.000 (`LOG-013` con 25,32%, `LOG-003` con 25,82%, `LOG-014` con 26,91% y `LOG-007` con 27,18%) operan con márgenes más estrechos.
4. **Equilibrio saludable entre líneas de producto:** La línea de productividad/oficina (**Logitech Colombia**) aporta el **55,07%** de los ingresos ($18.560.900) y el **55,93%** de la utilidad ($5.962.900), mientras que la línea gamer (**Logitech G Colombia**) representa el **44,93%** de los ingresos ($15.143.100) y el **44,07%** de la utilidad ($4.699.100).
5. **Doble perfil de riesgo en inventario:** Existen 3 productos en alerta por stock absoluto bajo (`LOG-013`: 2, `LOG-003`: 3, `LOG-007`: 4), pero los primeros que podrían agotarse ante un repunte comercial son los de mayor rotación (`LOG-011` y `LOG-004`), cuya cobertura actual es inferior a 4 semanas (3,83 y 3,93 semanas respectivamente).

### 3 Insights

1. **El volumen construye tráfico, pero la gama media-alta maximiza caja:** `LOG-005` (Pebble 2 M350s) tiene el margen porcentual más alto (37,94%) y 20 unidades vendidas, pero genera $758.000 en utilidad; en cambio, `LOG-001` (MX Master 3S), con solo 12 unidades y un margen de 29,99%, produce **$1.798.800** (más del doble de utilidad absoluta). Combinar productos gancho de bajo precio con upselling hacia la serie MX y periféricos gamer de gama media es el motor más eficiente de rentabilidad.
2. **La alerta de stock fija no refleja por sí sola el riesgo operativo real:** Medir el inventario únicamente por un umbral estático (`<= 5` unidades) resalta productos premium que venden 1 a 2 unidades al mes (`LOG-013`, `LOG-003`, `LOG-007`), mientras oculta que un aumento de demanda en diciembre podría dejar sin existencias a los dos pilares de volumen (`LOG-011` y `LOG-004`) en menos de un mes.
3. **Existe oportunidad subaprovechada en periféricos complementarios de buen margen:** Productos como la webcam `LOG-015` (34,83% de margen, 4.º lugar en ingresos y utilidad con solo 8 unidades) y el teclado `LOG-008` (34,41% de margen) muestran excelente rentabilidad unitaria pero baja frecuencia de compra frente a los mouse, indicando espacio claro para estrategias de venta cruzada (bundles).

### 3 Recomendaciones

1. **Ejecutar una reposición escalonada combinando stock mínimo y cobertura en semanas:**
   - **Inmediata (proteger catálogo premium):** Reponer al menos 3 a 4 unidades de `LOG-013`, `LOG-003` y `LOG-007` para salir de la zona crítica (`<= 5`) y evitar quiebres ante un pedido corporativo o de temporada.
   - **Preventiva (proteger ingresos):** Planificar orden de compra para `LOG-011` (+15 unidades), `LOG-004` (+15 unidades) y `LOG-001` (+8 unidades) para sostener al menos 6 semanas de cobertura durante diciembre.
2. **Implementar paquetes de venta cruzada (cross-selling) en la tienda (`index.html`):**
   - Crear sugerencias de compra conjunta entre los mouse más vendidos y accesorios de alto margen: por ejemplo, **Mouse `LOG-001` + Teclado `LOG-007` o Webcam `LOG-015`** (segmento home office) y **Mouse `LOG-004` + Audífonos `LOG-012`** (segmento gaming), buscando elevar el ticket promedio actual ($337.040) y aumentar la rotación de referencias con >10 semanas de inventario.
3. **Incorporar alertas dinámicas de cobertura en el panel administrativo (`admin.html`):**
   - Complementar la alerta actual de stock bajo (`cantidad_existente <= 5`) con un indicador de **semanas de cobertura estimada** (`stock / demanda_semanal_simple`), marcando en rojo los productos con `< 4 semanas` de cobertura o `<= 5` unidades. Esto permitirá gestionar las compras de Tecny++ con base en velocidad real de venta y no solo en conteo físico.
