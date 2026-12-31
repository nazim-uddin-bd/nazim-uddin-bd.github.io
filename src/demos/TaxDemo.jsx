import { useEffect, useState } from 'react';
import Choice from './Choice.jsx';
import Field from './Field.jsx';
import { money } from './number.js';
import { amountTypes, goods, landedCost, questions, read, rules, services, splitBill } from './tax.js';

const percent = (n) => `${Number(n.toFixed(2))}%`;
const parts = ['Ask the agent', 'TDS and VDS', 'Landed cost'];

function Split({ items }) {
  return (
    <>
      <dl className="year-now split">
        {items.map(([label, amount, colour]) => <div key={label}><dt><i className={`key ${colour}`} />{label}</dt><dd>{money(amount)}</dd></div>)}
      </dl>
      <div className="cost-bar" aria-hidden="true">
        {items.filter(([, amount]) => amount > 0).map(([label, amount, colour]) => <span key={label} className={colour} style={{ flexGrow: amount }} />)}
      </div>
    </>
  );
}

const Fix = () => <p role="status">Correct the marked box to see the result.</p>;

function Tick({ checked, onChange, children }) {
  return <label className="tick"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
}

function Ask() {
  const [chosen, setChosen] = useState(null);
  const [detail, setDetail] = useState(null);
  const [reading, setReading] = useState(false);
  useEffect(() => {
    if (!reading) return;
    const timer = setTimeout(() => setReading(false), 1100);
    return () => clearTimeout(timer);
  }, [reading, chosen, detail]);

  const question = questions[chosen];
  const reply = question?.options ? question.options[detail] : question;
  const source = !reading && rules.find((r) => r.id === reply?.rule);
  const ask = (i) => { setChosen(i); setDetail(null); setReading(!questions[i].options); };
  const choose = (option) => { setDetail(option); setReading(true); };

  return (
    <div className="demo">
      <div className="register">
        <h3>Choose a question</h3>
        <ul>
          {questions.map((q, i) => <li key={q.ask}><button type="button" aria-pressed={i === chosen} onClick={() => ask(i)}><span>{q.ask}</span></button></li>)}
        </ul>
      </div>
      <div className="demo-result">
        <div className="agent tax-agent">
          <h3>The agent</h3>
          <div role="status">
            {!question && <p>Choose a question. I answer only from the sample documents below.</p>}
            {question && <p className="asked">{question.ask}</p>}
            {question?.options && <p>{question.clarify}</p>}
            {detail && <p className="asked">{detail}</p>}
            {reading && <p>Reading the documents…</p>}
            {!reading && reply && <p className="reply">{reply.answer}{source && <small>Source: {source.title}</small>}</p>}
          </div>
          {question?.options && !detail && (
            <div className="agent-actions">{Object.keys(question.options).map((o) => <button type="button" className="button quiet" key={o} onClick={() => choose(o)}>{o}</button>)}</div>
          )}
        </div>
        <h3 className="docs-title">Sample documents</h3>
        <ul className="docs">
          {rules.map((r) => <li key={r.id} className={source?.id === r.id ? 'used' : ''}><strong>{r.title}</strong><p>{r.text}</p></li>)}
        </ul>
      </div>
    </div>
  );
}

function Deductions() {
  const [service, setService] = useState('Office rent');
  const [type, setType] = useState('Before VAT');
  const [registered, setRegistered] = useState(true);
  const [proof, setProof] = useState(true);
  const [form, setForm] = useState({ amount: '50,000', ...services['Office rent'] });
  const change = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const { values, errors, ok } = read(form, ['amount', 'tds', 'vat']);
  const field = { id: 'tax', form, errors, change };
  const bill = ok && splitBill({ ...values, type, registered, proof });

  return (
    <div className="demo">
      <form className="demo-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <h3>A supplier’s bill</h3>
        <Choice legend="Service" name="tax-service" options={Object.keys(services)} value={service} onChange={(s) => { setService(s); setForm((f) => ({ ...f, ...services[s] })); }} />
        <div>
          <Choice legend="The amount I have is" name="tax-type" options={Object.keys(amountTypes)} value={type} onChange={setType} />
          <p className="hint">{amountTypes[type]}</p>
        </div>
        <Field {...field} name="amount" label="Amount (BDT)" inputMode="numeric" maxLength={11} />
        <div className="pair even">
          <Field {...field} name="tds" label="TDS rate (%)" inputMode="decimal" maxLength={5} />
          <Field {...field} name="vat" label="VAT rate (%)" inputMode="decimal" maxLength={5} />
        </div>
        <Tick checked={registered} onChange={setRegistered}>The supplier is registered for VAT</Tick>
        <Tick checked={proof} onChange={setProof}>The supplier showed proof of a tax return. Without it, this demo makes TDS half as much again.</Tick>
      </form>
      <div className="demo-result">
        {!bill ? <Fix /> : (
          <>
            <h3>Pay the supplier {money(bill.supplier)} BDT</h3>
            <p role="status">Pay {money(bill.tax + bill.vat)} BDT to the government. Together this is the full bill of {money(bill.total)} BDT.</p>
            <Split items={[['Supplier', bill.supplier, 'cost-material'], ['TDS', bill.tax, 'cost-packing'], ['VDS', bill.vat, 'cost-overhead']]} />
            <div className="table-scroll"><table>
              <caption>How it is worked out, in BDT</caption>
              <thead><tr><th scope="col">Step</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                <tr><th scope="row">Bill before VAT</th><td /><td>{money(bill.base)}</td></tr>
                <tr><th scope="row">Less tax deducted (TDS)</th><td>{percent(bill.taxRate)}</td><td>−{money(bill.tax)}</td></tr>
              </tbody>
              <tbody className="sum"><tr><th scope="row">Paid to the supplier</th><td /><td>{money(bill.supplier)}</td></tr></tbody>
              <tbody>
                <tr><th scope="row">Add tax for the government (TDS)</th><td /><td>{money(bill.tax)}</td></tr>
                <tr><th scope="row">Add VAT for the government (VDS)</th><td>{percent(bill.vatRate)}</td><td>{money(bill.vat)}</td></tr>
              </tbody>
              <tfoot><tr><th scope="row">Full bill</th><td /><td>{money(bill.total)}</td></tr></tfoot>
            </table></div>
          </>
        )}
      </div>
    </div>
  );
}

function Landed() {
  const [product, setProduct] = useState('Desk lamp');
  const [form, setForm] = useState({ value: '5,000', exchange: '100', other: '20,000', quantity: '1,000' });
  const change = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const { values, errors, ok } = read(form, ['value', 'exchange', 'other', 'quantity']);
  const field = { id: 'landed', form, errors, change };
  const cost = ok && landedCost({ ...values, product });

  return (
    <div className="demo">
      <form className="demo-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <h3>An import</h3>
        <Choice legend="Product" name="landed-product" options={Object.keys(goods)} value={product} onChange={setProduct} />
        <div className="pair even">
          <Field {...field} name="value" label="Value (USD)" inputMode="decimal" maxLength={10} />
          <Field {...field} name="exchange" label="BDT for 1 USD" inputMode="decimal" maxLength={7} />
        </div>
        <div className="pair even">
          <Field {...field} name="quantity" label="Pieces" inputMode="numeric" maxLength={10} />
          <Field {...field} name="other" label="Other costs (BDT)" inputMode="numeric" maxLength={11} />
        </div>
        <p className="hint">The value includes insurance and freight. Other costs are port charges and transport.</p>
      </form>
      <div className="demo-result">
        {!cost ? <Fix /> : (
          <>
            <h3>One piece costs {cost.each.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BDT</h3>
            <p role="status">The landed cost is {money(cost.cost)} BDT. The importer also pays {money(cost.taxes)} BDT in VAT and advance taxes. This demo leaves them out of the cost, as if they can all be claimed back.</p>
            <Split items={[['Goods and other costs', cost.goodsValue + cost.other, 'cost-material'], ['Duties', cost.duties, 'cost-packing'], ['VAT and advance taxes', cost.taxes, 'cost-overhead']]} />
            <div className="table-scroll landed"><table>
              <caption>Some charges are worked out on earlier charges too. Amounts in BDT</caption>
              <thead><tr><th scope="col">Charge</th><th scope="col">Rate</th><th scope="col">Worked out on</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                <tr><th scope="row">Value of the goods</th><td /><td /><td>{money(cost.goodsValue)}</td></tr>
                {cost.lines.map((l) => <tr key={l.code}><th scope="row">{l.name}{l.name !== l.code && ` (${l.code})`}</th><td>{percent(l.rate)}</td><td>{money(l.on)}</td><td>{money(l.amount)}</td></tr>)}
                <tr><th scope="row">Other costs</th><td /><td /><td>{money(cost.other)}</td></tr>
              </tbody>
              <tfoot><tr><th scope="row">Paid in total</th><td /><td /><td>{money(cost.paid)}</td></tr></tfoot>
            </table></div>
          </>
        )}
      </div>
    </div>
  );
}

export default function TaxDemo() {
  const [part, setPart] = useState(parts[0]);
  return (
    <>
      <p className="demo-note"><strong>Demo only, not tax advice.</strong> All rules, rates and amounts are invented and are not Bangladesh law. Do not use them for a real payment. The answers are prepared in advance, so no AI service is called.</p>
      <div className="parts"><Choice legend="Try" name="tax-part" options={parts} value={part} onChange={setPart} /></div>
      {part === parts[0] ? <Ask /> : part === parts[1] ? <Deductions /> : <Landed />}
    </>
  );
}
