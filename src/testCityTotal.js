const {
  cityTotalChain,
  cityTotalSinglePass
} = require("./analytics");

// Adjust this path/name to match your generator module
const { generateSales } = require("./generator");

// Generate the dataset ONCE
const sales = generateSales(10000);

// Use the same target city for both functions
const targetCity = "Medellín";

// Execute both versions
const chainResult = cityTotalChain(sales, targetCity);
const singlePassResult = cityTotalSinglePass(sales, targetCity);

// Display results
console.log("Chain result:", chainResult);
console.log("Single-pass result:", singlePassResult);

// Verify functional equivalence
console.log("Are both results equal?", chainResult === singlePassResult);

// Fail the test if they differ
if (chainResult !== singlePassResult) {
  throw new Error("The two functions returned different results!");
}

console.log("Test passed!");