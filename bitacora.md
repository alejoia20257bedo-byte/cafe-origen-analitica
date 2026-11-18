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