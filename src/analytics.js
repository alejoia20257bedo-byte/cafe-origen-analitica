// Calculate the monetary value of a single sale
function getSaleValue(sale) {
  if (
    !sale ||
    typeof sale.quantity !== "number" ||
    typeof sale.price !== "number"
  ) {
    return 0;
  }
  return sale.quantity * sale.price;
}

// Calculate total revenue across all sales
function getTotalSales(sales) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return 0;
  }

  let total = 0;
  for (const eachSale of sales) {
    total += getSaleValue(eachSale);
  }
  return total;
}

// Calculate total units sold
function getTotalUnits(sales) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return 0;
  }

  let totalUnits = 0;
  for (const eachSale of sales) {
    if (typeof eachSale?.quantity === "number") {
      totalUnits += eachSale.quantity;
    }
  }
  return totalUnits;
}

// Find the single highest sale record
function getHighestSale(sales) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return null;
  }

  let highestRecord = sales[0];
  let highestAmount = getSaleValue(highestRecord);

  for (let i = 1; i < sales.length; i++) {
    const currentSale = sales[i];
    const currentAmount = getSaleValue(currentSale);

    if (currentAmount > highestAmount) {
      highestAmount = currentAmount;
      highestRecord = currentSale;
    }
  }

  return highestRecord;
}

// Calculate the average ticket value (ticket promedio) for valid transactions
function getAverageTicket(sales) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return 0;
  }

  let validAmount = 0;
  let validCount = 0;

  for (const eachSale of sales) {
    if (typeof eachSale?.quantity === "number" && eachSale.quantity > 0) {
      validAmount += getSaleValue(eachSale);
      validCount += 1;
    }
  }

  if (validCount === 0) {
    return 0;
  }

  return validAmount / validCount;
}

// Calculate total revenue by specific city (case-insensitive & trims outer spaces)
function getSalesByCity(sales, targetCity) {
  if (!Array.isArray(sales) || typeof targetCity !== "string") {
    return 0;
  }

  const standardizedCity = targetCity.trim().toLowerCase();
  let cityTotal = 0;

  for (const eachSale of sales) {
    const saleCity = (eachSale?.city || "").trim().toLowerCase();
    if (saleCity === standardizedCity) {
      cityTotal += getSaleValue(eachSale);
    }
  }

  return cityTotal;
}


// Total Sales with Methods (replaces getTotalSales)
function totalSalesM(sales) {
  if (!Array.isArray(sales) || sales.length === 0) return 0;
  return sales.reduce((total, sale) => total + getSaleValue(sale), 0);
}

// Total Units with Methods (replaces getTotalUnits)
function totalUnitsM(sales) {
  if (!Array.isArray(sales) || sales.length === 0) return 0;
  return sales.reduce((total, sale) => total + (sale.quantity || 0), 0);
}

// Sales by City with Methods (replaces getSalesByCity)
function salesByCityM(sales, targetCity) {
  if (!Array.isArray(sales) || typeof targetCity !== "string") return 0;

  const normalizedTarget = targetCity.trim().toLowerCase();

  return sales
    .filter((sale) => (sale.city || "").trim().toLowerCase() === normalizedTarget)
    .reduce((total, sale) => total + getSaleValue(sale), 0);
}

const cityMap = {
  medellin: "Medellín",
  medellín: "Medellín",
  bogota: "Bogotá",
  bogotá: "Bogotá",
  cali: "Cali",
  pereira: "Pereira"
};

function totalRevenuePerCity(sales) {
  let accumulator = {}
  if (!Array.isArray(sales) || sales.length === 0) {
    return {}
  }
  for (let sale of sales) {
    const normalized = (sale?.city || "").trim().toLowerCase()
    const cleanCity = cityMap[normalized] || normalized
    let calculateLineTotal = getSaleValue(sale)
    accumulator[cleanCity] = (accumulator[cleanCity] || 0) + calculateLineTotal
  }
  return accumulator
}

function UnitsSoldPerProduct(sales) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return {}
  }
  let productUnits = {}

  for (let sale of sales) {
    const key = (sale?.product || "UNKNOWN").trim();
    productUnits[key] = (productUnits[key] || 0) + (sale.quantity || 0);
  }
  return productUnits
}

function topProductsByRevenue(sales, k) {
  // Step 1: Guard Clauses & Edge Case Handling
  if (!Array.isArray(sales)) return [];
  if (typeof k !== "number" || k < 1) return [];

  // Step 2: Group and Accumulate Revenue by Product
  const productRevenues = sales.reduce((acc, currentValue) => {
    const product = currentValue.product;
    const revenue = getSaleValue(currentValue);

    // Look up existing total (or 0), add new revenue, and save it back
    acc[product] = (acc[product] || 0) + revenue;

    // Always return the accumulator for the next loop
    return acc;
  }, {}); // <-- Pass {} as the initial value here

  // Step 3: Convert to array, sort descending, slice top k, and format
  return Object.entries(productRevenues)
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([product, revenue]) => ({ product, revenue }));
}

// Filter sales records by an exact date string (YYYY-MM-DD)
function salesByDate(sales, targetDate) {
  if (!Array.isArray(sales) || typeof targetDate !== "string") {
    return [];
  }

  const normalizedDate = targetDate.trim();
  return sales.filter((sale) => (sale?.date || "").trim() === normalizedDate);
}

// const counter = { operations: 0 };
function firstSaleInstrumented(sales, counter) {
  counter.operations += 1
  return sales[0]
}

function getTotalSalesInstrumented(sales, counter) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return 0;
  }

  let total = 0;
  for (const eachSale of sales) {
    counter.operations += 1;
    total += getSaleValue(eachSale);
  }
  return total;
}

function getHighestSaleInstrumented(sales, counter) {
  if (!Array.isArray(sales) || sales.length === 0) {
    return null;
  }

  let highestRecord = sales[0];
  let highestAmount = getSaleValue(highestRecord);

  for (let i = 0; i < sales.length; i++) {
    counter.operations += 1;
    const currentSale = sales[i];
    const currentAmount = getSaleValue(currentSale);

    if (currentAmount > highestAmount) {
      highestAmount = currentAmount;
      highestRecord = currentSale;
    }
  }

  return highestRecord;
}

function totalRevenuePerCityInstrumented(sales, counter) {
  let accumulator = {}
  if (!Array.isArray(sales) || sales.length === 0) {
    return {}
  }
  for (let sale of sales) {
    counter.operations += 1
    const normalized = (sale?.city || "").trim().toLowerCase()
    const cleanCity = cityMap[normalized] || normalized
    let calculateLineTotal = getSaleValue(sale)
    accumulator[cleanCity] = (accumulator[cleanCity] || 0) + calculateLineTotal
  }
  return accumulator
}

function recurringClients(sales) {
  const repeats = [];

  for (let i = 0; i < sales.length; i++) {
    for (let j = i + 1; j < sales.length; j++) {
      if (sales[i].client === sales[j].client && !repeats.includes(sales[i].client)) {
        repeats.push(sales[i].client);
      }
    }
  }

  return repeats;
}

function cityTotalChain(sales, targetCity) {
  const normalizedTarget = (targetCity || "").trim().toLowerCase();

  return sales
    .map(sale => ({
      city: (sale.city || "").trim().toLowerCase(),
      value: getSaleValue(sale)
    }))
    .filter(sale => sale.city === normalizedTarget)
    .map(sale => {
      return sale.value
    })
    .reduce((acc, currentValue) => {
      return acc + currentValue
    }, 0);
}

function cityTotalSinglePass(sales, targetCity) {
  const normalizedTarget = (targetCity || "").trim().toLowerCase();
  let total = 0
  for (let sale of sales) {
    if ((sale?.city || "").trim().toLowerCase() === normalizedTarget) {
      total += getSaleValue(sale)
    }
  }
  return total
}

module.exports = {
  getSaleValue,
  getTotalSales,
  getTotalUnits,
  getHighestSale,
  getAverageTicket,
  getSalesByCity,
  // Add the new method versions:
  totalSalesM,
  totalUnitsM,
  salesByCityM,
  // Aggregations & Groupings
  totalRevenuePerCity,
  UnitsSoldPerProduct,
  topProductsByRevenue,
  salesByDate,
  // 
  firstSaleInstrumented,
  getTotalSalesInstrumented,
  getHighestSaleInstrumented,
  totalRevenuePerCityInstrumented,
  recurringClients,
  cityTotalChain,
  cityTotalSinglePass,
};