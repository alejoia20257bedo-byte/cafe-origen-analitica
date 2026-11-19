# Café Origen Analytics Engine v1.0

A dependency-free Node.js command-line product for exploring Café Origen sales, customer behaviour, product performance, gift-card recommendations, and weekly sales trends.

## What it answers

- How much revenue, how many units, and what average ticket did we generate?
- Which cities and products generate the most value?
- Which customers purchased more than once?
- What is the star product in each city?
- Which two catalogue products make the best pair for an $87,000 gift card?
- Which first customer purchased only once and should receive a return coupon?
- What was the best seven-day sales period?

## Requirements

- [Node.js](https://nodejs.org/) 18 or later. No package installation is required.

## Run the product

Clone the repository and enter it:

```bash
git clone https://github.com/alejoia20257bedo-byte/cafe-origen-analitica.git
cd cafe-origen-analitica
```

Run with the Day 1 sales sample:

```bash
node src/report.js
```

Run with a generated dataset of any positive size:

```bash
node src/report.js 100000
```

The report accepts only a positive whole number. For example, `node src/report.js 5000` generates 5,000 realistic September sales distributed across 30 dates.

## Verify the analyses

```bash
node src/verify.js
```

The verification suite checks parity between original and optimized implementations, the gift-combo cases, city product-frequency results, the single-purchase client, the sliding-window result, and closest-pair budgets.

## Project structure

```text
.
├── src/
│   ├── analytics.js   # Pure business calculations and optimized algorithms
│   ├── catalog.js     # Gift-card product catalogue and prices
│   ├── data.js        # Day 1 sales sample and edge cases
│   ├── generator.js   # Deterministic-date generator for larger datasets
│   ├── report.js      # v1.0 command-line product report
│   ├── verify.js      # Functional verification suite
│   └── benchmark.js   # Earlier algorithm-operation benchmarks
├── RENDIMIENTO.md     # Complexity table and v0.1/v1.0 performance evidence
├── bitacora.md        # Problem-solving notes, traces, and weekly close
└── README.md          # This product guide
```

## Performance design

The final report uses no quadratic-time function. Its recurrence analysis uses a `Map`, city product stars use nested `Map` frequency counters, and the best-week report uses a fixed-size sliding window. The performance evidence and complete complexity table are in [RENDIMIENTO.md](RENDIMIENTO.md).

## Main report sections

1. General summary
2. Sales by city
3. Units sold by product
4. Top products by revenue
5. Recurring clients
6. Star product by city
7. Suggested gift combo
8. Return-coupon client
9. Best seven-day sales period
10. Daily performance check
