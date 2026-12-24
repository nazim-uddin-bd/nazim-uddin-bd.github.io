// Invented sales for one financial year, July to June, in thousand BDT. Whole numbers, so every total adds up.
export const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
export const periods = { 'Full year': [0, 12], 'First half': [0, 6], 'Second half': [6, 12] };

const season = [0.86, 0.9, 0.95, 1.04, 1.1, 1.14, 1.06, 0.98, 1.08, 1.02, 0.93, 0.94];
// sales: last year's average month. plan: budgeted growth. result: actual sales as % of budget, by month.
// margin: gross profit % [last year, budget, actual in July, actual in June].
const setup = {
  North: { sales: 4200, plan: 1.08, result: [98, 101, 103, 102, 105, 107, 104, 106, 105, 108, 107, 109], margin: [27, 28, 27.6, 29.4] },
  South: { sales: 3600, plan: 1.1, result: [102, 101, 99, 98, 97, 95, 92, 90, 88, 87, 89, 90], margin: [26, 27, 26.8, 24.2] },
  East: { sales: 2900, plan: 1.06, result: [97, 99, 98, 101, 100, 102, 103, 101, 104, 103, 105, 104], margin: [24, 25, 24.6, 25.8] },
  West: { sales: 2300, plan: 1.12, result: [104, 106, 105, 108, 110, 107, 109, 111, 108, 106, 110, 112], margin: [29, 29, 28.4, 26] },
};
export const regions = Object.keys(setup);

const data = Object.fromEntries(regions.map((name) => {
  const { sales, plan, result, margin: [before, planned, first, last] } = setup[name];
  return [name, months.map((_, m) => {
    const lastYear = Math.round(sales * season[m]);
    const budget = Math.round(lastYear * plan);
    const actual = Math.round((budget * result[m]) / 100);
    const share = first + ((last - first) * m) / 11;
    return {
      Sales: { actual, budget, lastYear },
      'Gross profit': { actual: Math.round((actual * share) / 100), budget: Math.round((budget * planned) / 100), lastYear: Math.round((lastYear * before) / 100) },
    };
  })];
}));

const kinds = ['actual', 'budget', 'lastYear'];
const add = (list) => Object.fromEntries(kinds.map((k) => [k, list.reduce((sum, x) => sum + x[k], 0)]));

// One row for each month in the period. region is a region name or 'All'.
export function byMonth(region, period, measure) {
  const [from, to] = periods[period];
  const names = region === 'All' ? regions : [region];
  return months.slice(from, to).map((month, i) => ({ month, ...add(names.map((n) => data[n][from + i][measure])) }));
}
export const total = (region, period, measure) => add(byMonth(region, period, measure));

export function margin(region, period) {
  const sales = total(region, period, 'Sales');
  const profit = total(region, period, 'Gross profit');
  return Object.fromEntries(kinds.map((k) => [k, (profit[k] / sales[k]) * 100]));
}
