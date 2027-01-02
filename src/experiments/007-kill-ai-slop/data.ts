/** One day in a small bakery, sales per hour. Every total adds up, in every pass. */
export const HOURS = [
  { hour: 7, sales: 148, orders: 22 },
  { hour: 8, sales: 286, orders: 39 },
  { hour: 9, sales: 241, orders: 33 },
  { hour: 10, sales: 172, orders: 24 },
  { hour: 11, sales: 118, orders: 16 },
  { hour: 12, sales: 151, orders: 20 },
  { hour: 13, sales: 104, orders: 14 },
  { hour: 14, sales: 74, orders: 10 },
  { hour: 15, sales: 48, orders: 6 },
];

/** hourly: how many were sold in each of the hours above. Times their price, they add up to HOURS. */
export const PRODUCTS = [
  { id: "croissant", name: "Croissant", initials: "CR", sold: 97, left: 0, out: "10:40", hourly: [18, 39, 28, 12, 0, 0, 0, 0, 0], sales: 388 },
  { id: "sourdough", name: "Sourdough loaf", initials: "SL", sold: 46, left: 2, hourly: [4, 6, 6, 6, 6, 7, 6, 3, 2], sales: 368 },
  { id: "cardamom", name: "Cardamom bun", initials: "CB", sold: 64, left: 6, hourly: [9, 11, 10, 8, 5, 5, 6, 7, 3], sales: 288 },
  { id: "rye", name: "Rye loaf", initials: "RL", sold: 22, left: 9, hourly: [0, 2, 2, 3, 4, 5, 2, 2, 2], sales: 165 },
  { id: "baguette", name: "Baguette", initials: "BA", sold: 38, left: 4, hourly: [1, 5, 6, 5, 5, 10, 4, 1, 1], sales: 133 },
];

export const TOTAL = HOURS.reduce((sum, h) => sum + h.sales, 0);
export const ORDERS = HOURS.reduce((sum, h) => sum + h.orders, 0);
export const ITEMS = PRODUCTS.reduce((sum, p) => sum + p.sold, 0);
export const AVERAGE = (TOTAL / ORDERS).toFixed(2);

export function toCsv() {
  return [
    "Product,Sold,Left,Sales",
    ...PRODUCTS.map((p) => `${p.name},${p.sold},${p.left},${p.sales}`),
  ].join("\n");
}
