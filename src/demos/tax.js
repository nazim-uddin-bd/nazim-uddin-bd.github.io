import { number } from './number.js';

// Every rule and rate in this file is invented. None of them is Bangladesh law.
export const rules = [
  { id: 1, title: 'Sample rule 1: Tax on services', text: 'Deduct 4% tax (TDS) from a cleaning bill and 6% from an office rent bill. Work it out on the amount before VAT.' },
  { id: 2, title: 'Sample rule 2: VAT on services', text: 'If the supplier is registered for VAT, deduct the VAT on the bill (VDS). If not, the supplier cannot charge VAT.' },
  { id: 3, title: 'Sample rule 3: Paying the government', text: 'Pay all deducted tax and VAT by the 12th day of the next month.' },
];
export const questions = [
  { ask: 'How much tax do we deduct from a cleaning bill?', answer: 'Deduct 4% as TDS. Work it out on the amount before VAT.', rule: 1 },
  {
    ask: 'Do we deduct VAT from this supplier?',
    clarify: 'I need one detail first. Is the supplier registered for VAT?',
    options: {
      Yes: { answer: 'Yes. Deduct the VAT on the bill as VDS and pay it to the government yourself.', rule: 2 },
      No: { answer: 'No. This supplier cannot charge VAT, so there is no VAT to deduct. If the bill shows VAT, ask for a corrected bill.', rule: 2 },
    },
  },
  { ask: 'When do we pay the deducted tax?', answer: 'By the 12th day of the next month.', rule: 3 },
  { ask: 'What is the rate for a consultant from abroad?', answer: 'I cannot confirm this. The uploaded documents do not cover consultants from abroad, so I will not guess a rate. Please ask your tax adviser.' },
];

export const services = { 'Office rent': { tds: '6', vat: '12' }, Cleaning: { tds: '4', vat: '8' }, Consultancy: { tds: '9', vat: '12' } };
export const amountTypes = {
  'Before VAT': 'The bill before VAT and before any deduction.',
  'With VAT': 'The full bill, with VAT included.',
  'After tax': 'What the supplier should receive after TDS, without VAT.',
};

// Splits a bill between the supplier and the government. Whole Taka, so the parts always add up to the bill.
export function splitBill({ amount, type, tds, vat, registered, proof }) {
  const taxRate = (proof ? tds : tds * 1.5) / 100;
  const vatRate = registered ? vat / 100 : 0;
  let base = amount;
  let tax = Math.round(amount * taxRate);
  let vatAmount = Math.round(amount * vatRate);
  if (type === 'With VAT') {
    vatAmount = Math.round(amount - amount / (1 + vatRate));
    base = amount - vatAmount;
    tax = Math.round(base * taxRate);
  } else if (type === 'After tax') {
    tax = Math.round((amount / (1 - taxRate)) * taxRate);
    base = amount + tax;
    vatAmount = Math.round(base * vatRate);
  }
  return { base, tax, vat: vatAmount, taxRate: taxRate * 100, vatRate: vatRate * 100, supplier: base - tax, total: base + vatAmount };
}

export const goods = {
  'Packing film': { CD: 8, RD: 0, SD: 0, VAT: 12, AT: 4, AIT: 3 },
  'Machine part': { CD: 2, RD: 0, SD: 0, VAT: 12, AT: 4, AIT: 3 },
  'Desk lamp': { CD: 20, RD: 4, SD: 10, VAT: 12, AT: 4, AIT: 3 },
};
export const charges = {
  CD: 'Customs duty', RD: 'Regulatory duty', SD: 'Supplementary duty', VAT: 'VAT', AT: 'Advance tax', AIT: 'Advance income tax',
};

// Each charge is worked out on the value plus the charges before it, except AIT, which is on the value alone.
export function landedCost({ value, exchange, other, quantity, product }) {
  const goodsValue = Math.round(value * exchange);
  const rate = goods[product];
  const lines = [];
  const charge = (code, on) => {
    const amount = Math.round((on * rate[code]) / 100);
    lines.push({ code, name: charges[code], rate: rate[code], on, amount });
    return amount;
  };
  const cd = charge('CD', goodsValue);
  const rd = charge('RD', goodsValue);
  const sd = charge('SD', goodsValue + cd + rd);
  const dutyPaid = goodsValue + cd + rd + sd;
  const taxes = charge('VAT', dutyPaid) + charge('AT', dutyPaid) + charge('AIT', goodsValue);
  const duties = cd + rd + sd;
  const cost = goodsValue + duties + other;
  return { goodsValue, other, lines, duties, taxes, cost, paid: cost + taxes, each: cost / quantity };
}

const checks = {
  amount: [(n) => Number.isInteger(n) && n >= 100 && n <= 100000000, 'Enter a whole number from 100 to 100,000,000.'],
  tds: [(n) => n >= 0 && n <= 30, 'Enter a rate from 0 to 30.'],
  vat: [(n) => n >= 0 && n <= 30, 'Enter a rate from 0 to 30.'],
  value: [(n) => n >= 1 && n <= 10000000, 'Enter a value from 1 to 10,000,000.'],
  exchange: [(n) => n >= 1 && n <= 1000, 'Enter a rate from 1 to 1,000.'],
  other: [(n) => Number.isInteger(n) && n >= 0 && n <= 100000000, 'Enter a whole number. It can be 0.'],
  quantity: [(n) => Number.isInteger(n) && n >= 1 && n <= 10000000, 'Enter a whole number from 1.'],
};
// Reads the named boxes. Returns numbers, and a message for each box that is wrong.
export function read(form, names) {
  const values = {};
  const errors = {};
  for (const name of names) {
    values[name] = number(form[name]);
    if (!checks[name][0](values[name])) errors[name] = checks[name][1];
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}
