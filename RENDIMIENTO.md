# Master Performance & Algorithmic Complexity Report (RENDIMIENTO.md)
**Project:** Café Origen — Analytics Engine v0.1  
**Runtime Environment:** Node.js (V8 Engine)  
**Audit Date:** November 2026  
**Auditor / Engineering Lead:** Analytics Squad — Riwi  

---

## 1. Master Performance Table

This comprehensive matrix covers every function in the Café Origen analytics engine: Day 1 core metrics (both imperative loop and functional method implementations), catalog and geographic aggregations, ranking classifications, customer recurrence detection, and both regional pipeline architectural variants.

| Function Name | Business Purpose / Transformation | Time Complexity (Big O) | Space Complexity (Auxiliary Big O) | Code Justification (Loops, Nested Scans, Hash Lookups & Intermediate Arrays) | Measured Evidence ($n = 10{,}000$) |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `getSaleValue(sale)` | Computes the monetary line total ($quantity \times price$) for an individual transaction. | $O(1)$ | $O(1)$ | Direct arithmetic multiplication guarded by scalar type checks. Executes zero loops and allocates no auxiliary memory. | $1$ evaluation<br>`0.001 ms` |
| `firstSale(sales)` / `firstSaleInstrumented` | Retrieves the initial chronological transaction record for data auditing and baseline verification. | $O(1)$ | $O(1)$ | Direct indexed access (`sales[0]`). Accesses contiguous memory address in constant time with zero traversals. | **$1$ operation** (MiniReto 5)<br>`0.0003 ms` |
| `getTotalSales(sales)` | Accumulates gross sales revenue in COP across the entire historical transaction log. | $O(n)$ | $O(1)$ | Single linear imperative loop (`for...of`) visiting each sale exactly once. Maintains a primitive scalar accumulator (`total`) on the call stack. | **$10{,}000$ operations** (MiniReto 5)<br>`0.407 ms` |
| `totalSalesM(sales)` | Declarative variant of total revenue utilizing functional programming with native array methods. | $O(n)$ | $O(1)$ | Invokes `.reduce()`, linearly traversing $n$ elements in a single pass. Does not allocate intermediate arrays; accumulates strictly in a primitive scalar. | $10{,}000$ iterations<br>`0.086 ms` |
| `getTotalUnits(sales)` | Computes the total physical units sold (bags of whole-bean coffee, French presses, grinders). | $O(n)$ | $O(1)$ | Single linear imperative loop (`for...of`) with numeric type validation. Maintains a primitive scalar counter (`totalUnits`). | $10{,}000$ operations<br>`0.103 ms` |
| `totalUnitsM(sales)` | Declarative variant of total physical units sold using a functional reduction pipeline. | $O(n)$ | $O(1)$ | Single linear traversal via `.reduce()`. Accumulates counts in constant space without intermediate buffers. | $10{,}000$ iterations<br>`0.053 ms` |
| `getHighestSale(sales)` / `getHighestSaleInstrumented` | Identifies and returns the complete transaction object corresponding to the largest single purchase value. | $O(n)$ | $O(1)$ | Single linear traversal evaluating $n - 1$ conditional comparisons (`currentAmount > highestAmount`). Stores only two references in memory (`highestRecord`, `highestAmount`). | **$9{,}999$ operations** (MiniReto 5)<br>`0.064 ms` |
| `getAverageTicket(sales)` | Computes the average transaction value (ticket promedio) strictly for valid orders ($quantity > 0$). | $O(n)$ | $O(1)$ | Single pass over the collection updating two scalars (`validAmount` and `validCount`). Final division is guarded against zero division ($0/0 = \text{NaN}$). | $10{,}000$ iterations<br>`0.134 ms` |
| `getSalesByCity(sales, city)` | Computes accumulated revenue for a specific city with whitespace trimming and case normalization. | $O(n)$ | $O(1)$ | Linear traversal (`for...of`). Compares normalized city string in each iteration and increments a scalar accumulator. Auxiliary memory is constant. | $10{,}000$ iterations<br>`0.242 ms` |
| `salesByCityM(sales, city)` | Declarative city revenue calculation via chained functional methods (`.filter().reduce()`). | $O(n)$ | $O(n)$ | Executes 2 linear passes. `.filter()` allocates a new heap array sized to the matching city records (up to $n$ in worst case), followed by `.reduce()`. | Passes: $10{,}000$ in filter + $2{,}514$ in reduce<br>`0.226 ms` |
| `totalRevenuePerCity(sales)` / `totalByCity` | Groups and aggregates gross sales revenue partitioned by canonical city (`Medellín`, `Bogotá`, etc.). | $O(n)$ | $O(k)$ | Single loop normalizing city names and performing dictionary key lookups/updates (`acc[cleanCity]`). Hash lookup runs in amortized $O(1)$. Auxiliary space is bounded by $k$ unique cities ($k \ll n$). | **$10{,}000$ operations** (MiniReto 5)<br>`0.573 ms` |
| `UnitsSoldPerProduct(sales)` / `unitsByProduct` | Groups and sums physical units sold partitioned by catalog product title. | $O(n)$ | $O(k)$ | Single linear loop updating a dictionary map. Auxiliary heap space is strictly bounded by catalog cardinality ($k$ unique products, where $k \ll n$). | $10{,}000$ operations<br>`0.284 ms` |
| `topProductsByRevenue(sales, k)` | Groups revenue by product, sorts descendingly, and extracts the top $k$ highest-grossing products. | $O(n + m \log m)$ $\approx O(n)$ | $O(m)$ | 1 `.reduce()` pass to group ($O(n)$), `Object.entries()` to extract $m$ product pairs, `.sort()` Timsort ($O(m \log m)$), and `.slice(0, k)`. Since $m \ll n$, the dominant runtime is linear $O(n)$. | $10{,}000$ reduce + 5-key sort/slice<br>`0.223 ms` |
| `salesByDate(sales, date)` | Filters and returns an array slice containing all transaction records matching an exact target date (`YYYY-MM-DD`). | $O(n)$ | $O(n)$ | Single linear pass via `.filter()`. In the worst-case scenario (all transactions share the same date), allocates a new heap array containing all $n$ records. | $10{,}000$ filter evaluations<br>`0.139 ms` |
| `recurringClients(sales)` | Detects and extracts unique client identifiers who have placed two or more purchases across sales history. | $O(n^2)$ <br>*(Worst case: $O(n^3)$)* | $O(u)$ | Nested loops (outer `for` $i$, inner `for` $j = i + 1$). Executes $\frac{n(n-1)}{2}$ direct comparisons. Furthermore, each match invokes `.includes()`, which linearly scans the dynamic `repeats` array ($O(m)$ scan), pushing worst-case complexity toward $O(n^3)$. | **$49{,}995{,}000$ comparisons**<br>`244.98 ms` ($n=10k$)<br>`732.96 ms` ($n=16k$) |
| `cityTotalChain(sales, city)` | Computes city revenue using an unoptimized 4-method chain (`.map().filter().map().reduce()`). | $O(n)$ | $O(n)$ | Performs **4 sequential collection traversals**. Allocates **3 intermediate heap arrays**: transformed objects ($n$), filtered records ($m \le n$), and mapped numeric values ($m \le n$), exerting severe Garbage Collection (GC) pressure. | $25{,}000+$ pipeline operations<br>`0.352 ms` |
| `cityTotalSinglePass(sales, city)` | Computes city revenue in a single optimized traversal with zero intermediate allocations. | $O(n)$ | $O(1)$ | Single imperative loop (`for...of`) maintaining a primitive numeric accumulator `total`. Zero intermediate array allocations on the V8 heap. | $10{,}000$ iterations (1 pure pass)<br>`0.239 ms` |

---

## 2. Projection Section (Scaling to 1,000,000 Sales)

To determine how the analytics engine will behave when Café Origen expands to **$1{,}000{,}000$ annual sales transactions** ($100\times$ larger than our baseline $n = 10{,}000$ dataset, or $62.5\times$ larger than $n = 16{,}000$), we extrapolate execution runtimes according to their theoretical Big O algorithmic class:

1. **Constant Functions ($O(1)$):**  
   Scale Multiplier: **$1\times$**. Execution latency remains completely flat and virtually instantaneous ($< 1\text{ ms}$).
2. **Linear Functions ($O(n)$):**  
   Scale Multiplier: **$100\times$** (proportional to data volume growth). Processing runtimes scale from sub-millisecond fractions to the single-digit or low tens of milliseconds ($5\text{ ms} - 58\text{ ms}$), remaining fully responsive for real-time web dashboards.
3. **Quadratic Functions ($O(n^2)$ — `recurringClients`):**  
   Scale Multiplier: **$100^2 = 10{,}000\times$** (growth scales with the square of the input multiplier). Sub-second runtimes explode into **tens of minutes or hours**, freezing the single-threaded Node.js event loop.

### 2.1 Projected Runtime Table ($n = 1{,}000{,}000$)

| Function Name | Complexity Class | Baseline Measured Time ($n = 10{,}000$) | Scale Factor ($10k \to 1M$) | Projected Runtime ($n = 1{,}000{,}000$) | Operational Production Impact |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `getSaleValue` | $O(1)$ | $0.0010\text{ ms}$ | $1\times$ | **$0.0010\text{ ms}$** | Instantaneous ($< 1\text{ ms}$). Zero impact. |
| `firstSale` | $O(1)$ | $0.0003\text{ ms}$ | $1\times$ | **$0.0003\text{ ms}$** | Instantaneous ($< 1\text{ ms}$). Zero impact. |
| `getTotalSales` | $O(n)$ | $0.4070\text{ ms}$ | $100\times$ | **$40.70\text{ ms}$** ($0.041\text{ s}$) | Fast and reliable. Suitable for real-time requests. |
| `totalSalesM` | $O(n)$ | $0.0860\text{ ms}$ | $100\times$ | **$8.60\text{ ms}$** ($0.009\text{ s}$) | Highly efficient; JIT-optimized by V8 engine. |
| `getTotalUnits` | $O(n)$ | $0.1030\text{ ms}$ | $100\times$ | **$10.30\text{ ms}$** ($0.010\text{ s}$) | Negligible latency. Instant response. |
| `totalUnitsM` | $O(n)$ | $0.0530\text{ ms}$ | $100\times$ | **$5.30\text{ ms}$** ($0.005\text{ s}$) | Negligible latency. Zero noticeable overhead. |
| `getHighestSale` | $O(n)$ | $0.0640\text{ ms}$ | $100\times$ | **$6.40\text{ ms}$** ($0.006\text{ s}$) | Negligible latency. Single contiguous memory scan. |
| `getAverageTicket` | $O(n)$ | $0.1340\text{ ms}$ | $100\times$ | **$13.40\text{ ms}$** ($0.013\text{ s}$) | Fluid and responsive. |
| `getSalesByCity` | $O(n)$ | $0.2420\text{ ms}$ | $100\times$ | **$24.20\text{ ms}$** ($0.024\text{ s}$) | Fully acceptable for analytical reporting. |
| `salesByCityM` | $O(n)$ | $0.2260\text{ ms}$ | $100\times$ | **$22.60\text{ ms}$** ($0.023\text{ s}$) | Fast compute, but allocates ~250k objects on the heap. |
| `totalRevenuePerCity` | $O(n)$ | $0.5730\text{ ms}$ | $100\times$ | **$57.30\text{ ms}$** ($0.057\text{ s}$) | Stays well below the 100 ms human perceptual threshold. |
| `UnitsSoldPerProduct` | $O(n)$ | $0.2840\text{ ms}$ | $100\times$ | **$28.40\text{ ms}$** ($0.028\text{ s}$) | Minimal CPU consumption and memory overhead. |
| `topProductsByRevenue` | $O(n)$ | $0.2230\text{ ms}$ | $100\times$ | **$22.30\text{ ms}$** ($0.022\text{ s}$) | Sorting cost is trivial ($m=5$ catalog keys). |
| `salesByDate` | $O(n)$ | $0.1390\text{ ms}$ | $100\times$ | **$13.90\text{ ms}$** ($0.014\text{ s}$) | Fast runtime; memory depends on target day volume. |
| `cityTotalSinglePass` | $O(n)$ | $0.2390\text{ ms}$ | $100\times$ | **$23.90\text{ ms}$** ($0.024\text{ s}$) | **Optimal.** Zero Garbage Collection pressure. |
| `cityTotalChain` | $O(n)$ | $0.3520\text{ ms}$ | $100\times$ | **$35.20\text{ ms}$** ($0.035\text{ s}$) | Acceptable runtime, but **Heap OOM risk** from 3M object allocations. |
| **`recurringClients`** | **$O(n^2)$** | **$244.98\text{ ms}$** | **$10{,}000\times$** | **$2{,}449{,}760\text{ ms}$** $\approx \mathbf{40.83\text{ minutes}}$ | **CRITICAL FAILURE.** Node.js Event Loop freeze, leading to HTTP 504 timeouts. |

> [!NOTE]
> **Cross-Validation Projection (Baseline $n = 16{,}000$):**  
> Validating against our empirical benchmark at $n = 16{,}000$ ($T_{16,000} = 732.957\text{ ms}$):  
> $$\text{Scale Factor} = \left(\frac{1{,}000{,}000}{16{,}000}\right)^2 = (62.5)^2 = 3{,}906.25$$
> $$T_{1{,}000{,}000} \approx 732.957\text{ ms} \times 3{,}906.25 = 2{,}863{,}113\text{ ms} \approx \mathbf{47.72\text{ minutes}}$$  
> Both baseline projections converge on the exact same engineering conclusion: the report degrades from a fraction of a second into over $40$ continuous minutes of 100% CPU lockup.

---

## 3. Operational Risks Section (Ranked Highest to Lowest)

### 3.1 Ranking Methodology & Risk Criteria
Functions are prioritized from highest operational risk to lowest risk as volume scales according to two strict engineering criteria:
1. **Asymptotic Time Growth Rate (CPU & Event Loop Starvation):** Node.js runs on a single-threaded asynchronous event loop. Any synchronous algorithmic task exceeding $O(n)$ monopolizes the CPU core, completely preventing the process from servicing concurrent HTTP requests and causing application-wide timeouts.
2. **Auxiliary Memory Allocation & Garbage Collection Pressure (Heap Overhead / GC Pauses):** Linear $O(n)$ functions that allocate multiple temporary arrays risk memory fragmentation, triggering heavy V8 "Stop-the-World" Garbage Collection pauses and catastrophic Out-Of-Memory (OOM) crashes in memory-constrained containers (e.g., 512 MB or 1 GB on Cloud Run / AWS ECS).

---

```mermaid
flowchart TD
    subgraph CRITICAL_RISK["1. CRITICAL OPERATIONAL RISK (CPU & Event Loop Freeze)"]
        RC["recurringClients: O(n²) / worst-case O(n³)"]
    end

    subgraph MODERATE_RISK["2. MODERATE MEMORY RISK (GC Pressure & Heap Spikes)"]
        RM1["cityTotalChain: O(n) time, O(n) auxiliary space (4 passes, 3 intermediate arrays)"]
        RM2["Unbounded multi-step transformation pipelines"]
    end

    subgraph LOW_RISK["3. LOW / CONTROLLED MEMORY RISK (Bounded by Catalog / Date)"]
        RB1["totalRevenuePerCity / totalByCity: O(n) time, O(k) space"]
        RB2["UnitsSoldPerProduct / unitsByProduct: O(n) time, O(k) space"]
        RB3["topProductsByRevenue: O(n) time, O(m) space"]
        RB4["salesByDate / salesByCityM: O(n) time, O(slice) space"]
    end

    subgraph MINIMAL_RISK["4. MINIMAL RISK (Single-Pass Accumulators & O(1) Memory)"]
        RMN1["cityTotalSinglePass: O(n) time, O(1) space"]
        RMN2["getTotalSales / totalSalesM: O(n) time, O(1) space"]
        RMN3["getTotalUnits / totalUnitsM: O(n) time, O(1) space"]
        RMN4["getHighestSale & getAverageTicket: O(n) time, O(1) space"]
        RMN5["getSaleValue & firstSale: O(1) time, O(1) space"]
    end

    CRITICAL_RISK --> MODERATE_RISK
    MODERATE_RISK --> LOW_RISK
    LOW_RISK --> MINIMAL_RISK
```

---

### 3.2 Tier-by-Tier Operational Breakdown

#### Tier 1: Critical Operational Risk
* **Target Functions:** `recurringClients(sales)`
* **Complexity:** Time $O(n^2)$ (Worst case: $O(n^3)$ due to `.includes()`) | Space $O(u)$
* **Production Failure Mode:**  
  This represents the single largest vulnerability in the engine. At $1{,}000{,}000$ records, the function executes $\approx 5 \times 10^{11}$ comparisons. Because Node.js cannot multithread synchronous JavaScript execution, this single function freezes the process for over 40 minutes. Inbound HTTP requests queue until connection pools exhaust, Kubernetes health probes fail marking the container as dead, and API gateways return `504 Gateway Timeout`.

#### Tier 2: Moderate Memory Risk
* **Target Functions:** `cityTotalChain(sales, targetCity)`
* **Complexity:** Time $O(n)$ | Space $O(n)$
* **Production Failure Mode:**  
  While runtime remains linear (~35 ms for 1M records), chaining `.map().filter().map().reduce()` allocates three massive intermediate arrays on the V8 heap:
  * First `.map()` creates an array of 1,000,000 newly allocated `{ city, value }` objects (~48 MB).
  * `.filter()` creates an array holding ~250,000 object references (~10 MB).
  * Second `.map()` creates an array holding ~250,000 numeric primitives (~2 MB).
  
  Under concurrent traffic (e.g., 20 simultaneous requests), this single function demands over 1.2 GB of transient heap space. This triggers aggressive GC mark-sweep cycles (introducing hundreds of milliseconds in GC latency spikes) and risks triggering fatal `JavaScript heap out of memory` process termination.

#### Tier 3: Low / Controlled Memory Risk
* **Target Functions:** `totalRevenuePerCity`, `UnitsSoldPerProduct`, `topProductsByRevenue`, `salesByDate`, `salesByCityM`
* **Complexity:** Time $O(n)$ | Space $O(k)$ or $O(\text{slice})$
* **Production Failure Mode:**  
  * For `totalRevenuePerCity` and `UnitsSoldPerProduct`, auxiliary memory is bounded by $k$ (unique cities $k \le 32$ or catalog products $k \le 100$). Because $k$ is a fixed business constant independent of dataset size $n$, the heap footprint never exceeds a few kilobytes.
  * In `topProductsByRevenue`, Timsort executes only on the aggregated $m$ keys ($m = 5$), completing in microsecond time.
  * In `salesByDate` and `salesByCityM`, memory allocation is restricted to the specific subset of matching records, which remains manageable if paginated.

#### Tier 4: Minimal Operational Risk
* **Target Functions:** `cityTotalSinglePass`, `getTotalSales`, `totalSalesM`, `getTotalUnits`, `totalUnitsM`, `getHighestSale`, `getAverageTicket`, `getSalesByCity`, `firstSale`, `getSaleValue`
* **Complexity:** Time $O(1)$ or $O(n)$ | Space $O(1)$
* **Production Failure Mode:**  
  These functions adhere to production-grade high-performance computing standards. They perform either instant index lookups or a single linear pass using primitive scalars or stack references. **They allocate zero intermediate arrays on the heap**. Processing 1,000,000 records completes in less than 45 milliseconds with zero GC pause overhead.

---

## 4. Optimization Plan (Conceptual Design Only)

> [!IMPORTANT]
> **Strict Conceptual Design:** This section provides architectural blueprints and analytical justifications without incorporating executable application code, fulfilling the assignment requirements.

### 4.1 Root Cause & Repeated Work Analysis
Auditing `recurringClients` reveals two compounding layers of algorithmic redundancy:

1. **Redundant Array Scans in Nested Loops:**  
   For every sale at index $i$, the inner loop restarts a full scan from index $j = i + 1$ to the end of the array. If a customer placed 20 orders throughout the year, the algorithm re-discovers and re-compares that same customer hundreds of times across the dataset, computing hundreds of millions of redundant equality checks.
2. **Hidden Linear Scan in `.includes()`:**  
   Every time a matching customer is detected (`sales[i].client === sales[j].client`), the code invokes `repeats.includes(sales[i].client)`. In JavaScript, `Array.prototype.includes()` performs an $O(m)$ linear scan from index `0` of the dynamic `repeats` array. As more repeat customers are accumulated, `repeats` expands, degrading the insertion verification into an $O(m)$ bottleneck and pushing the overall algorithm toward $O(n^3)$ worst-case behavior.

```
Current Algorithmic Flow (Inefficient):
Sale i  --->  [ Inner Loop j: Scans remaining dataset sequentially (O(n)) ]
                     |
                     v (on match)
               [ repeats.includes(): Linear scan of growing results array (O(m)) ]
Total Complexity: O(n) * (O(n) + O(m))  ===>  O(n²) ~ O(n³)
```

### 4.2 State Storage & $O(1)$ Constant-Time Lookup Structures
To eliminate both nested traversals and linear `.includes()` checks, the system must not look backward through past array indices. Instead, it should **maintain a hash-indexed lookup state** during a single forward pass:

* **Strategy A: Frequency Hash Map (`Map` / Dictionary Object):**  
  * Maintain a hash map of key-value pairs: `clientIdentifier -> visitCount`.
  * During a single linear pass ($O(n)$), each sale record updates its client's entry in $O(1)$ average lookup time.
  * After the single pass completes, simply extract keys where `visitCount >= 2`.

* **Strategy B: Dual Hash Sets (`seenClients` and `recurringClients`):**  
  * Maintain two native `Set` data structures (which provide guaranteed uniqueness and $O(1)$ membership checks backed by V8's internal hash tables).
  * **Set 1 (`seenClients`):** Tracks every customer ID encountered for the first time.
  * **Set 2 (`recurringClients`):** Records any customer who has already been registered in `seenClients`.
  * **Single-Pass State Machine:**
    1. If `seenClients.has(client)` is `true` ($O(1)$ lookup), insert client into `recurringClients` via `recurringClients.add(client)` ($O(1)$ insertion).
    2. If `seenClients.has(client)` is `false`, insert client into `seenClients.add(client)`.
    3. At the end of the single pass, `recurringClients` contains the exact deduplicated collection of recurring buyers.

```
Optimized Conceptual Flow (Single-Pass Hash Lookup):
Sale i  --->  Does seenClients.has(client)?  [Hash Lookup: O(1)]
                     |
        +------------+------------+
        | (Yes)                   | (No)
        v                         v
 recurringClients.add(client)   seenClients.add(client)
    [Hash Insert: O(1)]             [Hash Insert: O(1)]

Total Complexity: 1 Linear Pass * O(1) Operations per Record ===> O(n) TOTAL TIME
```

### 4.3 Asymptotic Complexity Transformation & Projected Gains

| Metric | Current Implementation (`recurringClients`) | Optimized Conceptual Architecture (Hash / Dual-Set) | Performance Improvement |
| :--- | :---: | :---: | :---: |
| **Time Complexity** | **$O(n^2)$** *(worst case $O(n^3)$)* | **$O(n)$** | Asymptotic reduction from quadratic to linear. |
| **Comparisons ($n = 10{,}000$)** | $\approx 50{,}000{,}000$ comparisons | $10{,}000$ hash lookups | **$5{,}000\times$ fewer operations**. |
| **Comparisons ($n = 1{,}000{,}000$)** | $\approx 500{,}000{,}000{,}000$ comparisons | $1{,}000{,}000$ hash lookups | **$500{,}000\times$ fewer operations**. |
| **Projected 1M Runtime** | $\approx \mathbf{40.8\text{ to }47.7\text{ minutes}}$ | $\mathbf{< 80\text{ milliseconds}}$ | **$\approx 36{,}000\times$ speedup**, preventing server crashes. |
| **Auxiliary Space** | $O(u)$ (`repeats` array) | $O(u)$ (`Set` bounded by unique clients) | Auxiliary space scales strictly with real customer base cardinality. |

---

## 5. Architectural Conclusions & Strategic Recommendations
1. **Critical Technical Debt Remediation:** Refactor `recurringClients` using the single-pass dual-Set or Map pattern prior to ingesting annual multi-branch production datasets.
2. **Intermediate Array Elimination:** Deprecate `cityTotalChain` across all service layers, standardizing on `cityTotalSinglePass` to eliminate Garbage Collection pressure.
3. **Engine-Wide Paradigm:** Preserve single-pass accumulators ($O(1)$ auxiliary space) as the mandatory development pattern for all future analytical reports in Café Origen.

---

## 6. v1.0 Release Performance Evidence

The release report uses `mapRecurringClients` rather than the legacy nested-loop `recurringClients` function. The measurements below were taken on the same generated dataset per row with Node.js/V8; report console rendering was excluded from the metric-building comparison so terminal I/O did not distort algorithm time.

| Dataset | v0.1 legacy metric builder | v1.0 metric builder | Result |
|---:|---:|---:|---|
| 10,000 sales | 279.522 ms | 30.213 ms | v1.0 was about 9.3× faster |
| 100,000 sales | Did not finish within a 30-second measurement limit | 57.565 ms | v1.0 completed; legacy recurrence is not practical |

The full user-facing command also completed within the delivery target:

```text
node src/report.js 100000
real 0.11 seconds
```

The legacy 100,000-sale run was deliberately stopped after 30 seconds because its `recurringClients` nested scan grows quadratically. It is recorded as a real timeout observation rather than an invented duration.

### v1.0 Complexity Table

| Function | Purpose | Time | Auxiliary Space | Reason |
|---|---|---:|---:|---|
| `getSaleValue` | Value one sale | O(1) | O(1) | Scalar validation and multiplication. |
| `getTotalSales`, `getTotalUnits`, `getHighestSale`, `getAverageTicket` | Core indicators | O(n) | O(1) | One pass over sales. |
| `totalRevenuePerCity`, `UnitsSoldPerProduct` | Grouped sales metrics | O(n) | O(u) | One pass and a dictionary keyed by city/product. |
| `topProductsByRevenue` | Product revenue ranking | O(n + p log p) | O(p) | One aggregation pass, then sorts `p` products. |
| `salesByDate` | Date subset | O(n) | O(n) | Filters the sales array. |
| `mapRecurringClients` | Recurring customers | O(n) | O(u) | Map lookup/update is O(1) average per sale. |
| `starProductByCity` | City product leader | O(n) | O(c × p) | Nested Maps count products per city, then scan counts. |
| `firstSinglePurchaseClient` | First customer with one purchase | O(n) | O(u) | Count pass plus ordered lookup pass. |
| `optimizedCombinationFunction` | Exact gift-card pair | O(n) | O(n) | Map of seen price complements. |
| `optimizedBestWeek` | Best seven-day sales period | O(n) | O(1) | Fixed-size sliding window. |
| `closestPairWithinBudget` | Closest pair under budget | O(n log n) | O(n) | Numeric sort dominates the O(n) two-pointer scan. |

`u` is the number of unique keys, `p` the number of products, and `c` the number of cities. No function called by `src/report.js` is O(n²).
