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
  setRecurringClients,
  mapRecurringClients,
  bruteForceCombinationFunction,
  optimizedCombinationFunction,
  starProductByCity,
  firstSinglePurchaseClient,
} = require("./analytics");

const {
  generateSales,
} = require("./generator")

const catalog = require("./catalog")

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

// --- Verification Section ---

// 1. Call all three functions using the same sales data
// (Replace `originalRecurringClients` and `setRecurringClients` with your exact function names)
const originalResult = recurringClients(sales);
const setResult = setRecurringClients(sales);
const mapResult = mapRecurringClients(sales);

// 2 & 3. Make a copy of each result with [...] and sort the copies
const sortedOriginal = [...originalResult].sort();
const sortedSet = [...setResult].sort();
const sortedMap = [...mapResult].sort();

// 4. Compare the sorted arrays using JSON.stringify
const originalText = JSON.stringify(sortedOriginal);
const setMatchesOriginal = JSON.stringify(sortedSet) === originalText;
const mapMatchesOriginal = JSON.stringify(sortedMap) === originalText;

// 5. Display whether Set and Map match the original
console.log("Original:", sortedOriginal);
console.log("Set matches original:", setMatchesOriginal);
console.log("Map matches original:", mapMatchesOriginal);

// --- 5,000 generated sales verification ---

// 1. Create one dataset of 5,000 sales
const generatedSales = generateSales(5000);

// 2. Call all three functions using generatedSales
const originalResult5000 = recurringClients(generatedSales);
const setResult5000 = setRecurringClients(generatedSales);
const mapResult5000 = mapRecurringClients(generatedSales);

// 3. Make a copy of each result and sort the copies
const sortedOriginal5000 = [...originalResult5000].sort();
const sortedSet5000 = [...setResult5000].sort();
const sortedMap5000 = [...mapResult5000].sort();

// 4. Compare the sorted arrays
const originalText5000 = JSON.stringify(sortedOriginal5000);
const setMatchesOriginal5000 = JSON.stringify(sortedSet5000) === originalText5000;
const mapMatchesOriginal5000 = JSON.stringify(sortedMap5000) === originalText5000;

// 5. Display whether Set and Map match the original
console.log("5,000 sales - Set matches original:", setMatchesOriginal5000);
console.log("5,000 sales - Map matches original:", mapMatchesOriginal5000);


function formatCombination(result) {
  if (result === null) {
    return "null";
  }

  return result
    .map((item) => `${item.product} ($${item.price.toLocaleString("es-CO")})`)
    .join(" + ");
}

function hasValidCombination(result, value) {
  if (result === null || result.length !== 2) {
    return false;
  }

  const firstProduct = result[0];
  const secondProduct = result[1];

  return (
    firstProduct !== secondProduct &&
    firstProduct.price + secondProduct.price === value
  );
}

function verifyGiftCombination(value) {
  const bruteForceResult = bruteForceCombinationFunction(catalog, value);
  const optimizedResult = optimizedCombinationFunction(catalog, value);

  const bruteForceValid =
    bruteForceResult === null
      ? true
      : hasValidCombination(bruteForceResult, value);

  const optimizedValid =
    optimizedResult === null
      ? true
      : hasValidCombination(optimizedResult, value);

  console.log(`\nGIFT COMBINATION — $${value.toLocaleString("es-CO")}`);
  console.log("Brute-force result:", formatCombination(bruteForceResult));
  console.log("Optimized result:  ", formatCombination(optimizedResult));
  console.log("Brute-force valid:", bruteForceValid);
  console.log("Optimized valid:  ", optimizedValid);

  if (bruteForceResult === null && optimizedResult === null) {
    console.log("Both functions correctly returned null.");
  }
}

verifyGiftCombination(87000);
verifyGiftCombination(61000);
verifyGiftCombination(50000);


console.log("\nSTAR PRODUCT BY CITY — DAY 1 DATA");

const expectedStarProducts = {
  medellín: "Huila Origin 500 g",
  bogotá: "Nariño Origin 250 g",
  cali: "French press",
  pereira: "Huila Origin 500 g"
};

const starProductsResult = starProductByCity(sales);

const starProductsMatch =
  JSON.stringify(starProductsResult) ===
  JSON.stringify(expectedStarProducts);

console.log("Result:", starProductsResult);
console.log("Matches expected result:", starProductsMatch);

const emptyStarProductsResult = starProductByCity([]);
const emptyStarProductsMatch =
  JSON.stringify(emptyStarProductsResult) === JSON.stringify({});

console.log("Empty array result:", emptyStarProductsResult);
console.log("Empty array is correct:", emptyStarProductsMatch);

console.log("\nFIRST SINGLE-PURCHASE CLIENT — DAY 1 DATA");

const firstSingleClientResult = firstSinglePurchaseClient(sales);
const firstSingleClientMatch = firstSingleClientResult === "C04";

console.log("Result:", firstSingleClientResult);
console.log("Expected: C04");
console.log("Matches expected result:", firstSingleClientMatch);

const emptySingleClientResult = firstSinglePurchaseClient([]);
const emptySingleClientMatch = emptySingleClientResult === null;

console.log("Empty array result:", emptySingleClientResult);
console.log("Empty array is correct:", emptySingleClientMatch);
