# Performance & Scaling Summary — Café Origen Analytics Engine

**Project:** Café Origen — Analytics Engine (`v0.1` $\rightarrow$ `v1.0`)  
**Runtime:** Node.js (V8 Engine)

---

## 1. Overview
This report summarizes how fast each function in the Café Origen analytics engine runs, how it behaves when scaled to **1,000,000 sales**, what production risks were identified, and how the **v1.0** release resolved the main bottlenecks.

---

## 2. Complexity & Runtime Breakdown ($n = 10{,}000$ Baseline)

| Complexity Class | Functions | How It Works | Measured Time ($n = 10{,}000$) |
| :--- | :--- | :--- | :--- |
| **$O(1)$ Time, $O(1)$ Space** | `getSaleValue`, `firstSale` | Direct arithmetic or index lookup (`sales[0]`). Zero loops or extra memory. | `< 0.001 ms` |
| **$O(n)$ Time, $O(1)$ Space** | `getTotalSales`, `totalSalesM`, `getTotalUnits`, `totalUnitsM`, `getHighestSale`, `getAverageTicket`, `getSalesByCity`, `cityTotalSinglePass` | Single pass over the sales array using simple scalar accumulators. Zero intermediate arrays. | `0.053 ms – 0.407 ms` |
| **$O(n)$ Time, $O(k)$ / $O(m)$ / $O(n)$ Space** | `totalRevenuePerCity`, `UnitsSoldPerProduct`, `topProductsByRevenue`, `salesByDate`, `salesByCityM`, `cityTotalChain` | Single or multi-pass aggregations/filters. Dictionary keys are bounded by unique cities/products, whereas `.filter()` / `.map()` chains allocate extra arrays on the heap. | `0.139 ms – 0.573 ms` |
| **$O(n^2)$ Time** *(worst-case $O(n^3)$)* | `recurringClients` *(legacy v0.1)* | Nested loops ($\frac{n(n-1)}{2}$ comparisons) plus linear `.includes()` scans on the growing `repeats` array. | `244.98 ms` ($n=10k$)<br>`732.96 ms` ($n=16k$) |

---

## 3. Scaling Projection to 1,000,000 Sales

* **$O(1)$ Functions:** Remain instantaneous (`< 1 ms`).
* **$O(n)$ Functions:** Scale `100×` from `10,000` to `1,000,000` records, completing in **`5.3 ms – 57.3 ms`**—well within real-time dashboard limits.
* **Legacy `recurringClients` ($O(n^2)$):** Scales `10,000×` from `10,000` records (or `3,906.25×` from `16,000`), exploding to **~40.83–47.72 minutes** of continuous 100% CPU usage. Because Node.js runs on a single-threaded event loop, this would freeze the server and cause `504 Gateway Timeout` errors.

---

## 4. Operational Risk Tiers (Highest to Lowest)

1. **Tier 1 — Critical Risk (CPU & Event Loop Freeze):**
   * `recurringClients` (legacy nested-loop version): freezes Node.js at large scale.
2. **Tier 2 — Moderate Risk (Memory & Garbage Collection Pressure):**
   * `cityTotalChain`: runs 4 passes and creates 3 intermediate arrays (`.map().filter().map().reduce()`), allocating ~60 MB of transient heap per 1M-row call and risking Out-Of-Memory (OOM) crashes under concurrent traffic.
3. **Tier 3 — Low / Controlled Risk:**
   * Grouped dictionaries (`totalRevenuePerCity`, `UnitsSoldPerProduct`, `topProductsByRevenue`) bounded by small city/product counts, and slice filters (`salesByDate`, `salesByCityM`—flagged during peer review because `.filter()` allocates $O(n)$ heap arrays for high-volume cities like Medellín).
4. **Tier 4 — Minimal Risk:**
   * Single-pass accumulators (`cityTotalSinglePass`, `getTotalSales`, `getTotalUnits`, `getHighestSale`, `getAverageTicket`, `getSalesByCity`, `firstSale`, `getSaleValue`) with $O(1)$ auxiliary memory and zero heap array allocations.

---

## 5. v1.0 Release Evidence (Problem Solved)

In **v1.0**, the legacy `recurringClients` function was replaced with `mapRecurringClients` (using a `Map` for $O(1)$ average lookups), and **no function called by `src/report.js` is $O(n^2)$**.

| Dataset | v0.1 Legacy Metric Builder | v1.0 Metric Builder | Result |
|---:|---:|---:|---|
| **10,000 sales** | `279.522 ms` | `30.213 ms` | **~9.3× faster** |
| **100,000 sales** | Timed out (`> 30 s` limit) | `57.565 ms` | Completed cleanly |

* Full CLI execution (`node src/report.js 100000`): **`0.11 seconds`**.

---

## 6. Key Recommendations & Takeaways
1. Use `Map` or `Set` ($O(n)$) instead of nested loops + `.includes()` ($O(n^2)$–$O(n^3)$) for client recurrence and frequency checks.
2. Prefer single-pass loops (`cityTotalSinglePass`, `getSalesByCity`) over chained array pipelines (`cityTotalChain`, `salesByCityM`) to avoid unnecessary heap allocations and GC pauses.
3. Keep all production analytics functions at $O(n)$ or $O(n \log n)$ so large datasets run in milliseconds rather than minutes.
