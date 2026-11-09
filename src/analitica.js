// Calculate the monetary value of a single sale
function valuePerSell(sale) {
    // Calculate the total monetary value of an individual sales record
    if (!sale || sale.quantity === undefined || sale.price === undefined) {
        return 0
    }
    return sale.cantidad * sale.precio
}

// Calculate total revenue across all sales
function totalRevenue(sales) {
    let total = 0
    if (!sales) {
        return  0
    }
    for (let eachSale of sales) {
        let subtotal = valuePerSell(eachSale)
        total += subtotal
    }
    return total
}

// Calculate total units sold
totalUnits()