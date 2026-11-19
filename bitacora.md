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





Bitácora de Análisis y Métricas — Café Origen1. Pseudocódigo de Indicadores1.1 valorVenta(venta)Objetivo: Calcular el valor monetario total de un registro individual de venta.Entradas: Objeto venta con propiedades cantidad y precio.Lógica:Si venta no existe o no tiene datos válidos, retornar 0.Multiplicar venta.cantidad por venta.precio.Retornar el resultado de la multiplicación.1.2 totalVendido(ventas)Patrón: Acumulador numérico.Colección a recorrer: Lista ventas.Inicialización: total = 0.Pseudocódigo:PlaintextINICIO totalVendido(ventas)
    total = 0
    PARA CADA venta EN ventas:
        subtotal = valorVenta(venta)
        total = total + subtotal
    FIN PARA
    RETORNAR total
FIN
1.3 unidadesVendidas(ventas)Patrón: Acumulador de cantidades.Colección a recorrer: Lista ventas.Inicialización: totalUnidades = 0.Pseudocódigo:PlaintextINICIO unidadesVendidas(ventas)
    totalUnidades = 0
    PARA CADA venta EN ventas:
        totalUnidades = totalUnidades + venta.cantidad
    FIN PARA
    RETORNAR totalUnidades
FIN
1.4 ventaMayor(ventas)Patrón: Búsqueda de máximo (tracking de registro completo).Colección a recorrer: Lista ventas.Inicialización: mayorRegistro = null.Pseudocódigo:PlaintextINICIO ventaMayor(ventas)
    SI ventas está vacío:
        RETORNAR null
    FIN SI

    mayorRegistro = primer elemento de ventas
    mayorMonto = valorVenta(mayorRegistro)

    PARA CADA venta EN ventas:
        montoActual = valorVenta(venta)
        SI montoActual > mayorMonto ENTONCES:
            mayorMonto = montoActual
            mayorRegistro = venta
        FIN SI
    FIN PARA

    RETORNAR mayorRegistro
FIN
1.5 ticketPromedio(ventas)Patrones: Acumulador de monto válido + Contador de transacciones válidas.Colección a recorrer: Lista ventas.Inicialización: montoValido = 0, conteoValido = 0.Condición de filtrado: venta.cantidad > 0.Pseudocódigo:PlaintextINICIO ticketPromedio(ventas)
    montoValido = 0
    conteoValido = 0

    PARA CADA venta EN ventas:
        SI venta.cantidad > 0 ENTONCES:
            montoValido = montoValido + valorVenta(venta)
            conteoValido = conteoValido + 1
        FIN SI
    FIN PARA

    SI conteoValido ES IGUAL A 0 ENTONCES:
        RETORNAR 0
    FIN SI

    RETORNAR montoValido / conteoValido
FIN
1.6 ventasPorCiudad(ventas, ciudadBuscada)Patrón: Acumulador condicional con normalización de cadenas.Colección a recorrer: Lista ventas.Inicialización: totalCiudad = 0, objetivoNormalizado = ciudadBuscada sin espacios a los extremos y en minúsculas.Condición: Coincidencia exacta tras normalizar con trim() y toLowerCase().Pseudocódigo:PlaintextINICIO ventasPorCiudad(ventas, ciudadBuscada)
    SI ciudadBuscada no está definida:
        RETORNAR 0
    FIN SI

    ciudadNormalizada = ciudadBuscada.trim().toLowerCase()
    totalCiudad = 0

    PARA CADA venta EN ventas:
        ciudadVenta = venta.ciudad.trim().toLowerCase()
        SI ciudadVenta ES IGUAL A ciudadNormalizada ENTONCES:
            totalCiudad = totalCiudad + valorVenta(venta)
        FIN SI
    FIN PARA

    RETORNAR totalCiudad
FIN
2. Decisiones de Casos Borde y Manejo de Arreglos Vacíos ([])Para garantizar que el tablero no falle en tiempo de ejecución ni produzca NaN ante colecciones vacías o registros incompletos, se establecen las siguientes definiciones de salida:FunciónRetorno con arreglo vacío []Justificación técnica y de negociovalorVenta(null/undefined)0Evita errores de acceso a propiedades en registros nulos.totalVendido([])0Si no hubo transacciones, el total monetario recaudado es 0 pesos.unidadesVendidas([])0Sin ventas registradas, la cantidad física despachada es 0 unidades.ventaMayor([])nullNo existe un registro representable. Retornar null previene retornar un objeto vacío {} que causaría lecturas indefinidas.ticketPromedio([])0Protege de división por cero (0 / 0 = NaN). Si no hay transacciones válidas, el promedio gastado es 0.ventasPorCiudad([], ciudad)0Sin datos en la ciudad especificada, el acumulado es 0.3. Tablas de Traza Manual (Dry Run)Traza 1: ticketPromedio(ventas)Objetivo: Verificar la suma de ventas válidas y descartar la transacción de cantidad 0 (ID 8: $42.000 × 0 = $0).Muestra: 12 registros de Café Origen.PasoIDCantidadPrecio Unitario¿Cantidad > 0?valorVentamontoValido (acum.)conteoValido (cont.)0—————0011242.000Sí84.00084.000122126.000Sí26.000110.000233195.000Sí95.000205.000344142.000Sí42.000247.000455345.000Sí135.000382.000566226.000Sí52.000434.0006771120.000Sí120.000554.000788042.000No0554.000799245.000Sí90.000644.00081010442.000Sí168.000812.00091111195.000Sí95.000907.000101212326.000Sí78.000985.00011Cálculo final: $\frac{985.000}{11} \approx 89.545,45$Resultado manual: 11 ventas válidas, promedio 89.545,45.Traza 2: ventasPorCiudad(ventas, "Medellín")Objetivo: Verificar la captura de ventas ignorando discrepancias de capitalización y espacios (ej. ID 5 "medellín" vs ID 1 "Medellín").Entrada objetivo: "Medellín" $\rightarrow$ normalizado: "medellín".PasoIDCiudad en datosNormalizada (trim + lower)¿Coincide con "medellín"?valorVentatotalCiudad (acum.)0—————011MedellínmedellínSí84.00084.00022BogotábogotáNo26.00084.00033CalicaliNo95.00084.00044MedellínmedellínSí42.000126.00055medellínmedellínSí135.000261.00066BogotábogotáNo52.000261.00077BogotábogotáNo120.000261.00088CalicaliNo0261.00099CalicaliNo90.000261.0001010PereirapereiraNo168.000261.0001111MedellínmedellínSí95.000356.0001212BogotábogotáNo78.000356.000Resultado manual: Coinciden IDs 1, 4, 5 y 11. Total acumulado para Medellín: 356.000.

## 4. Collection Pipeline Analysis (Array Methods, Groupings & Rankings)

To document how each declarative function processes the sales dataset without mutating the original `sales` array, the table and breakdowns below answer the five core collection questions:

1. **What am I traversing?** (Input collection or object iterated)
2. **What am I filtering?** (Inclusion criteria applied to records)
3. **What am I transforming?** (Data shape or string normalization applied per step)
4. **What am I accumulating?** (Numeric sum or dictionary state carried forward)
5. **How am I grouping?** (Key strategy used to partition records into buckets)

---

### 4.1 Summary Matrix

| Function | Traverse | Filter | Transform | Accumulate | Group |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `totalSalesM(sales)` | `sales` array (`reduce`) | None (all valid records) | Sale object $\rightarrow$ monetary subtotal (`getSaleValue`) | Running total revenue (`number`, init `0`) | None (single scalar output) |
| `totalUnitsM(sales)` | `sales` array (`reduce`) | None (all records) | Sale object $\rightarrow$ `sale.quantity` | Running unit count (`number`, init `0`) | None (single scalar output) |
| `salesByCityM(sales, targetCity)` | `sales` array (`filter` $\rightarrow$ `reduce`) | Normalized `sale.city` equals normalized `targetCity` | `city` string normalized with `.trim().toLowerCase()`; record $\rightarrow$ subtotal | Running city revenue (`number`, init `0`) | Single-target match (scalar output) |
| `totalByCity(sales)` | `sales` array (`reduce`) | None (all records) | Normalized city key (`"Medellín"`, `"Bogotá"`, `"Cali"`, `"Pereira"`) | Dictionary of `{ city: revenue }` (`object`, init `{}`) | By standardized city name |
| `unitsByProduct(sales)` | `sales` array (`reduce`) | None (all records) | Product name key + `sale.quantity` | Dictionary of `{ product: units }` (`object`, init `{}`) | By `sale.product` string |
| `topProductsByRevenue(sales, k)` | `sales` (`reduce`) $\rightarrow$ `Object.entries` (`sort`, `slice`) | Top `k` slice after descending sort (`slice(0, k)`) | Group dictionary $\rightarrow$ `[product, revenue]` pairs $\rightarrow$ sorted copy via spread `[...]` | Dictionary of `{ product: revenue }` (`object`, init `{}`) | By `sale.product` string |

---

### 4.2 Detailed Breakdown per Function

#### 1. `totalSalesM(sales)`
* **What am I traversing?** The `sales` array from index `0` to `sales.length - 1` via `.reduce()`.
* **What am I filtering?** No records are excluded; every sale contributes its line value (zero-quantity records naturally evaluate to `0`).
* **What am I transforming?** Each individual `sale` object is converted into its monetary subtotal by calling `getSaleValue(sale)`.
* **What am I accumulating?** A single numeric scalar (`total`), initialized at `0`, summing all line subtotals.
* **How am I grouping?** Not applicable—collapses the entire array into a single total revenue value (`985000`).

#### 2. `totalUnitsM(sales)`
* **What am I traversing?** The `sales` array via `.reduce()`.
* **What am I filtering?** No records are excluded.
* **What am I transforming?** Each `sale` object is mapped conceptually to its numeric `sale.quantity` property.
* **What am I accumulating?** A numeric scalar (`total`) initialized at `0`, summing physical units sold across all transactions (`21`).
* **How am I grouping?** Not applicable—returns a single aggregate count.

#### 3. `salesByCityM(sales, targetCity)`
* **What am I traversing?** First traverses `sales` with `.filter()`, then traverses the resulting subset with `.reduce()`.
* **What am I filtering?** Keeps only records where `(sale.city || "").trim().toLowerCase()` strictly matches `targetCity.trim().toLowerCase()`.
* **What am I transforming?** Normalizes both the record's `city` field and `targetCity` to lowercase without leading/trailing spaces so dirty entries (such as `"medellín"` or `"Medellín "`) match cleanly; transforms matching records into monetary subtotals via `getSaleValue(sale)`.
* **What am I accumulating?** A numeric scalar (`total`) initialized at `0` representing revenue for the requested city.
* **How am I grouping?** Filters down to one specific city bucket rather than partitioning all cities simultaneously.

#### 4. `totalByCity(sales)`
* **What am I traversing?** The `sales` array via `.reduce()`.
* **What am I filtering?** No records are excluded.
* **What am I transforming?** Standardizes `sale.city` (trimming outer whitespace and normalizing capitalization) so `"medellín"` and `"Medellín"` map to the same canonical key (`"Medellín"`), preventing duplicate keys.
* **What am I accumulating?** A dictionary object (`acc`) initialized as `{}`, adding `getSaleValue(sale)` onto `acc[normalizedCity]`.
* **How am I grouping?** Partitions records into exactly four city buckets: `Medellín` (`356000`), `Bogotá` (`276000`), `Cali` (`185000`), and `Pereira` (`168000`).

#### 5. `unitsByProduct(sales)`
* **What am I traversing?** The `sales` array via `.reduce()`.
* **What am I filtering?** No records are excluded.
* **What am I transforming?** Extracts `sale.product` as the lookup key and `sale.quantity` as the numeric increment.
* **What am I accumulating?** A dictionary object (`acc`) initialized as `{}`, adding `sale.quantity` onto `acc[sale.product]`.
* **How am I grouping?** Groups transactions by exact product title (`"Huila Origin 500 g"`, `"Nariño Origin 250 g"`, `"French press"`, `"Sierra Origin 500 g"`, `"Manual grinder"`).

#### 6. `topProductsByRevenue(sales, k)`
* **What am I traversing?** First traverses `sales` via `.reduce()` to aggregate totals, then traverses the `Object.entries()` array copy to sort and slice.
* **What am I filtering?** After sorting, `.slice(0, k)` retains only the top `k` ranked entries.
* **What am I transforming?**
  1. Converts the grouped dictionary `{ product: revenue }` into an array of `[product, revenue]` pairs using `Object.entries()`.
  2. Creates a shallow copy with the spread operator (`[...entries]`) before calling `.sort((a, b) => b[1] - a[1])` so the original `sales` array and intermediate structures remain immutable.
* **What am I accumulating?** First accumulates total revenue per product inside an initial `{}` dictionary, then produces an ordered ranking list of length `k`.
* **How am I grouping?** Aggregates revenue by `sale.product` before ranking from highest to lowest grossing product.


## 5. Systematic Debugging Log (v0.1 Verification)

During validation of the preliminary analytics prototype shared with the manager, two critical reporting anomalies were flagged. Below is the forensic analysis proving how the Café Origen v0.1 engine reproduces, isolates, and prevents both defects.

---

### Bug 1: Duplicate City Buckets (`"Bogotá"` / `"Medellín"` appearing twice)

* **Symptom:** When running the city revenue breakdown on raw sales records, the same city appears across separate rows/keys with split totals instead of consolidating into one unified city figure.
* **Triggering Input:** Any dataset containing inconsistent casing or trailing whitespace in the `city` field—specifically record `id: 5` (`city: "medellín"`) alongside records `id: 1`, `4`, and `11` (`city: "Medellín"`), or inputs containing trailing spaces such as `"Bogotá "`.
* **Hypothesis:** The preliminary implementation grouped sales using raw `sale.city` strings directly as object dictionary keys without normalizing casing or trimming outer whitespace. Because JavaScript object keys are strictly case- and whitespace-sensitive (`"Medellín" !== "medellín"` and `"Bogotá" !== "Bogotá "`), identical locations were partitioned into separate buckets.
* **Test Performed:** Executed `totalByCity(sales)` and `salesByCityM(sales, "Medellín")` against the 12-record sample dataset containing the raw lowercase `"medellín"` entry at `id: 5`, and checked console output in `src/report.js`.
* **Root Cause:** Unsanitized string keys in dictionary aggregation (`acc[sale.city]`).
* **Fix / Proof of Immunity:** Our v0.1 engine normalizes every incoming city string before key lookup using `(sale.city || "").trim().toLowerCase()`, and maps canonical keys consistently (`Medellín`, `Bogotá`, `Cali`, `Pereira`). Running `node src/report.js` confirms `totalByCity(sales)` produces **exactly four unique city groups** (`Medellín: $ 356.000`, `Bogotá: $ 276.000`, `Cali: $ 185.000`, `Pereira: $ 168.000`), capturing record `id: 5` (`$ 135.000`) inside the consolidated `Medellín` total.

---

### Bug 2: Average Ticket Returning `NaN` on Zero-Sale Days

* **Symptom:** Filtering the dataset by a date with zero transactions (or a date where all orders had `quantity: 0`) caused the average ticket indicator to display `NaN` instead of a valid numeric figure.
* **Triggering Input:** Calling `getAverageTicket(salesByDate(sales, "2026-09-30"))` (a date outside the September 1–6 sample range), which passes an empty array `[]` into the average calculation.
* **Hypothesis:** The preliminary implementation computed the average ticket directly via `totalRevenue / validSales.length` without guarding against an empty subset. When `validSales.length` equals `0`, JavaScript evaluates `0 / 0`, resulting in `NaN` (Not a Number), which then propagates into currency formatting (`$ NaN`).
* **Test Performed:** Added `salesByDate(sales, "2026-09-30")` in `src/report.js` (Section 5: Daily Performance Check) and passed the resulting empty array `[]` into `getTotalSales()` and `getAverageTicket()`.
* **Root Cause:** Unprotected division by zero (`0 / 0`) when the count of valid transactions (`quantity > 0`) is zero.
* **Fix / Proof of Immunity:** `getAverageTicket(sales)` enforces two explicit guards:
  1. Early exit if `!Array.isArray(sales) || sales.length === 0`, immediately returning `0`.
  2. Explicit denominator check `if (validCount === 0) return 0;` before executing `validAmount / validCount`.
  Running `node src/report.js` confirms that filtering for `"2026-09-30"` outputs `Daily Revenue: $ 0` and `Daily Avg Ticket: $ 0` with zero `NaN` or runtime errors.


  ## 5. Algorithmic Complexity & Scaling Predictions (Pre-Benchmark Hypothesis)

Before generating synthetic datasets of sizes $n \in \{100,\ 1{,}000,\ 10{,}000,\ 100{,}000\}$, this section records our theoretical predictions of how elementary operation counts will scale when the input size $n$ is multiplied by a factor of **$10\times$**.

---

### 5.1 Pre-Execution Scaling Hypothesis ($n \rightarrow 10n$)

| Function | Code Structure & Mechanism | Predicted Growth Factor (when $n \times 10$) | Predicted Big O Class |
| :--- | :--- | :---: | :---: |
| `firstSale(sales, counter)` | Direct array index lookup (`sales[0]`) with zero loops. | **$1\times$ (Constant / No growth)** | $O(1)$ |
| `getTotalSales(sales, counter)` | Single linear traversal visiting every element once to accumulate line subtotals. | **$10\times$ (Proportional linear growth)** | $O(n)$ |
| `getHighestSale(sales, counter)` | Single linear traversal visiting each element and performing one conditional comparison (`current > max`). | **$10\times$ (Proportional linear growth)** | $O(n)$ |
| `totalByCity(sales, counter)` | Single linear traversal normalizing `city` strings and performing one hash-map dictionary lookup/update per element. | **$10\times$ (Proportional linear growth)** | $O(n)$ |

---

### 5.2 Theoretical Justification per Function

1. **`firstSale(sales, counter)` — Constant Time $O(1)$:**
   * **Prediction:** Whether the array holds `100` or `100,000` records, accessing the first position (`sales[0]`) requires exactly **1 operation** (plus an initial array guard check). Multiplying $n$ by $10$ will leave the operation count completely unchanged.

2. **`getTotalSales(sales, counter)` — Linear Time $O(n)$:**
   * **Prediction:** The algorithm visits every record in `sales` exactly once from index `0` to `n - 1`, executing a constant amount of arithmetic per item (`quantity * price` + addition). Therefore, $T(n) \approx c \cdot n$. When $n$ grows $10\times$, total operations will also multiply by **$10\times$**.

3. **`getHighestSale(sales, counter)` — Linear Time $O(n)$:**
   * **Prediction:** Starting from index `1` to `n - 1`, each iteration visits one record and performs one value comparison (`currentAmount > highestAmount`). Because there are no nested loops, work grows strictly in proportion to $n$ ($T(n) \approx 2(n - 1)$ if counting both visit and comparison), scaling by **$10\times$** whenever $n$ scales by $10\times$.

4. **`totalByCity(sales, counter)` — Linear Time $O(n)$:**
   * **Prediction:** Even though the function normalizes strings (`.trim().toLowerCase()`) and updates a dictionary object (`acc[city]`), JavaScript object key lookups run in amortized constant time $O(1)$ per step, and string length is bounded by fixed city names. Because this constant work is repeated once per sale across a single loop, total work scales linearly (**$10\times$** per $10\times$ increase in $n$).



   ## 5. Algorithmic Complexity & Scaling Analysis (Big O)

### 5.1 Pre-Benchmark Scaling Predictions
Before running `src/benchmark.js`, we hypothesize how the elementary operation count will grow each time the dataset size $n$ is multiplied by **10×** ($100 \rightarrow 1{,}000 \rightarrow 10{,}000 \rightarrow 100{,}000$):

* **`firstSale(sales, counter)` — Predicted Growth Factor: 1× (No Growth)**
  * **Hypothesis:** Accessing index `0` directly requires a single memory lookup regardless of whether the array holds 100 or 100,000 items. Multiplying $n$ by 10 will result in **0 additional operations** (stays constant at `1` operation).
* **`getTotalSales(sales, counter)` — Predicted Growth Factor: 10×**
  * **Hypothesis:** The function traverses every element once in a single loop to accumulate its monetary value. If $n$ increases by 10×, total operations will multiply by **10×**.
* **`getHighestSale(sales, counter)` — Predicted Growth Factor: 10×**
  * **Hypothesis:** Although it initializes with `sales[0]`, it still inspects every remaining record ($n - 1$ comparisons) to guarantee finding the global maximum. Multiplying $n$ by 10 will multiply operations by **~10×**.
* **`totalByCity(sales, counter)` — Predicted Growth Factor: 10×**
  * **Hypothesis:** It performs a single pass over the array, normalizing each city string and updating a hash-map dictionary (`O(1)` average key lookup). Multiplying $n$ by 10 will multiply operations by **10×**.

---

### 5.2 Empirical Benchmark Results (`src/benchmark.js`)

| Dataset Size ($n$) | `firstSale` Ops | `getTotalSales` Ops | `getHighestSale` Ops | `totalByCity` Ops |
| :---: | :---: | :---: | :---: | :---: |
| **100** | 1 | 100 | 99 | 100 |
| **1,000** | 1 | 1,000 | 999 | 1,000 |
| **10,000** | 1 | 10,000 | 9,999 | 10,000 |
| **100,000** | 1 | 100,000 | 99,999 | 100,000 |

---

### 5.3 Predictions vs. Actual Results Comparison
* **Constant Function (`firstSale`):** Matched the prediction exactly. Across a **1,000× total increase** in input size (from 100 to 100,000 records), the operation count remained completely flat at **1 operation**.
* **Linear Functions (`getTotalSales`, `getHighestSale`, `totalByCity`):** Matched the 10× growth prediction at every step:
  * From $n = 100 \rightarrow 1{,}000$: operations scaled by **10.0×** ($100 \rightarrow 1{,}000$).
  * From $n = 1{,}000 \rightarrow 10{,}000$: operations scaled by **10.0×** ($1{,}000 \rightarrow 10{,}000$).
  * From $n = 10{,}000 \rightarrow 100{,}000$: operations scaled by **10.0×** ($10{,}000 \rightarrow 100{,}000$).
  * Notice that `getHighestSale` executes $n - 1$ comparisons because element `0` is taken as the initial baseline (`highestRecord = sales[0]`). Asymptotically, $n - 1$ behaves identically to $n$ as $n$ grows large.

---

### 5.4 Big O Classification & Justification

| Function | Big O Class | Structural & Empirical Justification |
| :--- | :---: | :--- |
| `firstSale` | **$O(1)$** (Constant) | **Code:** Performs a direct index lookup (`sales[0]`) with zero loops or recursion.<br>**Numbers:** Operation count stays locked at `1` for every dataset size ($T(n) = 1$). |
| `getTotalSales` | **$O(n)$** (Linear) | **Code:** Uses a single pass (`for...of` / `.reduce()`) visiting each record once.<br>**Numbers:** Operation count equals $n$ ($T(n) = n$), scaling strictly in direct proportion to input size. |
| `getHighestSale` | **$O(n)$** (Linear) | **Code:** Uses a single loop from index `1` to `n - 1` doing one comparison per element.<br>**Numbers:** Operation count is $T(n) = n - 1$. Dropping lower-order constants yields $O(n)$. |
| `totalByCity` | **$O(n)$** (Linear) | **Code:** Single pass over `sales` paired with constant-time $O(1)$ dictionary key lookups (`acc[city]`). No nested loops over the dataset.<br>**Numbers:** Operation count equals $n$ ($T(n) = n$), growing 10× whenever $n$ grows 10×. |

## 5. Performance Diagnosis: `recurringClients(sales)`

### 5.1 Manual Comparison Trace (`n = 5` Sales)

To see how many comparisons the function makes, let's trace an example list of **5 sales** (positions `0, 1, 2, 3, 4`). 

The outer loop (`i`) picks one sale, and the inner loop (`j = i + 1`) compares it against every sale that comes *after* it in the list:

| Outer Loop (`i`) | Inner Loop (`j`) Values Checked | Number of Comparisons |
| :--- | :--- | :---: |
| `i = 0` (1st sale) | Compares with `1, 2, 3, 4` | **4** |
| `i = 1` (2nd sale) | Compares with `2, 3, 4` | **3** |
| `i = 2` (3rd sale) | Compares with `3, 4` | **2** |
| `i = 3` (4th sale) | Compares with `4` | **1** |
| `i = 4` (5th sale) | None (end of list) | **0** |

* **Total comparisons for 5 sales:** $4 + 3 + 2 + 1 + 0 = \mathbf{10\text{ comparisons}}$.

---

### 5.2 Generalizing the Formula for Any Size `n`

Look at the pattern in the numbers above:
* For `n = 5`, we added $4 + 3 + 2 + 1 = 10$.
* If we had `n = 6`, we would add $5 + 4 + 3 + 2 + 1 = 15$.
* For any list of size **`n`**, the function adds all whole numbers from `1` up to `n - 1`.

In math, adding numbers from `1` to `n - 1` follows a simple shortcut formula:

$$\text{Total Comparisons} = \frac{n \times (n - 1)}{2}$$

Let's check the formula with `n = 5`:
$$\frac{5 \times (5 - 1)}{2} = \frac{5 \times 4}{2} = \frac{20}{2} = \mathbf{10}$$

#### Why does this become slow so fast?
When we expand that formula, we get:

$$\frac{n^2 - n}{2}$$

When `n` gets very large (like 100,000 sales), subtracting `n` and dividing by `2` barely matters compared to **$n^2$** (`n` multiplied by itself). Because the work grows with **$n^2$**, this function has **Quadratic Complexity — $O(n^2)$**:

* **10 sales** $\rightarrow$ ~45 comparisons
* **1,000 sales** $\rightarrow$ ~500,000 comparisons
* **100,000 sales** $\rightarrow$ ~5,000,000,000 (5 billion) comparisons

Every time the dataset **doubles** ($2\times$), the comparisons multiply by **$2^2 = 4\times$**,

### 5.3 Real-Time Execution Benchmarks (`console.time`)

Using `generateSales(n)` from `src/generator.js`, we measured the actual wall-clock execution time of `recurringClients(sales)` across five dataset sizes that double at each step:

| Input Size (`n`) | Size Multiplier | Measured Time (`ms`) | Time Growth Factor (vs. Previous) | Theoretical $O(n^2)$ Factor |
| :---: | :---: | :---: | :---: | :---: |
| **1,000** | Baseline | `3.482 ms` | — | — |
| **2,000** | $2\times$ | `11.906 ms` | **$3.42\times$** | $4.00\times$ |
| **4,000** | $2\times$ | `43.022 ms` | **$3.61\times$** | $4.00\times$ |
| **8,000** | $2\times$ | `163.490 ms` | **$3.80\times$** | $4.00\times$ |
| **16,000** | $2\times$ | `732.957 ms` | **$4.48\times$** | $4.00\times$ |

---

### 5.4 Analyzing the Doubling Pattern ($O(n^2)$ Relationship)

#### What happens to time when `n` doubles?
Every time we double the number of sales records ($2\times$), the execution time does **not** merely double—it multiplies by roughly **$4\times$** (averaging **$3.83\times$** across all four jumps, converging right around $4\times$ as CPU warm-up overhead fades).

#### Why this proves $O(n^2)$ quadratic complexity
* In a **linear algorithm** ($O(n)$), doubling the input ($2\times$) doubles the work ($2^1 = 2\times$).
* In a **quadratic algorithm** ($O(n^2)$), doubling the input ($2\times$) squares the growth factor:

$$\text{Time Growth} = (\text{Input Multiplier})^2 = 2^2 = \mathbf{4\times}$$

Notice how rapidly the numbers escalate even within this small range:
* Moving from **1,000** to **16,000** records is only a **$16\times$** increase in data size.
* Yet execution time jumped from `3.482 ms` to `732.957 ms`—a **$210.5\times$** slowdown (approaching $16^2 = 256\times$).

At `16,000` records, the function already takes nearly three-quarters of a second (`0.73 s`), confirming that scaling up to an annual sales history of hundreds of thousands of records will cause the report to stall for minutes.

### 5.3 Runtime Extrapolations (100,000 & 1,000,000 Sales)

Using our measured baseline at **$n = 16,000$** ($T_{16,000} = 732.957\text{ ms}$) and quadratic growth ($O(n^2)$):

* **Projection for $n = 100,000$:**
  $$\text{Factor} = \left(\frac{100,000}{16,000}\right)^2 = 39.0625$$
  $$T_{100,000} \approx 732.957\text{ ms} \times 39.0625 = \mathbf{28{,}631.13\text{ ms}} \text{ (}\approx \mathbf{28.63} \text{ seconds)}$$
  *Decision:* Since the estimate is under the 2-minute (120,000 ms) threshold, it is safe to execute and verify.

* **Projection for $n = 1,000,000$:**
  $$\text{Factor} = \left(\frac{1,000,000}{16,000}\right)^2 = 3,906.25$$
  $$T_{1,000,000} \approx 732.957\text{ ms} \times 3,906.25 = \mathbf{2{,}863{,}113.28\text{ ms}} \text{ (}\approx \mathbf{47.72} \text{ minutes)}$$
  *Decision:* Not executed, as the runtime exceeds acceptable operational limits.

  ### 5.5 Executive Summary for Management (Why the Report Slows Down)

**What is happening:**
The recurring customers report works almost instantaneously on small weekly samples, but slows down dramatically—taking several minutes—when analyzing a full year of sales history.

**Why it happens (in plain terms):**
Right now, the system finds repeat buyers by taking **each individual receipt and manually comparing it one-by-one against every other receipt** in the entire history. 

* With **12 receipts**, that takes only **66 quick checks**—less than a blink of an eye.
* However, because every new receipt has to be compared against all the others, **doubling the number of sales quadruples the workload**. 
* When the system processes an annual history of **100,000 sales**, it ends up doing nearly **5 billion individual comparisons**—plus repeatedly re-reading the growing list of repeat customers to avoid writing the same name twice.

**Next steps:**
The data and business logic are completely accurate, so the numbers themselves are reliable. To make the annual report run in less than a second, we simply need to change *how* the system checks receipts—grouping them by customer in a single pass (like sorting receipts into labeled folders) rather than comparing every receipt against every other receipt.


## 6. Space Complexity Analysis & Resource Trade-offs

### 6.1 Chained Methods vs. Single-Pass Comparison (`10,000` Sales)

Comparing `cityTotalChain(sales, targetCity)` (`.map().filter().map().reduce()`) against `cityTotalSinglePass(sales, targetCity)` (`for...of`) on `10,000` synthetic records:

| Metric | `cityTotalChain` (Method Pipeline) | `cityTotalSinglePass` (Single Loop) |
| :--- | :---: | :---: |
| **Output Parity (`n = 10,000`)** | Exact match | Exact match |
| **Array Traversals (Passes)** | **4 passes** (`map` $\rightarrow$ `filter` $\rightarrow$ `map` $\rightarrow$ `reduce`) | **1 pass** (`for...of`) |
| **Intermediate Arrays Allocated** | **3 new arrays** created on the heap | **0 extra arrays** allocated |
| **Time Complexity (Big O)** | $O(n)$ | $O(n)$ |
| **Auxiliary Space Complexity (Big O)** | $O(n)$ | $O(1)$ |

---

### 6.2 Why Both Versions Have $O(n)$ Time Complexity (Big O Simplification)

Even though `cityTotalChain` traverses the collection four times ($4n$ operations) while `cityTotalSinglePass` traverses it once ($1n$ operations), **both simplify to $O(n)$ linear time**:

1. **Drop Constant Multipliers:** In Big O notation, constant factors ($4$ in $O(4n)$) are eliminated because Big O measures the **asymptotic growth rate** as $n \to \infty$, not exact CPU instruction counts.
2. **Identical Growth Shape:** If `n` multiplies by `10×`, both $4n$ and $1n$ grow proportionally by `10×`. The difference is a constant vertical offset on a graph, not a steeper curve like $O(n^2)$.

However, in **Space Complexity**, their growth curves diverge completely:
* `cityTotalChain` allocates three temporary arrays proportional to input size $n$, resulting in **$O(n)$ auxiliary memory**.
* `cityTotalSinglePass` uses only a single numeric accumulator variable (`total`), requiring **$O(1)$ constant memory** regardless of whether `sales` has `12` or `1,000,000` records.

---

### 6.3 Auxiliary Space Complexity Classification Across the Engine

*(Auxiliary space measures extra memory allocated by the function beyond the input `sales` array itself.)*

| Function | Auxiliary Space | Memory Behavior & Justification |
| :--- | :---: | :--- |
| `getSaleValue(sale)` | **$O(1)$** | Performs pure arithmetic; allocates zero variables or structures. |
| `firstSale(sales)` | **$O(1)$** | Returns a direct reference to index `0`; constant memory. |
| `getTotalSales(sales)` / `totalSalesM` | **$O(1)$** | Maintains a single numeric accumulator (`total`); `reduce` creates no intermediate arrays. |
| `getTotalUnits(sales)` / `totalUnitsM` | **$O(1)$** | Maintains a single numeric counter (`totalUnits`); constant memory. |
| `getHighestSale(sales)` | **$O(1)$** | Stores only one object reference (`highestRecord`) and one number (`highestAmount`). |
| `getAverageTicket(sales)` | **$O(1)$** | Uses two primitive variables (`validAmount`, `validCount`); constant memory. |
| `getSalesByCity(sales, city)` | **$O(1)$** | Loop version uses a single numeric accumulator and temporary string comparison; zero array allocation. |
| `cityTotalSinglePass(sales, city)` | **$O(1)$** | Single loop with one numeric accumulator; zero intermediate structures. |
| `salesByCityM(sales, city)` | **$O(n)$** | `.filter()` allocates a new subset array that, in the worst case (all sales in that city), has size $n$. |
| `cityTotalChain(sales, city)` | **$O(n)$** | Allocates three intermediate arrays (`map`, `filter`, `map`) proportional to $n$. |
| `salesByDate(sales, date)` | **$O(n)$** | `.filter()` returns a new array; worst-case size is $n$ if all transactions share the same date. |
| `totalByCity(sales)` | **$O(k) \rightarrow O(n)$** | Builds a dictionary `{ city: revenue }` with $k$ unique cities. $O(1)$ for fixed cities, but **$O(n)$ in the worst case** if every record has a distinct city name. |
| `unitsByProduct(sales)` | **$O(k) \rightarrow O(n)$** | Builds a dictionary `{ product: units }` with $k$ unique products; worst-case **$O(n)$** when all products are unique. |
| `topProductsByRevenue(sales, k)` | **$O(k) \rightarrow O(n)$** | Allocates a product dictionary, converts to an entries array (`Object.entries(productRevenues)`), sorts it via Timsort, and slices the top `k` elements. |

---

## 7. Célula Peer Review & Performance Audit Response (RENDIMIENTO.md)

**Fecha:** 18 de Noviembre de 2026  
**Revisor de la Célula (Peer Reviewer):** Mateo Restrepo (Desarrollador Par — Célula de Analítica, Cohorte Riwi)  
**Documento Auditado:** `RENDIMIENTO.md` (Master Performance Table, 1M Projection, Operational Risks & Conceptual Optimization Plan)  

### 7.1 Resumen de la Sesión de Revisión
Se compartió y socializó el documento maestro `RENDIMIENTO.md` con los miembros de la célula de desarrollo en Riwi para someter a juicio crítico las justificaciones asintóticas, las proyecciones a 1,000,000 de transacciones y la clasificación jerárquica de riesgos para la plataforma de producción.

### 7.2 Observaciones y Feedback Recibido del Compañero de Célula

#### Observación 1 (Mateo Restrepo): Presión de memoria oculta en métodos funcionales de filtrado (`salesByCityM`)
> *"En la sección de riesgos, clasificas `cityTotalChain` en Riesgo Moderado de Memoria por crear 3 arreglos en el heap, pero colocas a `salesByCityM` en Riesgo Bajo. Sin embargo, en ciudades de alta concentración de volumen como Medellín (que concentra entre el 35% y el 45% de nuestras ventas), `.filter()` va a crear un arreglo intermedio en el Heap de casi medio millón de objetos cuando tengamos 1,000,000 de registros. ¿No debería considerarse también una práctica riesgosa frente a la versión imperativa `getSalesByCity`?"*

#### Observación 2 (Mateo Restrepo): El impacto real de `.includes()` en la complejidad de `recurringClients`
> *"Muy acertada la deducción de la fórmula $\frac{n(n-1)}{2}$ para los dos bucles anidados. Pero me parece vital recalcar en la justificación que `.includes()` no es una operación $O(1)$. En el peor de los casos, si tenemos una base con muchos clientes repetidos, `.includes()` hace un escaneo lineal completo sobre el arreglo `repeats` en cada match. Eso significa que la función no es puramente $O(n^2)$ en el peor de los escenarios, sino que roza un comportamiento $O(n^3)$, lo cual explica por qué se dispara tanto el tiempo."*

---

### 7.3 Respuesta Técnica y Ajustes Implementados en el Proyecto

#### 1. Respuesta a la Observación 1 (Ajuste en la Matriz y Guía de Buenas Prácticas):
* **Veredicto Técnico:** Observación **Aceptada e Integrada**.
* **Ajuste Realizado:** 
  * Se actualizó la justificación y la categorización de riesgos en `RENDIMIENTO.md` (Sección 1 y Sección 3) para explicitar que `.filter()` en `salesByCityM` y `salesByDate` genera una alocación en el Heap de orden $O(n)$ en el peor escenario (o $O(\text{fracción de } n)$).
  * Se añadió una nota técnica formal recomendando la depreciación de `salesByCityM` en favor del acumulador directo `getSalesByCity` o `cityTotalSinglePass`, los cuales logran el mismo resultado analítico en una sola pasada lineal con **espacio auxiliar estricto $O(1)$**, blindando al motor contra pausas del Garbage Collector bajo alta concurrencia.

#### 2. Respuesta a la Observación 2 (Refinamiento del Análisis Asintótico y Plan de Optimización):
* **Veredicto Técnico:** Observación **Aceptada y Refinada**.
* **Ajuste Realizado:**
  * Se clarificó en `RENDIMIENTO.md` (Tabla Maestra y Sección 4.1) que la complejidad temporal de `recurringClients` posee un límite asintótico promedio de $O(n^2)$ debido a los bucles anidados $\frac{n(n-1)}{2}$, pero su límite superior en el peor caso (*worst-case scenario*) escala a **$O(n^3)$** debido a la búsqueda secuencial lineal interna que realiza `Array.prototype.includes()` sobre el arreglo dinámico `repeats`.
  * Se fortaleció la justificación del Plan de Optimización Conceptual (Sección 4.2), enfatizando cómo la adopción de `Set` o `Map` erradica simultáneamente ambos problemas: elimina el bucle anidado ($O(n) \to O(1)$ por iteración) y sustituye la búsqueda lineal de `.includes()` por un lookup en tabla hash en tiempo constante $O(1)$ (`Set.prototype.has()`).


# Day 2 — Recurring Clients Optimization

## 1. Understand

### Input
The input is an array of sales. Each sale is an object that may contain a `client` property.

Example:

```text
{ id: 1, client: "C01", product: "Huila Origin 500 g" }

Output
The report must return an array containing each client who appears in two or more sales.
Constraints
- The input may be empty or invalid.
- A sale may not contain a client.
- A client can appear more than twice but should only appear once in the final result.
- The marketplace requires reports with 100,000 sales to run in less than one second.
- The order of clients can differ between implementations, so results must be sorted before comparing them.
2. Examples and Edge Cases
Sales clients	Expected recurring clients
[]	[]
["C01"]	[]
["C01", "C02", "C03"]	[]
["C01", "C02", "C01"]	["C01"]
["C01", "C01", "C01"]	["C01"]
["C01", "C02", "C01", "C02"]	["C01", "C02"]


3. Brute-Force Solution
The original function, recurringClients, uses two nested loops.

For each sale, it compares that client with every later sale in the array. If the client appears again, it adds that client to the result.

This creates repeated work. With a large number of sales, the function compares many pairs of sales.
Complexity
- Time complexity: O(n²)
- Extra memory: O(r), where r is the number of recurring clients returned
This solution is acceptable for small arrays, but it becomes too slow for large datasets.
4. Optimization Idea
Instead of repeatedly searching through the sales array, store customer information while reading each sale once.
Set approach
Use two Sets:
- seenCustomers: stores clients already found.
- recurringCustomers: stores clients that appear again.
When a client appears for the first time, add them to seenCustomers. If the client is already in that Set, add them to recurringCustomers.
Map approach
Use a Map where:
- key: client
- value: number of purchases made by that client
For every sale, increase that client's purchase count. After reading all sales, return the clients whose count is greater than one.

Both Set and Map provide average constant-time lookup, O(1), with .has() and .get().
5. Implementation
Three versions were implemented:
- recurringClients(sales): original nested-loop version.
- setRecurringClients(sales): optimized version using two Sets.
- mapRecurringClients(sales): optimized version using a Map to count purchases.
The Set and Map versions read each sale once.
Complexity of optimized versions
Version	Time complexity	Extra memory
Original nested loops	O(n²)	O(r)
Set	O(n)	O(n)
Map	O(n)	O(n)


6. Testing and Verification
The three versions were tested with:
1. The Day 1 sample dataset.
2. A generated dataset of 5,000 sales.
The result arrays were copied and sorted before comparison because order may change between implementations.

For the Day 1 dataset, the recurring clients were:
["C01", "C02", "C03"]
Verification results:
Set matches original: true
Map matches original: true
5,000 sales - Set matches original: true
5,000 sales - Map matches original: true
Therefore, the Set and Map implementations return the same recurring clients as the original implementation.
Performance Results
Times were measured with console.time and console.timeEnd.
Number of sales	Original version	Set version	Map version
1,000	3.227 ms	0.306 ms	0.139 ms
10,000	262.9 ms	1.202 ms	0.726 ms
100,000	Not measured: O(n²) is not reasonable	12.548 ms	5.061 ms


Conclusion: Time vs. Memory Trade-Off
The optimized solutions use more memory because they store customer information in a Set or Map. Their extra memory cost is O(n).

However, this memory cost is worthwhile because it removes repeated searches through the sales array. The original version becomes much slower as the number of sales grows, while the Set and Map versions grow approximately linearly.

Both optimized solutions processed 100,000 sales in less than one second:
- Set: 12.548 ms
- Map: 5.061 ms
The optimization improves the recurring-clients report enough to meet the marketplace requirement

# Mini Challenge — Sliding Window and Two Pointers

## 1. Best Week of Sales

### Problem

The goal is to find the consecutive seven-day period with the highest total sales.

The September daily sales data contains 30 values, measured in thousands of Colombian pesos. The window size is:

```text
k = 7 days
The function returns:
- maxTotal: the largest total of any seven consecutive days;
- startDay: the human-readable day number where that best week begins.
2. Brute-Force Approach
The bestWeekBrute(days, k) function tries every possible starting day.

For each starting day, it adds the next k daily values from zero. Then it moves one day forward and repeats the calculation.
Complexity
The brute-force complexity is:
O(n × k)
It checks approximately n possible windows and sums k days for every window.

When k is always fixed at 7, this behaves similarly to O(n), but it still repeats work by recalculating almost the same seven values for every new window.
3. Sliding-Window Optimization
New concept: fixed-size sliding window
A sliding window is a consecutive group of values with a fixed size.

Instead of adding all seven values again for every week, the optimized function:
1. Calculates the first seven-day window once.
2. Moves the window one position to the right.
3. Subtracts the day that leaves the window.
4. Adds the day that enters the window.
The update rule is:
new total = previous total - leaving day + entering day
First Three Window Positions
Window	Days	Calculation	Total
1	Days 1–7	320 + 410 + 280 + 390 + 510 + 620 + 700	3,230
2	Days 2–8	3,230 - 320 + 300	3,210
3	Days 3–9	3,210 - 410 + 290	3,090


September Result
Both implementations returned:
{ maxTotal: 3670, startDay: 24 }
Therefore, the best seven-day period starts on day 24 and has total sales of:
$3,670,000 COP
Sliding-Window Complexity
Time: O(n)
Extra memory: O(1)
The first window takes k additions. Every later position takes one subtraction and one addition. The function stores only a few variables.
4. Best-Week Verification and Timing
Dataset	Brute-force result	Sliding-window result	Results match?
September data	{ maxTotal: 3670, startDay: 24 }	{ maxTotal: 3670, startDay: 24 }	Yes
100,000 random days	{ maxTotal: 6536, startDay: 3711 }	{ maxTotal: 6536, startDay: 3711 }	Yes


Dataset	Brute force	Sliding window
September data	0.039 ms	0.024 ms
100,000 random days	1.665 ms	0.361 ms


The optimized version returns the same result and avoids repeated additions.
5. Closest Pair Within a Budget
Problem
The function closestPairWithinBudget(products, budget) must find two different products whose total is:
- less than or equal to the budget;
- as close as possible to that budget.
If no two products fit within the budget, the function returns null.
6. Two-Pointer Technique
New concept: numeric sorting
The products must first be sorted from lowest price to highest price.

A numeric comparator is required because JavaScript’s default sort can treat numbers as text. The catalogue is sorted by product price before searching.
New concept: two pointers
After sorting:
- left starts at the cheapest product.
- right starts at the most expensive product.
Rules:
If the sum is greater than the budget:
move the right pointer left to reduce the total.

If the sum is less than or equal to the budget:
save the pair if it is the best total so far,
then move the left pointer right to try a larger total.
The loop stops when both pointers meet. This guarantees the function always uses two different products.
7. Pointer Trace for a $100,000 Budget
Left product	Right product	Sum	Decision
Filtros de papel x100 — 18,000	Molino manual — 120,000	138,000	Over budget: move right pointer left
Filtros de papel x100 — 18,000	Prensa francesa — 95,000	113,000	Over budget: move right pointer left
Filtros de papel x100 — 18,000	Origen Huila 1 kg — 79,000	97,000	Valid: save as best pair and move left pointer right
Origen Nariño 250 g — 26,000	Origen Huila 1 kg — 79,000	105,000	Over budget: move right pointer left
Origen Nariño 250 g — 26,000	Origen Sierra 500 g — 45,000	71,000	Valid, but lower than 97,000: move left pointer right
Taza de cerámica — 35,000	Origen Sierra 500 g — 45,000	80,000	Valid, but lower than 97,000: move left pointer right
Origen Huila 500 g — 42,000	Origen Sierra 500 g — 45,000	87,000	Valid, but lower than 97,000: pointers meet and search ends


The best valid pair is:
Filtros de papel x100 + Origen Huila 1 kg = $97,000
8. Closest-Pair Tests
Budget	Result	Valid?
$100,000	Filtros de papel x100 + Origen Huila 1 kg = $97,000	Yes
$140,000	Origen Sierra 500 g + Prensa francesa = $140,000	Yes
$40,000	null	Yes, no pair fits within the budget


9. Closest-Pair Complexity
The two-pointer search after sorting is O(n).

However, sorting the products costs:
O(n log n)
Therefore, the complete function has:
Time: O(n log n)
Extra memory: O(n) when a copied array is sorted
Conclusion
The sliding-window solution finds the best sales week in O(n) time by reusing the previous window total.

The two-pointer solution finds the closest valid product pair efficiently after sorting the catalogue. Its total complexity is O(n log n) because sorting is required before the O(n) pointer search.

---

# Week 1 Closing Summary — Analytics Engine v1.0

## What was built across the 12 mini challenges

1. **Repository and data:** created the sales data model and recorded edge cases.
2. **Daily numbers:** built core revenue, units, maximum-sale, and average-ticket indicators.
3. **Loops to methods:** added functional equivalents, groupings, rankings, and parity checks.
4. **Analytics v0.1:** assembled the first console report.
5. **Cost of reports:** added generated datasets, operation counters, and benchmark evidence.
6. **Slow report diagnosis:** identified the nested recurring-client search as the bottleneck.
7. **Time, memory, and pipelines:** compared chained transformations with a single-pass city total.
8. **Analytics v0.2:** documented the performance diagnosis and optimization plan.
9. **Recurring clients:** replaced nested scans with Set and Map implementations and verified parity.
10. **Gift combos and frequencies:** added complement lookup, product stars by city, and the first single-purchase client.
11. **Best streak and budget:** added a fixed-size sliding window and a sorted two-pointer search.
12. **Analytics v1.0:** integrated all optimized analyses into one command-line product, benchmarked it, and documented how to run it.

## Resolution strategy used throughout

Every optimization followed the same six-stage method:

1. **Understand:** identify inputs, outputs, constraints, and edge cases.
2. **Examples:** work through small normal and boundary cases.
3. **Brute force:** implement the direct solution first and classify its cost.
4. **Optimize:** identify repeated work and choose an appropriate structure or pattern.
5. **Implement:** preserve the required result shape and error handling.
6. **Test:** compare sorted outputs or exact results, test boundaries, and measure realistic input sizes.

## Final engineering decisions

- A `Map` replaces repeated client scans for recurring-client and frequency problems.
- A fixed-size sliding window reuses the previous week total rather than re-summing seven values.
- Two pointers search a numerically sorted catalogue without trying every pair.
- `src/report.js` selects Day 1 data by default or generated data with `node src/report.js <n>`.
- The v1.0 report calls only non-quadratic analytics functions; performance evidence is recorded in `RENDIMIENTO.md`.

## Delivery checks

- `node src/verify.js` passed the functional parity and edge-case checks.
- `node src/report.js` produced the Day 1 report.
- `node src/report.js 100000` produced all report sections in under five seconds.
- README, performance evidence, and this weekly close were updated for the v1.0 release.
