import { useState } from 'react';
import Choice from './Choice.jsx';
import { money } from './number.js';
import { byMonth, margin, periods, regions, total } from './sales.js';

const measures = ['Sales', 'Gross profit'];
const against = { Budget: 'budget', 'Last year': 'lastYear' };
const signed = (n) => `${n < 0 ? '−' : '+'}${money(Math.abs(n))}`;

// "▲ 3.2% above budget". Margins are compared in points, not percent.
function Change({ value, unit, than }) {
  const size = Math.abs(value).toFixed(1);
  if (size === '0.0') return <span className="change">Same as {than}</span>;
  return <span className={value < 0 ? 'change below' : 'change'}><i aria-hidden="true">{value < 0 ? '▼' : '▲'}</i> {size}{unit} {value < 0 ? 'below' : 'above'} {than}</span>;
}

function Kpi({ label, value, figures, points }) {
  const change = (base) => (points ? figures.actual - base : ((figures.actual - base) / base) * 100);
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <strong>{value}</strong>
        <Change value={change(figures.budget)} unit={points ? ' points' : '%'} than="budget" />
        <Change value={change(figures.lastYear)} unit={points ? ' points' : '%'} than="last year" />
      </dd>
    </div>
  );
}

function Months({ rows, measure, compare }) {
  const [picked, setPicked] = useState(rows.length - 1);
  const at = Math.min(picked, rows.length - 1);
  const now = rows[at];
  const key = against[compare];
  const top = Math.max(...rows.flatMap((r) => [r.actual, r.budget, r.lastYear])) * 1.04;
  const kind = key === 'budget' ? 'is-budget' : 'is-last';
  return (
    <div className="sales-months">
      <h3>{measure} by month</h3>
      <dl className="year-now">
        <div><dt>Month</dt><dd>{now.month}</dd></div>
        <div><dt><i className="key book" />Actual</dt><dd>{money(now.actual)}</dd></div>
        <div><dt><i className={`key line ${kind}`} />{compare}</dt><dd>{money(now[key])}</dd></div>
      </dl>
      <label className="year-pick">
        <span>Move through the months</span>
        <input type="range" min="0" max={rows.length - 1} value={at} style={{ '--n': rows.length }} onChange={(e) => setPicked(Number(e.target.value))}
          aria-valuetext={`${now.month}: actual ${money(now.actual)}, ${compare.toLowerCase()} ${money(now[key])}`} />
      </label>
      <div className="bars" aria-hidden="true">
        {rows.map((r, i) => (
          <div key={r.month} className={i === at ? 'on' : ''} style={{ '--i': i }} onPointerEnter={() => setPicked(i)} onClick={() => setPicked(i)}>
            <div className="stack">
              <span className="book" style={{ height: `${(r.actual / top) * 100}%` }} />
              <i className={kind} style={{ bottom: `${(r[key] / top) * 100}%` }} />
            </div>
            <small>{r.month}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function Regions({ region, period, measure, compare }) {
  const rows = regions.map((name) => {
    const t = total(name, period, measure);
    return { name, gap: t.actual - t[against[compare]] };
  });
  const widest = Math.max(...rows.map((r) => Math.abs(r.gap)));
  return (
    <div>
      <h3>Regions against {compare.toLowerCase()}</h3>
      <ul className="gaps">
        {rows.map((r) => (
          <li key={r.name} className={r.name === region ? 'on' : ''}>
            <span>{r.name}</span>
            <span className="gap" aria-hidden="true"><i className={r.gap < 0 ? 'under' : ''} style={{ width: `${(Math.abs(r.gap) / widest) * 50}%` }} /></span>
            <span>{signed(r.gap)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// One sentence a manager can act on, worked out from the figures on screen.
function finding(region, period, measure, compare) {
  const than = compare.toLowerCase();
  const word = measure.toLowerCase();
  const verb = measure === 'Sales' ? 'are' : 'is';
  const gap = (name) => { const t = total(name, period, measure); return t.actual - t[against[compare]]; };
  if (region !== 'All') {
    const behind = byMonth(region, period, measure).filter((r) => r.actual < r[against[compare]]).length;
    const count = behind === 0 ? 'No month was' : behind === 1 ? '1 month was' : `${behind} months were`;
    return `${region}: ${word} ${gap(region) < 0 ? `${verb} behind` : `${verb} ahead of`} ${than} by ${money(Math.abs(gap(region)))}. ${count} below ${than}.`;
  }
  const order = [...regions].sort((a, b) => gap(a) - gap(b));
  const [worst, best] = [order[0], order.at(-1)];
  return gap(worst) < 0
    ? `${worst} needs attention: its ${word} ${verb} ${money(-gap(worst))} below ${than}. ${best} is furthest ahead, by ${money(gap(best))}.`
    : `Every region is ahead of ${than} on ${word}. ${best} is furthest ahead, by ${money(gap(best))}.`;
}

export default function SalesDemo() {
  const [period, setPeriod] = useState('Full year');
  const [region, setRegion] = useState('All');
  const [measure, setMeasure] = useState('Sales');
  const [compare, setCompare] = useState('Budget');

  const rows = byMonth(region, period, measure);
  const sums = total(region, period, measure);
  const sales = total(region, period, 'Sales');
  const profit = total(region, period, 'Gross profit');
  const margins = margin(region, period);

  return (
    <>
      <p className="demo-note"><strong>Demo only.</strong> All regions and figures are invented, for a year from July to June. Amounts are in thousand BDT.</p>
      <div className="demo-result sales">
        <div className="slice">
          <Choice legend="Period" name="sales-period" options={Object.keys(periods)} value={period} onChange={setPeriod} />
          <Choice legend="Region" name="sales-region" options={['All', ...regions]} value={region} onChange={setRegion} />
          <Choice legend="Show" name="sales-measure" options={measures} value={measure} onChange={setMeasure} />
          <Choice legend="Compare with" name="sales-compare" options={Object.keys(against)} value={compare} onChange={setCompare} />
        </div>
        <dl className="kpis">
          <Kpi label="Sales" value={money(sales.actual)} figures={sales} />
          <Kpi label="Gross profit" value={money(profit.actual)} figures={profit} />
          <Kpi label="Gross margin" value={`${margins.actual.toFixed(1)}%`} figures={margins} points />
        </dl>
        <p className="finding" role="status">{finding(region, period, measure, compare)}</p>
        <div className="sales-charts">
          <Months rows={rows} measure={measure} compare={compare} />
          <Regions region={region} period={period} measure={measure} compare={compare} />
        </div>
        <details>
          <summary>See every month as a table</summary>
          <div className="table-scroll"><table>
            <caption>{measure}, {region === 'All' ? 'all regions' : region}, thousand BDT</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">Actual</th><th scope="col">Budget</th><th scope="col">Last year</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.month}><th scope="row">{r.month}</th><td>{money(r.actual)}</td><td>{money(r.budget)}</td><td>{money(r.lastYear)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Total</th><td>{money(sums.actual)}</td><td>{money(sums.budget)}</td><td>{money(sums.lastYear)}</td></tr></tfoot>
          </table></div>
        </details>
      </div>
    </>
  );
}
