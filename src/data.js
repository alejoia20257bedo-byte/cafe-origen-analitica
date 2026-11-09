const sales = [
  {
    id: 1,
    date: "2026-09-01",
    client: "C01",
    product: "Huila Origin 500 g",
    city: "Medellín",
    quantity: 2,
    price: 42000
  },
  {
    id: 2,
    date: "2026-09-01",
    client: "C02",
    product: "Nariño Origin 250 g",
    city: "Bogotá",
    quantity: 1,
    price: 26000
  },
  {
    id: 3,
    date: "2026-09-02",
    client: "C03",
    product: "French press",
    city: "Cali",
    quantity: 1,
    price: 95000
  },
  {
    id: 4,
    date: "2026-09-02",
    client: "C01",
    product: "Huila Origin 500 g",
    city: "Medellín",
    quantity: 1,
    price: 42000
  },
  {
    id: 5,
    date: "2026-09-03",
    client: "C04",
    product: "Sierra Origin 500 g",
    city: "medellín", // Preserves edge case: lowercase city name
    quantity: 3,
    price: 45000
  },
  {
    id: 6,
    date: "2026-09-03",
    client: "C05",
    product: "Nariño Origin 250 g",
    city: "Bogotá",
    quantity: 2,
    price: 26000
  },
  {
    id: 7,
    date: "2026-09-04",
    client: "C02",
    product: "Manual grinder",
    city: "Bogotá",
    quantity: 1,
    price: 120000
  },
  {
    id: 8,
    date: "2026-09-04",
    client: "C06",
    product: "Huila Origin 500 g",
    city: "Cali",
    quantity: 0, // Preserves edge case: 0 quantity
    price: 42000
  },
  {
    id: 9,
    date: "2026-09-05",
    client: "C03",
    product: "Sierra Origin 500 g",
    city: "Cali",
    quantity: 2,
    price: 45000
  },
  {
    id: 10,
    date: "2026-09-05",
    client: "C07",
    product: "Huila Origin 500 g",
    city: "Pereira",
    quantity: 4,
    price: 42000
  },
  {
    id: 11,
    date: "2026-09-06",
    client: "C01",
    product: "French press",
    city: "Medellín",
    quantity: 1,
    price: 95000
  },
  {
    id: 12,
    date: "2026-09-06",
    client: "C08",
    product: "Nariño Origin 250 g",
    city: "Bogotá",
    quantity: 3,
    price: 26000
  }
];

module.exports = sales;