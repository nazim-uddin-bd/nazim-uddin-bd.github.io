export const banks = ['Sample Bank A', 'Sample Bank B', 'Sample Bank C'];
export const months = ['January 2026', 'February 2026', 'March 2026'];
export const steps = [
  'Opening the bank’s website',
  'Signing in (simulated)',
  'Opening the statement page',
  'Choosing the dates and downloading',
  'Saving the file and signing out',
];
const UNREACHABLE = 'Sample Bank C'; // does not answer the first time, to show what the agent does then

// Every moment of a run, in order. The page moves through this list with a timer.
export function plan(chosen, retry) {
  return chosen.flatMap((bank) => {
    if (bank === UNREACHABLE && !retry) return [{ bank, step: 0 }, { bank, step: 0, end: 'failed' }];
    return [...steps.map((_, step) => ({ bank, step })), { bank, step: steps.length, end: 'saved' }];
  });
}

// Where one bank stands after the first `count` moments.
export function progress(moments, count, bank) {
  return moments.slice(0, count).filter((m) => m.bank === bank).at(-1) ?? null;
}

const lines = [
  ['Customer receipt', 1], ['Supplier payment', -1], ['Office rent', -1], ['Customer receipt', 1],
  ['Salary transfer', -1], ['Bank charge', -1], ['Customer receipt', 1], ['Utility bill', -1],
];

// Invented entries. The same bank and month always give the same statement.
export function statement(bank, month) {
  const b = banks.indexOf(bank) + 1;
  const m = months.indexOf(month) + 1;
  const opening = 200000 + b * 85000 + m * 12500;
  let balance = opening;
  const rows = lines.map(([text, sign], i) => {
    const amount = text === 'Bank charge' ? 345 + b * 10 : 8000 + ((b * 7 + m * 5 + i * 11) % 17) * 2750;
    balance += sign * amount;
    return { date: `${String(2 + i * 3 + (b % 3)).padStart(2, '0')} ${month.slice(0, 3)}`, text, paid: sign < 0 ? amount : 0, received: sign > 0 ? amount : 0, balance };
  });
  const total = (key) => rows.reduce((sum, r) => sum + r[key], 0);
  return { opening, rows, paid: total('paid'), received: total('received'), closing: balance };
}

export const fileName = (bank, month) => `${bank} ${month}.csv`.replaceAll(' ', '-').toLowerCase();

export function csv(bank, month) {
  const s = statement(bank, month);
  return [
    `SAMPLE DATA - ${bank} - ${month}`,
    'Date,Description,Paid out,Paid in,Balance',
    `,Opening balance,,,${s.opening}`,
    ...s.rows.map((r) => [r.date, r.text, r.paid || '', r.received || '', r.balance].join(',')),
    `,Closing balance,${s.paid},${s.received},${s.closing}`,
  ].join('\r\n');
}
