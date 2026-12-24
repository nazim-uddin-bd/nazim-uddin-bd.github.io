import { number } from './number.js';

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const materials = [
  { name: 'Paper', unit: 'kg' },
  { name: 'Cover board', unit: 'kg' },
  { name: 'Packing box', unit: 'box' },
];
// Invented products: material used for one piece, man-hours for one piece, pieces made this month.
export const products = [
  { name: 'Notebook', uses: { Paper: 0.3, 'Cover board': 0.05, 'Packing box': 0.05 }, hours: 0.04, made: 4000 },
  { name: 'Diary', uses: { Paper: 0.45, 'Cover board': 0.12, 'Packing box': 0.1 }, hours: 0.1, made: 1500 },
  { name: 'Sketchbook', uses: { Paper: 0.6, 'Cover board': 0.08, 'Packing box': 0.1 }, hours: 0.06, made: 1000 },
];
export const samples = [
  { material: 'Paper', quantity: 2000, price: 110 }, { material: 'Paper', quantity: 1000, price: 125 },
  { material: 'Cover board', quantity: 500, price: 90 }, { material: 'Cover board', quantity: 300, price: 98 },
  { material: 'Packing box', quantity: 1000, price: 18 }, { material: 'Packing box', quantity: 1000, price: 20 },
];

// Weighted average: everything paid, divided by everything bought.
export function average(purchases, material) {
  const own = purchases.filter((p) => p.material === material);
  const quantity = own.reduce((sum, p) => sum + p.quantity, 0);
  return round(own.reduce((sum, p) => sum + p.quantity * p.price, 0) / quantity);
}

export const manHours = Math.round(products.reduce((sum, p) => sum + p.made * p.hours, 0));

// Cost of one piece. Each line is rounded, so the lines always add up to the total.
export function unitCost(product, purchases, overhead) {
  const lines = materials.map(({ name, unit }) => {
    const rate = average(purchases, name);
    return { name, use: `${product.uses[name]} ${unit}`, rate, cost: round(product.uses[name] * rate), kind: name === 'Packing box' ? 'packing' : 'material' };
  });
  const rate = round(overhead / manHours);
  lines.push({ name: 'Factory overhead', use: `${product.hours} hours`, rate, cost: round(product.hours * rate), kind: 'overhead' });
  const sum = (kind) => round(lines.filter((l) => l.kind === kind).reduce((total, l) => total + l.cost, 0));
  const parts = { material: sum('material'), packing: sum('packing'), overhead: sum('overhead') };
  return { lines, parts, total: round(parts.material + parts.packing + parts.overhead) };
}

export function readPurchase(form) {
  const errors = {};
  const quantity = number(form.quantity);
  const price = number(form.price);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) errors.quantity = 'Enter a whole number from 1 to 100,000.';
  if (!(price >= 0.01 && price <= 10000) || round(price) !== price) errors.price = 'Enter a price from 0.01 to 10,000.';
  return { errors, purchase: { material: form.material, quantity, price } };
}
