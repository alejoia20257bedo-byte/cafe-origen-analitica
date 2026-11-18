// node src/benchmark.js
const { generateSales } = require("./generator");
const {
    firstSaleInstrumented,
    getTotalSalesInstrumented,
    getHighestSaleInstrumented,
    totalRevenuePerCityInstrumented,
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