import { useRef, useState } from 'react';
import Choice from './Choice.jsx';
import Field from './Field.jsx';
import { money } from './number.js';
import { showResult } from './showResult.js';
import { average, manHours, materials, products, readPurchase, samples, unitCost } from './costing.js';

const LIMIT = 6;
const OVERHEAD = 185000;
const example = { material: 'Paper', quantity: '1,000', price: '140' };
const bdt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const kinds = [['material', 'Raw material'], ['packing', 'Packing'], ['overhead', 'Factory overhead']];

function ProductCost({ product, cost }) {
  return (
    <>
      <dl className="year-now cost-parts">
        {kinds.map(([kind, label]) => <div key={kind}><dt><i className={`key cost-${kind}`} />{label}</dt><dd>{bdt(cost.parts[kind])}</dd></div>)}
      </dl>
      <div className="cost-bar" aria-hidden="true">
        {kinds.map(([kind]) => <span key={kind} className={`cost-${kind}`} style={{ flexGrow: cost.parts[kind] }} />)}
      </div>
      <div className="table-scroll cost-table"><table>
        <caption>How one {product.name.toLowerCase()} is costed, in BDT</caption>
        <thead><tr><th scope="col">Cost</th><th scope="col">Used</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead>
        <tbody>
          {cost.lines.map((l) => <tr key={l.name}><th scope="row">{l.name}</th><td>{l.use}</td><td>{bdt(l.rate)}</td><td>{bdt(l.cost)}</td></tr>)}
        </tbody>
        <tfoot><tr><th scope="row">Cost of one</th><td /><td /><td>{bdt(cost.total)}</td></tr></tfoot>
      </table></div>
    </>
  );
}

function Purchases({ material, purchases }) {
  const own = purchases.filter((p) => p.material === material.name);
  const rate = average(purchases, material.name);
  const highest = Math.max(...own.map((p) => p.price)) * 1.12;
  return (
    <section className="lots" aria-label={`${material.name} purchases`}>
      <h3>{material.name}: average {bdt(rate)} BDT a {material.unit}</h3>
      <p>Each block is a purchase. A wider block is a larger quantity and a taller block is a higher price. The line is the weighted average.</p>
      <div className="lot-chart" aria-hidden="true">
        {own.map((p, i) => <span key={i} style={{ flexGrow: p.quantity, height: `${(p.price / highest) * 100}%` }} />)}
        <i style={{ bottom: `${(rate / highest) * 100}%` }} />
      </div>
      <details>
        <summary>See every purchase as a table</summary>
        <div className="table-scroll"><table>
          <caption>Amounts in BDT</caption>
          <thead><tr><th scope="col">Purchase</th><th scope="col">Quantity</th><th scope="col">Price</th><th scope="col">Value</th></tr></thead>
          <tbody>{own.map((p, i) => <tr key={i}><th scope="row">{i === 0 ? 'Opening stock' : i}</th><td>{money(p.quantity)}</td><td>{bdt(p.price)}</td><td>{bdt(p.quantity * p.price)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </section>
  );
}

export default function CostingDemo() {
  const [purchases, setPurchases] = useState(samples);
  const [overhead, setOverhead] = useState(OVERHEAD);
  const [chosen, setChosen] = useState(products[0].name);
  const [form, setForm] = useState(example);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const heading = useRef(null);

  const product = products.find((p) => p.name === chosen);
  const material = materials.find((m) => m.name === form.material);
  const cost = unitCost(product, purchases, overhead);
  const full = purchases.filter((p) => p.material === material.name).length >= LIMIT;
  const changed = purchases !== samples || overhead !== OVERHEAD;

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const add = (event) => {
    event.preventDefault();
    const result = readPurchase(form);
    setErrors(result.errors);
    const wrong = Object.keys(result.errors)[0];
    if (wrong) return document.getElementById(`cost-${wrong}`)?.focus();
    const next = [...purchases, result.purchase];
    const [before, after] = [purchases, next].map((list) => average(list, material.name));
    const now = unitCost(product, next, overhead).total;
    setPurchases(next);
    setMessage(`The average for ${material.name.toLowerCase()} was ${bdt(before)} and is now ${bdt(after)}. The cost of one ${product.name.toLowerCase()} was ${bdt(cost.total)} and is now ${bdt(now)}.`);
    showResult(heading);
  };
  const reset = () => {
    setPurchases(samples);
    setOverhead(OVERHEAD);
    setForm(example);
    setErrors({});
    setMessage('');
  };
  const field = { id: 'cost', form, errors, change };

  return (
    <>
      <p className="demo-note"><strong>Demo only.</strong> All products, quantities and prices are invented. What you type stays in this browser tab and is not saved.</p>
      <div className="demo">
        <section className="register" aria-label="Products">
          <h3>Cost of one piece</h3>
          <ul>
            {products.map((p) => (
              <li key={p.name}>
                <button type="button" aria-pressed={p.name === chosen} onClick={() => { setChosen(p.name); setMessage(''); }}>
                  <span>{p.name}</span><span>{bdt(unitCost(p, purchases, overhead).total)}</span>
                </button>
              </li>
            ))}
          </ul>
          <label className="overhead">
            <span>Factory overhead this month <strong>{money(overhead)}</strong></span>
            <input type="range" min="100000" max="300000" step="5000" value={overhead} aria-valuetext={`${money(overhead)} BDT`}
              onChange={(e) => { setOverhead(Number(e.target.value)); setMessage(''); }} />
          </label>
          <p className="hint">Shared between products by man-hours ({manHours} this month).</p>
          {changed && <button type="button" className="reset" onClick={reset}>Start again</button>}
        </section>

        <section className="demo-result" aria-label="Product cost">
          <h3 ref={heading} tabIndex={-1}>{product.name}: {bdt(cost.total)} BDT each</h3>
          <p className="cost-message" role="status">{message}</p>
          <ProductCost product={product} cost={cost} />
          <Purchases material={material} purchases={purchases} />
        </section>

        <form className="demo-form" onSubmit={add} noValidate>
          <h3>Record an invented purchase</h3>
          <Choice legend="Material" name="cost-material" options={materials.map((m) => m.name)} value={form.material} onChange={(v) => change('material', v)} />
          <div className="pair">
            <Field {...field} name="quantity" label={`Quantity (${material.unit})`} inputMode="numeric" maxLength={9} />
            <Field {...field} name="price" label="Price (BDT)" inputMode="decimal" maxLength={9} />
          </div>
          <button className="button" disabled={full}>Add purchase</button>
          {full && <p className="hint" role="status">This material has enough purchases for the demo. Choose another, or “Start again”.</p>}
        </form>
      </div>
    </>
  );
}
