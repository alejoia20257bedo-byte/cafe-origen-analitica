// node src/report.js
const sales = require("./data");
const {
  getSaleValue,
  getTotalSales,
  getTotalUnits,
  getHighestSale,
  getAverageTicket,
  totalRevenuePerCity,
  UnitsSoldPerProduct,
  topProductsByRevenue,
  salesByDate
} = require("./analytics");

// Helper to format numbers as Colombian Pesos ($ 985.000)
function formatCOP(amount) {
  return `$ ${Math.round(amount).toLocaleString("es-CO")}`;
}

function generateBusinessReport(dataset) {
  console.log("============================================================");
  console.log("           CAFÉ ORIGEN — EXECUTIVE SALES REPORT (v0.1)      ");
  console.log("============================================================\n");

  // ------------------------------------------------------------
  // 1. GENERAL SUMMARY
  // ------------------------------------------------------------
  const totalRevenue = getTotalSales(dataset);
  const totalUnits = getTotalUnits(dataset);
  const avgTicket = getAverageTicket(dataset);
  const highest = getHighestSale(dataset);

  console.log("1. GENERAL SUMMARY");
  console.log("------------------------------------------------------------");
  console.log(`Total Gross Revenue   : ${formatCOP(totalRevenue)}`);
  console.log(`Total Units Sold      : ${totalUnits} units`);
  console.log(`Average Valid Ticket  : ${formatCOP(avgTicket)}`);

  if (highest) {
    console.log(
      `Highest Single Sale   : ID #${highest.id} | ${highest.product} (${formatCOP(
        getSaleValue(highest)
      )})`
    );
  } else {
    console.log("Highest Single Sale   : No records available");
  }
  console.log("");

  // ------------------------------------------------------------
  // 2. SALES BY CITY
  // ------------------------------------------------------------
  const citySummary = totalRevenuePerCity(dataset);
  const formattedCities = Object.entries(citySummary).map(([city, revenue]) => ({
    City: city,
    "Total Revenue": formatCOP(revenue)
  }));

  console.log("2. SALES BY CITY");
  console.log("------------------------------------------------------------");
  console.table(formattedCities);
  console.log("");

  // ------------------------------------------------------------
  // 3. UNITS SOLD BY PRODUCT
  // ------------------------------------------------------------
  const productUnits = UnitsSoldPerProduct(dataset);
  const formattedUnits = Object.entries(productUnits).map(([product, units]) => ({
    Product: product,
    "Units Sold": units
  }));

  console.log("3. UNITS SOLD BY PRODUCT");
  console.log("------------------------------------------------------------");
  console.table(formattedUnits);
  console.log("");

  // ------------------------------------------------------------
  // 4. TOP 3 PRODUCTS BY REVENUE
  // ------------------------------------------------------------
  const top3 = topProductsByRevenue(dataset, 3);
  const formattedTop3 = top3.map((item, index) => ({
    Rank: `#${index + 1}`,
    Product: item.product,
    "Generated Revenue": formatCOP(item.revenue)
  }));

  console.log("4. TOP 3 PRODUCTS BY REVENUE");
  console.log("------------------------------------------------------------");
  console.table(formattedTop3);
  console.log("");

  // ------------------------------------------------------------
  // 5. DAILY BREAKDOWN (ACTIVE DAY VS. ZERO-SALE DAY)
  // ------------------------------------------------------------
  console.log("5. DAILY PERFORMANCE CHECK");
  console.log("------------------------------------------------------------");

  const activeDate = "2026-09-01";
  const activeDaySales = salesByDate(dataset, activeDate);
  console.log(`Date: ${activeDate} (Active Sales Day)`);
  console.log(`  - Transactions      : ${activeDaySales.length}`);
  console.log(`  - Daily Revenue     : ${formatCOP(getTotalSales(activeDaySales))}`);
  console.log(`  - Daily Avg Ticket  : ${formatCOP(getAverageTicket(activeDaySales))}\n`);

  const emptyDate = "2026-09-30";
  const emptyDaySales = salesByDate(dataset, emptyDate);
  console.log(`Date: ${emptyDate} (Zero-Sale Day — Edge Case Check)`);
  if (emptyDaySales.length === 0) {
    console.log("  - Status            : No sales recorded for this date.");
  }
  console.log(`  - Daily Revenue     : ${formatCOP(getTotalSales(emptyDaySales))}`);
  console.log(`  - Daily Avg Ticket  : ${formatCOP(getAverageTicket(emptyDaySales))}`);

  console.log("\n============================================================");
  console.log("                   END OF REPORT — v0.1                     ");
  console.log("============================================================");
}

generateBusinessReport(sales);

const counter = { operations: 0 };