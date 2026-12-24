// Reads what a visitor typed: 240,000 and 240000 are the same. Anything else is NaN.
export const number = (v) => {
  const s = String(v).replace(/[,\s]/g, '');
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
export const money = (n) => n.toLocaleString('en-US');
