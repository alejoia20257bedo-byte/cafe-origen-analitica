const sales = require("./data");
const {
  getSaleValue,
  getTotalSales,
  getTotalUnits,
  getHighestSale,
  getAverageTicket,
  getSalesByCity,
} = require("./analytics");

// -------------------------------------------------------------
// Part 1: Exploration Tasks (Assignment Checklist)
// -------------------------------------------------------------
console.log("========================================");
console.log("       DATA EXPLORATION CHECKS          ");
console.log("========================================");

console.log(`Total records count: ${sales.length}`);
console.log("\nFirst record:", sales[0]);
console.log("\nLast record:", sales[sales.length - 1]);

// Position 4 corresponds to index 4 (0-based indexing)
console.log(`\nProduct at index 4: "${sales[4]?.product}"`);

console.log("\nFull sales table view:");
console.table(sales);

// -------------------------------------------------------------
// Part 2: Multi-Scenario Verification Suite
// -------------------------------------------------------------
const singleSale = [
  {
    id: 101,
    date: "2026-09-10",
    client: "C99",
    product: "Geisha Origin 250 g",
    city: "Medellín ",
    quantity: 2,
    price: 60000
  }
];

const emptySales = [];

function runAnalyticsSuite(scenarioName, dataset) {
  console.log("\n========================================");
  console.log(` SCENARIO: ${scenarioName} (Size: ${dataset.length})`);
  console.log("========================================");

  console.log(`Total Sales Revenue : $${getTotalSales(dataset).toLocaleString()}`);
  console.log(`Total Units Sold    : ${getTotalUnits(dataset)}`);
  console.log(`Highest Sale Record :`, getHighestSale(dataset));
  console.log(`Average Ticket      : $${getAverageTicket(dataset).toFixed(2)}`);
  console.log(
    `Sales in Medellín   : $${getSalesByCity(dataset, "Medellín").toLocaleString()}`
  );
  console.log(
    `Sales in Bogotá     : $${getSalesByCity(dataset, "bogotá").toLocaleString()}`
  );
}

// 1. Full sample dataset run
runAnalyticsSuite("Full Dataset (12 Records)", sales);

// 2. Single record dataset run
runAnalyticsSuite("Single-Item Dataset (1 Record)", singleSale);

// 3. Empty dataset run (Verifying zero crashes & no NaN)
runAnalyticsSuite("Empty Dataset (0 Records)", emptySales);