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

module.exports = {
  getSaleValue,
  getTotalSales,
  getTotalUnits,
  getHighestSale,
  getAverageTicket,
  getSalesByCity
};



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