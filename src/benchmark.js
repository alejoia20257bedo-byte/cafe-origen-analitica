// node src/benchmark.js
const { generateSales } = require("./generator");
const {
    firstSaleInstrumented,
    getTotalSalesInstrumented,
    getHighestSaleInstrumented,
    totalRevenuePerCityInstrumented,
    recurringClients,
    setRecurringClients,
    mapRecurringClients
} = require("./analytics");

function runBenchmarks() {
    const sizes = [100, 1000, 10000, 100000];
    const resultsTable = [];

    console.log("============================================================");
    console.log("     CAFÉ ORIGEN — ALGORITHMIC COMPLEXITY BENCHMARK         ");
    console.log("============================================================\n");

    for (const n of sizes) {
        // 1. Generate synthetic dataset of size n
        const dataset = generateSales(n);

        // 2. Measure Constant-Time Function: O(1)
        const counterFirst = { operations: 0 };
        firstSaleInstrumented(dataset, counterFirst);

        // 3. Measure Linear Accumulator: O(n)
        const counterTotal = { operations: 0 };
        getTotalSalesInstrumented(dataset, counterTotal);

        // 4. Measure Linear Maximum Search: O(n)
        const counterHighest = { operations: 0 };
        getHighestSaleInstrumented(dataset, counterHighest);

        // 5. Measure Linear Grouping Dictionary: O(n)
        const counterCity = { operations: 0 };
        totalRevenuePerCityInstrumented(dataset, counterCity);

        // 6. Store formatted row for console.table
        resultsTable.push({
            "Input Size (n)": n.toLocaleString("en-US"),
            "firstSale O(1)": counterFirst.operations,
            "totalSales O(n)": counterTotal.operations,
            "highestSale O(n)": counterHighest.operations,
            "totalByCity O(n)": counterCity.operations
        });
    }

    console.table(resultsTable);
}

runBenchmarks();

const sales = generateSales(5000);
console.time("recurring-5000");
recurringClients(sales);
console.timeEnd("recurring-5000");

function benchmarkRecurringClients() {
    const sizes = [1000, 10000, 100000];

    for (const size of sizes) {
        const dataset = generateSales(size);

        console.log(`\nRECURRING CLIENTS — ${size.toLocaleString()} sales`);

        // The original has nested loops, so skip it at 100,000 sales.
        if (size <= 10000) {
            console.time(`Original - ${size}`);
            recurringClients(dataset);
            console.timeEnd(`Original - ${size}`);
        } else {
            console.log(`Original - ${size}: skipped (not reasonable for O(n²))`);
        }

        console.time(`Set - ${size}`);
        setRecurringClients(dataset);
        console.timeEnd(`Set - ${size}`);

        console.time(`Map - ${size}`);
        mapRecurringClients(dataset);
        console.timeEnd(`Map - ${size}`);
    }
}

benchmarkRecurringClients();