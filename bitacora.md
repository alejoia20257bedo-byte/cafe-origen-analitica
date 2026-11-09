# Bitácora de Análisis Exploratorio: Café Origen

## 1. Contexto del Proyecto
Este documento registra el análisis exploratorio inicial sobre la muestra de 12 registros de ventas de **Café Origen**. Siguiendo las buenas prácticas de análisis de datos, se audita la estructura y calidad de la información cruda antes de aplicar cálculos o métricas financieras.

---

## 2. Diccionario de Datos

| Campo | Tipo de Dato | Descripción / Significado en el Negocio |
| :--- | :--- | :--- |
| `id` | Entero (`number`) | Identificador único secuencial de la transacción de venta. |
| `fecha` | Cadena ISO 8601 (`string`) | Fecha en que se efectuó la venta (`AAAA-MM-DD`). |
| `cliente` | Cadena alfanumérica (`string`) | Código identificador del comprador (ej. `C01`, `C02`). Permite rastrear recurrencia. |
| `producto` | Cadena (`string`) | Nombre descriptivo del artículo vendido, incluyendo gramaje en café o tipo de accesorio. |
| `ciudad` | Cadena (`string`) | Ciudad de destino o punto de venta donde se registró la transacción. |
| `cantidad` | Entero (`number`) | Número de unidades vendidas en la transacción. |
| `precio` | Entero / Decimal (`number`) | Precio unitario del producto en pesos colombianos (COP). |

---

## 3. Casos Borde Detectados y Toma de Decisiones

### Caso Borde 1: Inconsistencia en la normalización de texto en ubicaciones (`ciudad`)
* **Evidencia:**
  * Registro `id: 1` -> `"Medellín"` (capitalizado y con tilde).
  * Registro `id: 5` -> `"medellín"` (minúscula sostenida).
* **Impacto analítico:** 
  Cualquier operación de agregación (`GROUP BY`, conteos por ciudad o acumulación de ingresos) tratará `"Medellín"` y `"medellín"` como dos ciudades distintas, fragmentando artificialmente las métricas regionales.
* **Decisión técnica / Negocio:**
  Normalizar los campos de texto geográfico antes de procesar cálculos. Se estandarizará aplicando limpieza de espacios (`trim()`), conversión a formato capitalizado o minúsculas homogéneas, y homogenización de caracteres con tilde para garantizar consistencia en los agrupamientos.

---

### Caso Borde 2: Transacción con volumen nulo (`cantidad: 0`)
* **Evidencia:**
  * Registro `id: 8` -> Cliente `C06`, producto `Origen Huila 500 g`, `cantidad: 0`, `precio: 42000`.
*