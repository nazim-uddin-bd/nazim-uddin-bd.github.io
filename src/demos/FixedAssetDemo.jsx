import { useRef, useState } from 'react';
import { readAsset, schedule } from './depreciation.js';

const samples = [
  { id: 1, name: 'Delivery van', cost: 1800000, residual: 300000, life: 8, method: 'straight', rate: null },
  { id: 2, name: 'Packing machine', cost: 950000, residual: 50000, life: 10, method: 'reducing', rate: 20 },
  { id: 3, name: 'Office laptops', cost: 420000, residual: 0, life: 4, method: 'straight', rate: null },
];
const example = { name: 'Meeting room furniture', cost: '240,000', residual: '24,000', life: '6', method: 'straight', rate: '20' };
const LIMIT = 8;
const money = (n) => n.toLocaleString('en-US');
const methodName = (a) => (a.method === 'reducing' ? `Reducing balance, ${a.rate}% a year` : 'Straight line');

function Field({ name, label, hint, form, errors, change, ...rest }) {
  const error = errors[name];
  return (
    <div className="field">
      <label htmlFor={`asset-${name}`}>{label}</label>
      <input id={`asset-${name}`} value={form[name]} onChange={(e) => change(name, e.target.value)} autoComplete="off"
        aria-invalid={Boolean(error)} aria-describedby={error || hint ? `asset-${name}-note` : undefined} {...rest} />
      {(error || hint) && <p id={`asset-${name}-note`} className={error ? 'error' : 'hint'}>{error || hint}</p>}
    </div>
  );
}

function Schedule({ asset, heading }) {
  const rows = schedule(asset);
  const [year, setYear] = useState(1);
  const now = rows[year - 1];
  const end = rows.at(-1).close;
  const every = Math.ceil(rows.length / 10);
  return (
    <>
      <h3 ref={heading} tabIndex={-1}>{asset.name}</h3>
      <p>{methodName(asset)}. Cost {money(asset.cost)} BDT.</p>
      <dl className="year-now">
        <div><dt>Year</dt><dd>{now.year}</dd></div>
        <div><dt><i className="key charge" />Depreciation</dt><dd>{money(now.charge)}</dd></div>
        <div><dt><i className="key book" />Book value at year end</dt><dd>{money(now.close)}</dd></div>
      </dl>
      <label className="year-pick">
        <span>Move through the years</span>
        <input type="range" min="1" max={rows.length} value={year} disabled={rows.length === 1} style={{ '--n': rows.length }}
          onChange={(e) => setYear(Number(e.target.value))}
          aria-valuetext={`Year ${now.year}: depreciation ${money(now.charge)}, book value ${money(now.close)}`} />
      </label>
      <div className="bars" aria-hidden="true">
        {rows.map((r) => (
          <div key={r.year} className={r.year === year ? 'on' : ''} style={{ '--i': r.year }}
            onPointerEnter={() => setYear(r.year)} onClick={() => setYear(r.year)}>
            <div className="stack">
              {r.charge > 0 && <span className="charge" style={{ height: `${(r.charge / asset.cost) * 100}%` }} />}
              {r.close > 0 && <span className="book" style={{ height: `${(r.close / asset.cost) * 100}%` }} />}
            </div>
            <small>{(r.year - 1) % every === 0 ? r.year : ''}</small>
          </div>
        ))}
      </div>
      <p className="ending">
        After {rows.length} {rows.length === 1 ? 'year' : 'years'}, the book value is {money(end)} BDT.
        {end > asset.residual && ` At this rate it does not reach the expected ${money(asset.residual)}.`}
      </p>
      <details>
        <summary>See every year as a table</summary>
        <div className="table-scroll"><table>
          <caption>Amounts in BDT</caption>
          <thead><tr><th scope="col">Year</th><th scope="col">Start</th><th scope="col">Depreciation</th><th scope="col">End</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year}><th scope="row">{r.year}</th><td>{money(r.open)}</td><td>{money(r.charge)}</td><td>{money(r.close)}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><th scope="row">Total</th><td /><td>{money(asset.cost - end)}</td><td /></tr></tfoot>
        </table></div>
      </details>
    </>
  );
}

export default function FixedAssetDemo() {
  const [assets, setAssets] = useState(samples);
  const [chosen, setChosen] = useState(1);
  const [form, setForm] = useState(example);
  const [errors, setErrors] = useState({});
  const heading = useRef(null);
  const asset = assets.find((a) => a.id === chosen);
  const full = assets.length >= LIMIT;

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const add = (event) => {
    event.preventDefault();
    const result = readAsset(form);
    setErrors(result.errors);
    const wrong = Object.keys(result.errors)[0];
    if (wrong) return document.getElementById(`asset-${wrong}`)?.focus();
    const id = assets.length + 1;
    setAssets([...assets, { ...result.asset, id }]);
    setChosen(id);
    setForm({ ...form, name: '' });
    // Wait for the new schedule, then bring it into view (on a phone it is above the form).
    requestAnimationFrame(() => {
      const title = heading.current;
      if (!title) return;
      title.focus({ preventScroll: true });
      const { top } = title.getBoundingClientRect();
      if (top < 80 || top > window.innerHeight / 2) title.scrollIntoView();
    });
  };
  const reset = () => {
    setAssets(samples);
    setChosen(1);
    setForm(example);
    setErrors({});
  };
  const field = { form, errors, change };

  return (
    <div className="asset-demo">
      <p className="demo-note"><strong>Demo only, not accounting or tax advice.</strong> All assets are invented. What you type stays in this browser tab and is not saved.</p>

      <section className="register" aria-label="Asset register">
        <h3>Asset register</h3>
        <ul>
          {assets.map((a) => (
            <li key={a.id}>
              <button type="button" aria-pressed={a.id === chosen} onClick={() => setChosen(a.id)}>
                <span>{a.name}</span><span>{money(a.cost)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="register-total"><span>First-year depreciation, all assets</span><strong>{money(assets.reduce((sum, a) => sum + schedule(a)[0].charge, 0))}</strong></p>
        {assets.length > samples.length && <button type="button" className="reset" onClick={reset}>Start again</button>}
      </section>

      <section className="schedule" aria-label="Yearly depreciation">
        <Schedule key={asset.id} asset={asset} heading={heading} />
      </section>

      <form className="asset-form" onSubmit={add} noValidate>
        <h3>Add an invented asset</h3>
        <Field {...field} name="name" label="Asset name" maxLength={40} />
        <div className="pair">
          <Field {...field} name="cost" label="Cost (BDT)" inputMode="numeric" maxLength={15} />
          <Field {...field} name="life" label="Years of use" inputMode="numeric" maxLength={3} />
        </div>
        <Field {...field} name="residual" label="Value at the end (BDT)" inputMode="numeric" maxLength={15} hint="What you expect to sell it for. It can be 0." />
        <fieldset className="filter">
          <legend>Depreciation method</legend>
          <div>
            {[['straight', 'Straight line'], ['reducing', 'Reducing balance']].map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="asset-method" checked={form.method === value} onChange={() => change('method', value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <p className="hint">{form.method === 'straight' ? 'The same amount every year.' : 'A fixed percentage of what is left, so the first years cost more.'}</p>
        </fieldset>
        {form.method === 'reducing' && <Field {...field} name="rate" label="Rate (% a year)" inputMode="decimal" maxLength={5} />}
        <button className="button" disabled={full}>Add asset</button>
        {full && <p className="hint" role="status">The demo register is full. Choose “Start again” to clear it.</p>}
      </form>
    </div>
  );
}
