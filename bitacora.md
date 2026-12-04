# Bitácora Summary — Café Origen Analytics Engine

This document summarizes the engineering logbook for the **Café Origen** analytics engine, covering the initial data audit, bug fixes, algorithm designs, optimizations, and the **v1.0** release.

---

## 1. Data Audit & Edge Cases (12-Record Sample)
Each sale record contains 7 fields: `id`, `fecha` (ISO date), `cliente`, `producto`, `ciudad`, `cantidad`, and `precio` (COP).

Two key data-quality edge cases were caught early:
1. **Inconsistent city casing & whitespace:**
   * Record `id: 1` had `"Medellín"` while `id: 5` had `"medellín"` (and inputs could include trailing spaces like `"Bogotá "`).
   * **Fix:** Normalize city strings with `.trim().toLowerCase()` and map them to canonical names (`Medellín`, `Bogotá`, `Cali`, `Pereira`) so totals aren't split into duplicate buckets.
2. **Zero-quantity sales & empty arrays:**
   * Record `id: 8` had `cantidad: 0`, and filtering by a date with no sales (`"2026-09-30"`) produces an empty array `[]`.
   * **Fix:** `getAverageTicket` / `ticketPromedio` only counts sales where `cantidad > 0` and explicitly returns `0` when the array is empty or `validCount === 0`, preventing `0 / 0 = NaN`.

---

## 2. Core Metrics & Method Pipelines
* **Core indicators:** Built and dry-run verified `valorVenta` (`getSaleValue`), `totalVendido` (`getTotalSales`), `unidadesVendidas` (`getTotalUnits`), `ventaMayor` (`getHighestSale`), `ticketPromedio` (`getAverageTicket`), and `ventasPorCiudad` (`getSalesByCity`).
* **Functional equivalents & groupings:** Added `totalSalesM`, `totalUnitsM`, `salesByCityM`, `totalByCity`, `unitsByProduct`, and `topProductsByRevenue` using `.reduce()`, `.filter()`, `Object.entries()`, `.sort()`, and `.slice()` without mutating the original `sales` array.
* **Time vs. Memory trade-off (`cityTotalChain` vs. `cityTotalSinglePass`):**
  * Both run in $O(n)$ time.
  * However, `cityTotalChain` (`.map().filter().map().reduce()`) traverses the array **4 times** and allocates **3 intermediate arrays** ($O(n)$ space), whereas `cityTotalSinglePass` (`for...of`) uses **1 pass** and **0 extra arrays** ($O(1)$ space).

---

## 3. Benchmarks & Optimizations

### A. Operation-Count Benchmarks (`100` to `100,000` Sales)
* **`firstSale` ($O(1)$):** Stays flat at **1 operation** regardless of dataset size.
* **`getTotalSales`, `getHighestSale`, `totalByCity` ($O(n)$):** Scale proportionally by **10×** whenever the dataset grows by **10×**.

### B. Recurring Clients Optimization (`recurringClients`)
* **Problem:** The original nested-loop implementation compared every sale against every later sale ($\frac{n(n-1)}{2}$ comparisons). Doubling the dataset **quadrupled** runtime ($O(n^2)$).
* **Solution:** Replaced nested scans with single-pass $O(n)$ hash-based lookups:
  * `setRecurringClients`: uses two `Set`s (`seenCustomers` and `recurringCustomers`).
  * `mapRecurringClients`: uses a `Map` to count purchases per client.
* **Measured Impact (`100,000` sales):**
  * Original ($O(n^2)$): Not practical (timed out).
  * `Set` version: **`12.548 ms`**
  * `Map` version: **`5.061 ms`**

### C. Sliding Window & Two Pointers
* **Best Week of Sales (`bestWeek`):**
  * Replaced the brute-force $O(n \times k)$ approach with a fixed-size **7-day sliding window** ($O(n)$ time, $O(1)$ space) using `new total = previous total - leaving day + entering day`.
  * September result: `{ maxTotal: 3670, startDay: 24 }` (`$3,670,000 COP`). On `100,000` random days, runtime improved from `1.665 ms` to `0.361 ms`.
* **Closest Pair Within Budget (`closestPairWithinBudget`):**
  * Sorts products numerically by price ($O(n \log n)$), then moves `left` and `right` pointers inward ($O(n)$) to find the closest pair $\le$ budget without testing every combination.
  * Example (`$100,000` budget): `Filtros de papel x100 + Origen Huila 1 kg = $97,000`.

---

## 4. Week 1 Closing Summary (Analytics Engine v1.0)
* **Methodology:** Every optimization followed 6 steps: *Understand $\rightarrow$ Examples $\rightarrow$ Brute force $\rightarrow$ Optimize $\rightarrow$ Implement $\rightarrow$ Test*.
* **Final Architecture:**
  * `Map` replaces nested scans for recurring-client and frequency metrics.
  * Fixed-size sliding window finds the best 7-day sales streak in $O(n)$.
  * Two pointers search a numerically sorted catalog in $O(n \log n)$.
  * `src/report.js` calls only non-quadratic functions.
* **Delivery Checks:**
  * `node src/verify.js` passed functional parity and edge-case checks.
  * `node src/report.js` produced the Day 1 report.
  * `node src/report.js 100000` completed all report sections in under 5 seconds (`0.11 s`).
