const cities = ["Medellín", "Bogotá", "Cali", "Pereira"];
const PRODUCT_CATALOG = [
    { product: "Huila Origin 500 g", price: 42000 },
    { product: "Nariño Origin 250 g", price: 26000 },
    { product: "Sierra Origin 500 g", price: 45000 },
    { product: "French press", price: 95000 },
    { product: "Manual grinder", price: 120000 }
];

function generateSales(n) {
    if (typeof n !== "number" || n <= 0) return [];

    const generatedSales = [];
    const maxClients = Math.max(1, Math.floor(n / 3));

    for (let i = 0; i < n; i++) {
        const selectedItem =
            PRODUCT_CATALOG[Math.floor(Math.random() * PRODUCT_CATALOG.length)];
        const clientNum = Math.floor(Math.random() * maxClients) + 1;
        const client = `C${String(clientNum).padStart(2, "0")}`;
        const city = cities[Math.floor(Math.random() * cities.length)];
        const quantity = Math.floor(Math.random() * 5) + 1; // 1 to 5 units

        const dayOfMonth = (i % 30) + 1;
        const date = `2026-09-${String(dayOfMonth).padStart(2, "0")}`;

        generatedSales.push({
            id: i + 1,
            date,
            client,
            product: selectedItem.product,
            city,
            quantity,
            price: selectedItem.price
        });
    }
    return generatedSales;
}


module.exports = {
    generateSales,
}
