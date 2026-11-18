const sales = require("./data");
const {
  getTotalSales,
  totalSalesM,
  getTotalUnits,
  totalUnitsM,
  getSalesByCity,
  salesByCityM,
  recurringClients,
  cityTotalChain,
} = require("./analytics");

// Helper to run and format each comparison
function checkParity(label, loopResult, methodResult) {
  const isMatch = loopResult === methodResult;
  const status = isMatch ? "OK" : "DIFERENTE";

  console.log(
    `[${status.padEnd(9)}] ${label.padEnd(28)} | Loop: ${String(loopResult).padEnd(8)} | Method: ${String(methodResult)}`
  );

  return { label, loopResult, methodResult, status };
}

console.log("========================================================================");
console.log("                       PARITY VERIFICATION SUITE                        ");
console.log("========================================================================");

const results = [];

// 1. Total Revenue Parity
results.push(
  checkParity("Total Revenue", getTotalSales(sales), totalSalesM(sales))
);

// 2. Total Units Parity
results.push(
  checkParity("Total Units Sold", getTotalUnits(sales), totalUnitsM(sales))
);

// 3. Sales by City Parity (Various Cases)
const testCities = ["Medellín", "medellín", "Bogotá", "Cali", "Pereira", "Cartagena"];

for (const city of testCities) {
  results.push(
    checkParity(
      `Sales in "${city}"`,
      getSalesByCity(sales, city),
      salesByCityM(sales, city)
    )
  );
}

// 4. Edge Case Check: Empty Dataset
console.log("\n--- Edge Case: Empty Array ([]) ---");
results.push(
  checkParity("Total Revenue (Empty)", getTotalSales([]), totalSalesM([]))
);
results.push(
  checkParity("Total Units (Empty)", getTotalUnits([]), totalUnitsM([]))
);
results.push(
  checkParity("City Sales (Empty)", getSalesByCity([], "Medellín"), salesByCityM([], "Medellín"))
);

// Summary table
console.log("\n======================== Summary Table ========================");
console.table(results);


const result = recurringClients(sales);
console.log(result);
