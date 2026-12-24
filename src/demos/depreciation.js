// Yearly depreciation in whole currency units. No tax rules are used here.
export function schedule({ cost, residual, life, method, rate }) {
  const rows = [];
  let open = cost;
  for (let year = 1; year <= life; year++) {
    const charge = method === 'reducing'
      ? Math.min(Math.round((open * rate) / 100), open - residual)
      // Rounding the running total makes the last year end exactly on the final value.
      : Math.round(((cost - residual) * year) / life) - Math.round(((cost - residual) * (year - 1)) / life);
    rows.push({ year, open, charge, close: open - charge });
    open -= charge;
  }
  return rows;
}

const number = (v) => {
  const s = String(v).replace(/[,\s]/g, '');
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};

// Turns what the visitor typed into an asset, or says what to correct.
export function readAsset(form) {
  const errors = {};
  const name = form.name.trim();
  const cost = number(form.cost);
  const residual = form.residual.trim() === '' ? 0 : number(form.residual);
  const life = number(form.life);
  const rate = number(form.rate);
  if (!name) errors.name = 'Enter a name for the asset.';
  if (!Number.isInteger(cost) || cost < 1 || cost > 1e8) errors.cost = 'Enter a whole number from 1 to 100,000,000.';
  if (!Number.isInteger(residual)) errors.residual = 'Enter a whole number, or 0.';
  else if (!errors.cost && residual >= cost) errors.residual = 'This must be less than the cost.';
  if (!Number.isInteger(life) || life < 1 || life > 30) errors.life = 'Enter whole years, from 1 to 30.';
  if (form.method === 'reducing' && !(rate >= 1 && rate <= 99)) errors.rate = 'Enter a rate from 1 to 99.';
  return { errors, asset: { name, cost, residual, life, method: form.method, rate: form.method === 'reducing' ? rate : null } };
}
