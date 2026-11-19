const dayOneSales = require("./data");
const catalog = require("./catalog");
const { generateSales } = require("./generator");
const {
  getSaleValue,
  getTotalSales,
  getTotalUnits,
  getHighestSale,
  getAverageTicket,
  totalRevenuePerCity,
  UnitsSoldPerProduct,
  topProductsByRevenue,
  salesByDate,
  recurringClients,
  mapRecurringClients,
  starProductByCity,
  firstSinglePurchaseClient,
  optimizedCombinationFunction,
  optimizedBestWeek
} = require("./analytics");

const SEPTEMBER_DAILY_SALES = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370
];

function formatCOP(amount) {
  return `$ ${Math.round(amount || 0).toLocaleString("es-CO")}`;
}

function formatProducts(pair) {
  if (!pair) return "No valid pair found";
  return `${pair[0].product} + ${pair[1].product} (${formatCOP(
    pair[0].price + pair[1].price
  )})`;
}

function dailyTotalsFromSales(sales) {
  const totalsByDate = new Map();

  for (const sale of sales) {
    const date = sale?.date;
    if (!date) continue;
    totalsByDate.set(date, (totalsByDate.get(date) || 0) + getSaleValue(sale));
  }

  return [...totalsByDate.entries()]
    .sort(([firstDate], [secondDate]) => firstDate.localeCompare(secondDate))
    .map(([, total]) => total);
}

function buildLegacyReportMetrics(sales) {
  return {
    totalRevenue: getTotalSales(sales),
    totalUnits: getTotalUnits(sales),
    highestSale: getHighestSale(sales),
    averageTicket: getAverageTicket(sales),
    cityRevenue: totalRevenuePerCity(sales),
    productUnits: UnitsSoldPerProduct(sales),
    topProducts: topProductsByRevenue(sales, 3),
    recurringClients: recurringClients(sales)
  };
}

function buildV10ReportMetrics(sales, dailySales = []) {
  const resolvedDailySales = dailySales.length >= 7
    ? dailySales
    : SEPTEMBER_DAILY_SALES.map((totalInThousands) => totalInThousands * 1000);

  return {
    totalRevenue: getTotalSales(sales),
    totalUnits: getTotalUnits(sales),
    highestSale: getHighestSale(sales),
    averageTicket: getAverageTicket(sales),
    cityRevenue: totalRevenuePerCity(sales),
    productUnits: UnitsSoldPerProduct(sales),
    topProducts: topProductsByRevenue(sales, 3),
    recurringClients: mapRecurringClients(sales),
    starProductsByCity: starProductByCity(sales),
    suggestedGiftCombo: optimizedCombinationFunction(catalog, 87000),
    couponClient: firstSinglePurchaseClient(sales),
    bestWeek: optimizedBestWeek(resolvedDailySales, 7),
    usedReferenceDailySeries: dailySales.length < 7
  };
}

function printReport(metrics, sourceSales, sourceLabel) {
  console.log("============================================================");
  console.log("           CAFÉ ORIGEN — ANALYTICS ENGINE v1.0             ");
  console.log("============================================================");
  console.log(`Dataset: ${sourceLabel} (${sourceSales.length.toLocaleString("en-US")} sales)\n`);

  console.log("1. GENERAL SUMMARY");
  console.log("------------------------------------------------------------");
  console.log(`Total Gross Revenue   : ${formatCOP(metrics.totalRevenue)}`);
  console.log(`Total Units Sold      : ${metrics.totalUnits} units`);
  console.log(`Average Valid Ticket  : ${formatCOP(metrics.averageTicket)}`);
  if (metrics.highestSale) {
    console.log(
      `Highest Single Sale   : ID #${metrics.highestSale.id} | ${metrics.highestSale.product} (${formatCOP(
        getSaleValue(metrics.highestSale)
      )})`
    );
  }

  console.log("\n2. SALES BY CITY");
  console.log("------------------------------------------------------------");
  console.table(Object.entries(metrics.cityRevenue).map(([city, revenue]) => ({
    City: city,
    "Total Revenue": formatCOP(revenue)
  })));

  console.log("\n3. UNITS SOLD BY PRODUCT");
  console.log("------------------------------------------------------------");
  console.table(Object.entries(metrics.productUnits).map(([product, units]) => ({
    Product: product,
    "Units Sold": units
  })));

  console.log("\n4. TOP 3 PRODUCTS BY REVENUE");
  console.log("------------------------------------------------------------");
  console.table(metrics.topProducts.map((item, index) => ({
    Rank: `#${index + 1}`,
    Product: item.product,
    "Generated Revenue": formatCOP(item.revenue)
  })));

  console.log("\n5. RECURRING CLIENTS");
  console.log("------------------------------------------------------------");
  const recurringPreview = metrics.recurringClients.slice(0, 20);
  const remainingClients = metrics.recurringClients.length - recurringPreview.length;
  console.log(`Recurring clients: ${metrics.recurringClients.length}`);
  console.log(`Preview: ${recurringPreview.join(", ") || "None"}${remainingClients > 0 ? ` … and ${remainingClients} more` : ""}`);

  console.log("\n6. STAR PRODUCT BY CITY");
  console.log("------------------------------------------------------------");
  console.table(Object.entries(metrics.starProductsByCity).map(([city, product]) => ({
    City: city,
    "Star Product": product
  })));

  console.log("\n7. SUGGESTED $87,000 GIFT COMBO");
  console.log("------------------------------------------------------------");
  console.log(formatProducts(metrics.suggestedGiftCombo));

  console.log("\n8. RETURN-COUPON CLIENT");
  console.log("------------------------------------------------------------");
  console.log(metrics.couponClient || "No single-purchase client found");

  console.log("\n9. BEST SEVEN-DAY SALES PERIOD");
  console.log("------------------------------------------------------------");
  if (metrics.bestWeek) {
    console.log(`Starts on day          : ${metrics.bestWeek.startDay}`);
    console.log(`Seven-day total        : ${formatCOP(metrics.bestWeek.maxTotal)}`);
  }
  if (metrics.usedReferenceDailySeries) {
    console.log("Source: September planning series (the Day 1 sales sample covers fewer than seven dates).");
  }

  console.log("\n10. DAILY PERFORMANCE CHECK");
  console.log("------------------------------------------------------------");
  const activeDate = "2026-09-01";
  const activeDaySales = salesByDate(sourceSales, activeDate);
  console.log(`Date: ${activeDate}`);
  console.log(`  - Transactions      : ${activeDaySales.length}`);
  console.log(`  - Daily Revenue     : ${formatCOP(getTotalSales(activeDaySales))}`);
  console.log(`  - Daily Avg Ticket  : ${formatCOP(getAverageTicket(activeDaySales))}`);

  console.log("\n============================================================");
  console.log("                   END OF REPORT — v1.0                     ");
  console.log("============================================================");
}

function parseDatasetArgument(argument) {
  if (argument === undefined) return { sales: dayOneSales, label: "Day 1 sample data" };

  const requestedSize = Number(argument);
  if (!Number.isInteger(requestedSize) || requestedSize <= 0) {
    throw new Error("Sales count must be a positive whole number. Example: node src/report.js 100000");
  }

  return {
    sales: generateSales(requestedSize),
    label: `Generated data (${requestedSize.toLocaleString("en-US")} sales)`
  };
}

function runReport(argument = process.argv[2]) {
  const { sales, label } = parseDatasetArgument(argument);
  const metrics = buildV10ReportMetrics(sales, dailyTotalsFromSales(sales));
  printReport(metrics, sales, label);
  return metrics;
}

if (require.main === module) {
  try {
    runReport();
  } catch (error) {
    console.error(`Report error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
  SEPTEMBER_DAILY_SALES,
  buildLegacyReportMetrics,
  buildV10ReportMetrics,
  dailyTotalsFromSales,
  parseDatasetArgument,
  runReport
};
