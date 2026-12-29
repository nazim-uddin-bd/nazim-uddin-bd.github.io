import { useEffect, useRef, useState } from 'react';

// Hero scene: an agent matches a bank statement to a ledger, finds one missing
// entry and drafts it for approval. All figures are invented.
const rows = [
  ['Customer receipt', 48500, 48500],
  ['Supplier payment', -12750, -12750],
  ['Office rent', -20000, -20000],
  ['Bank charge', -345, null],
  ['Loan instalment', -15000, -15000],
];
const GAP_ROW = 3;
const DONE = rows.length + 1;
const fmt = (n) => (n < 0 ? `(${Math.abs(n).toLocaleString('en-US')})` : n.toLocaleString('en-US'));

export default function Reconcile() {
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(false);
  const figure = useRef(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.5 });
    watch.observe(figure.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(DONE);
      return;
    }
    if (!seen || step >= DONE) return;
    const wait = step === 0 ? 1100 : step === GAP_ROW + 1 ? 1700 : 750;
    const id = setTimeout(() => setStep(step + 1), wait);
    return () => clearTimeout(id);
  }, [step, seen]);

  const current = step - 1;
  const done = step === DONE;
  const message =
    step === 0 ? 'Agent is reading the statement'
    : done ? 'Balanced. One entry is waiting for approval'
    : current === GAP_ROW ? 'Missing in the ledger. Drafting the entry'
    : `Matching: ${rows[current][0]}`;

  return (
    <figure className="reconcile" ref={figure}>
      <figcaption>
        <strong>Bank reconciliation</strong>
        <span>Sample data</span>
      </figcaption>
      <div className="rec-body" role="img" aria-label="Animation: an agent matches bank statement lines to the ledger, finds a missing bank charge and drafts the entry for approval.">
        <div className="rec-row rec-head"><span>Item</span><span>Bank</span><span>Ledger</span></div>
        {rows.map(([name, bank, ledger], i) => {
          const checked = step > i;
          const drafted = i === GAP_ROW && checked;
          return (
            <div key={name} className={`rec-row${checked ? ' checked' : ''}${drafted ? ' drafted' : ''}${current === i ? ' current' : ''}`}>
              <span>{name}</span>
              <span>{fmt(bank)}</span>
              <span>{ledger !== null ? fmt(ledger) : drafted ? fmt(bank) : '–'}</span>
            </div>
          );
        })}
        <div className={`rec-row rec-total${done ? ' done' : ''}`}>
          <span>Difference</span><span /><span>{step > GAP_ROW ? '0' : '(345)'}</span>
        </div>
      </div>
      <div className="rec-foot">
        <span aria-hidden="true">{message}</span>
        <button type="button" onClick={() => setStep(0)} disabled={!done}>Replay</button>
      </div>
    </figure>
  );
}
