import { useEffect, useRef, useState } from 'react';
import Choice from './Choice.jsx';
import { money } from './number.js';
import { showResult } from './showResult.js';
import { banks, csv, fileName, months, plan, progress, statement, steps } from './statements.js';

const STEP_TIME = 750;

// On a phone, paid out and paid in share one column: +41,000 or −24,500.
const signed = (n) => `${n < 0 ? '−' : '+'}${money(Math.abs(n))}`;

function download(bank, month) {
  const url = URL.createObjectURL(new Blob([csv(bank, month)], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: fileName(bank, month) }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Statement({ bank, month }) {
  const s = statement(bank, month);
  return (
    <>
      <h3>{bank}, {month}</h3>
      <div className="table-scroll statement"><table>
        <caption>Sample data, amounts in BDT</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Description</th><th scope="col" className="wide">Paid out</th><th scope="col" className="wide">Paid in</th><th scope="col" className="narrow">Amount</th><th scope="col">Balance</th></tr></thead>
        <tbody>
          <tr><td /><td>Opening balance</td><td className="wide" /><td className="wide" /><td className="narrow" /><td>{money(s.opening)}</td></tr>
          {s.rows.map((r) => (
            <tr key={r.date}><td>{r.date}</td><td>{r.text}</td><td className="wide">{r.paid ? money(r.paid) : ''}</td><td className="wide">{r.received ? money(r.received) : ''}</td><td className="narrow">{signed(r.received - r.paid)}</td><td>{money(r.balance)}</td></tr>
          ))}
        </tbody>
        <tfoot><tr><td /><td>Closing balance</td><td className="wide">{money(s.paid)}</td><td className="wide">{money(s.received)}</td><td className="narrow">{signed(s.received - s.paid)}</td><td>{money(s.closing)}</td></tr></tfoot>
      </table></div>
      <p className="checked">Opening balance, plus paid in, minus paid out, equals the closing balance.</p>
      <button type="button" className="button quiet" onClick={() => download(bank, month)}>Download this sample file</button>
    </>
  );
}

export default function BankDemo() {
  const [chosen, setChosen] = useState(banks);
  const [month, setMonth] = useState(months[0]);
  const [error, setError] = useState('');
  const [run, setRun] = useState(null); // { moments, list, month, before }
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(null);
  const heading = useRef(null);

  const running = run !== null && count < run.moments.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setCount((c) => c + 1), STEP_TIME);
    return () => clearTimeout(timer);
  }, [running, count]);

  const state = (bank) => {
    if (!run) return null;
    if (run.before.includes(bank)) return { step: steps.length, end: 'saved' };
    return progress(run.moments, count, bank);
  };
  const having = (end) => (run ? run.list.filter((bank) => state(bank)?.end === end) : []);
  const saved = having('saved');
  const failed = having('failed');
  const shown = saved.includes(open) ? open : saved[0];

  const start = (event) => {
    event.preventDefault();
    if (!chosen.length) return setError('Choose at least one bank.');
    const list = banks.filter((b) => chosen.includes(b));
    setRun({ moments: plan(list, false), list, month, before: [] });
    setCount(1);
    setOpen(null);
    showResult(heading);
  };
  const retry = () => {
    setRun({ ...run, moments: plan(failed, true), before: saved });
    setCount(1);
    heading.current?.focus({ preventScroll: true });
  };
  const stop = () => {
    setRun(null);
    heading.current?.focus({ preventScroll: true });
  };

  let message = 'Choose the banks and the month, then start the agent.';
  if (running) message = `Working on ${run.moments[Math.max(0, count - 1)].bank}.`;
  else if (failed.length) message = `${failed[0]} did not answer. ${saved.length ? 'The agent saved the others and tells you what is missing.' : 'The agent tells you instead of guessing.'}`;
  else if (run) message = saved.length === 1 ? 'Finished. The statement is saved.' : `Finished. All ${saved.length} statements are saved.`;

  return (
    <>
      <p className="demo-note"><strong>This is a simulation.</strong> It does not connect to any bank and never asks for a username or password. The banks and all figures are invented. In real use, some banks ask for a one-time code. The agent then waits while you sign in yourself.</p>
      <div className="demo">
        <form className="demo-form" onSubmit={start} noValidate>
          <h3>Collect statements</h3>
          <fieldset className="filter" aria-describedby={error ? 'bank-error' : undefined}>
            <legend>Banks</legend>
            <div>
              {banks.map((bank) => (
                <label key={bank}>
                  <input type="checkbox" checked={chosen.includes(bank)} disabled={running}
                    onChange={(e) => {
                      setError('');
                      setChosen(e.target.checked ? [...chosen, bank] : chosen.filter((b) => b !== bank));
                    }} />
                  <span>{bank}</span>
                </label>
              ))}
            </div>
            {error && <p id="bank-error" className="error" role="alert">{error}</p>}
          </fieldset>
          <Choice legend="Month" name="bank-month" options={months} value={month} onChange={setMonth} disabled={running} />
          <button className="button" disabled={running}>Start the agent</button>
        </form>

        <section className="demo-result" aria-label="Agent and statements">
          <div className="agent">
            <h3 ref={heading} tabIndex={-1}>The agent{run && `, ${run.month}`}</h3>
            <p role="status">{message}</p>
            <ul>
              {(run ? run.list : banks.filter((b) => chosen.includes(b))).map((bank) => {
                const at = state(bank);
                const text = !at ? (run ? 'Waiting' : 'Ready') : at.end === 'saved' ? 'Statement saved' : at.end === 'failed' ? 'No answer from the website' : steps[at.step];
                return (
                  <li key={bank}>
                    <div><strong>{bank}</strong><span>{text}</span></div>
                    <div className="steps" aria-hidden="true">
                      {steps.map((_, i) => <i key={i} className={at?.end === 'failed' && i === 0 ? 'stopped' : at && i < at.step + (at.end ? 0 : 1) ? 'done' : ''} />)}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="agent-actions">
              {running && <button type="button" className="button quiet" onClick={stop}>Stop</button>}
              {!running && failed.length > 0 && <button type="button" className="button" onClick={retry}>Try {failed[0]} again</button>}
            </div>
          </div>

          {saved.length > 0 && (
            <div className="saved">
              <h3>Saved statements</h3>
              <div className="saved-list">
                {saved.map((bank) => <button type="button" key={bank} aria-pressed={bank === shown} onClick={() => setOpen(bank)}>{bank}</button>)}
              </div>
              <Statement bank={shown} month={run.month} />
            </div>
          )}
        </section>
      </div>
    </>
  );
}
