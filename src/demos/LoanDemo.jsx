import { useRef, useState } from 'react';
import Field from './Field.jsx';
import { money } from './number.js';
import { showResult } from './showResult.js';
import { act, currencies, dashboard, inBdt, loanNumber, readLoan } from './loans.js';

const people = ['Person A', 'Person B'];
const samples = [
  { id: 1, name: 'Machinery loan', currency: 'BDT', amount: 12000000, rate: 1, preparedBy: 'Person A', status: 'approved', checkedBy: 'Person B' },
  { id: 2, name: 'Import loan', currency: 'USD', amount: 80000, rate: 120, preparedBy: 'Person B', status: 'approved', checkedBy: 'Person A' },
  { id: 3, name: 'Working capital loan', currency: 'EUR', amount: 45000, rate: 130, preparedBy: 'Person B', status: 'waiting', checkedBy: null },
];
const example = { name: 'Warehouse loan', currency: 'USD', amount: '50,000', rate: '120' };
const LIMIT = 8;
const states = { waiting: ['Waiting for approval', 'in-progress'], approved: ['Approved', 'completed'], returned: ['Sent back', 'returned'] };
const other = (person) => people.find((p) => p !== person);

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="filter">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Dashboard({ loans }) {
  const { rows, total, waiting } = dashboard(loans);
  const longest = Math.max(1, ...rows.map((r) => r.bdt));
  return (
    <section className="dashboard" aria-label="Loan dashboard">
      <div className="dash-head"><h3>Approved loans</h3><p>Waiting for approval: <strong>{waiting}</strong></p></div>
      {rows.map((r) => (
        <div className="dash-row" key={r.currency}>
          <span>{r.currency} {money(r.amount)}</span>
          <span className="dash-bar" aria-hidden="true"><i style={{ width: `${(r.bdt / longest) * 100}%` }} /></span>
          <span>{money(r.bdt)}</span>
        </div>
      ))}
      <p className="dash-total"><span>Total in BDT</span><strong>{money(total)}</strong></p>
    </section>
  );
}

function Journal({ loan, person, heading, message, total, decide, switchPerson }) {
  const value = money(inBdt(loan));
  const own = loan.preparedBy === person;
  let note;
  if (loan.status === 'approved') note = `This loan now counts in the dashboard. Approved loans total ${money(total)} BDT.`;
  else if (loan.status === 'returned') note = own ? `${loan.checkedBy} sent this journal back to you.` : `This journal is back with ${loan.preparedBy}.`;
  else note = own ? `You prepared this journal, so ${other(person)} must check it.` : `${loan.preparedBy} prepared this journal. Check it, then decide.`;

  return (
    <>
      <h3 ref={heading} tabIndex={-1}>Journal for {loanNumber(loan.id)}</h3>
      <p className="journal-meta">
        {loan.name}, {loan.currency} {money(loan.amount)}{loan.currency !== 'BDT' && ` at ${loan.rate} BDT`}
      </p>
      <div className="table-scroll"><table>
        <caption>Amounts in BDT</caption>
        <thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
        <tbody>
          <tr><th scope="row">Bank</th><td>{value}</td><td /></tr>
          <tr><th scope="row">Loan payable</th><td /><td>{value}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Total</th><td>{value}</td><td>{value}</td></tr></tfoot>
      </table></div>
      <dl className="signatures">
        <div className="signed"><dt>Prepared by</dt><dd>{loan.preparedBy}</dd></div>
        <div key={loan.status} className={loan.status === 'approved' ? 'signed' : ''}>
          <dt>Approved by</dt><dd>{loan.status === 'approved' ? loan.checkedBy : 'Not yet'}</dd>
        </div>
      </dl>
      <p className="journal-message" ref={message} tabIndex={-1}><strong>{states[loan.status][0]}.</strong> {note}</p>
      <div className="decide">
        {loan.status === 'waiting' && (
          <>
            <button type="button" className="button" disabled={own} onClick={() => decide('approve')}>Approve</button>
            {!own && <button type="button" className="button quiet" onClick={() => decide('return')}>Send back</button>}
          </>
        )}
        {loan.status === 'returned' && own && <button type="button" className="button" onClick={() => decide('resubmit')}>Send for approval again</button>}
        {((loan.status === 'waiting' && own) || (loan.status === 'returned' && !own)) && (
          <button type="button" className="button quiet" onClick={switchPerson}>Switch to {other(person)}</button>
        )}
      </div>
    </>
  );
}

export default function LoanDemo() {
  const [loans, setLoans] = useState(samples);
  const [chosen, setChosen] = useState(3);
  const [person, setPerson] = useState(people[0]);
  const [form, setForm] = useState(example);
  const [errors, setErrors] = useState({});
  const heading = useRef(null);
  const message = useRef(null);
  const loan = loans.find((l) => l.id === chosen);
  const full = loans.length >= LIMIT;

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };
  const add = (event) => {
    event.preventDefault();
    const result = readLoan(form);
    setErrors(result.errors);
    const wrong = Object.keys(result.errors)[0];
    if (wrong) return document.getElementById(`loan-${wrong}`)?.focus();
    const id = loans.length + 1;
    setLoans([...loans, { ...result.loan, id, preparedBy: person, status: 'waiting', checkedBy: null }]);
    setChosen(id);
    setForm({ ...form, name: '' });
    showResult(heading);
  };
  // The button that was pressed disappears, so move to the message that explains the result.
  const showMessage = () => requestAnimationFrame(() => message.current?.focus({ preventScroll: true }));
  const decide = (step) => {
    setLoans(loans.map((l) => (l.id === chosen ? act(l, person, step) : l)));
    showMessage();
  };
  const switchPerson = () => {
    setPerson(other(person));
    showMessage();
  };
  const reset = () => {
    setLoans(samples);
    setChosen(3);
    setPerson(people[0]);
    setForm(example);
    setErrors({});
  };
  const field = { id: 'loan', form, errors, change };

  return (
    <>
      <p className="demo-note"><strong>Demo only.</strong> All loans, people and exchange rates are invented. What you type stays in this browser tab and is not saved.</p>
      <div className="people">
        <Choice legend="You are working as" name="loan-person" options={people} value={person} onChange={setPerson} />
        <p>Nobody can approve their own journal.</p>
      </div>
      <Dashboard loans={loans} />
      <div className="demo">
        <section className="register loan-register" aria-label="Loan register">
          <h3>Loan register</h3>
          <ul>
            {loans.map((l) => (
              <li key={l.id}>
                <button type="button" aria-pressed={l.id === chosen} onClick={() => setChosen(l.id)}>
                  <span>{l.name}</span><span>{l.currency} {money(l.amount)}</span>
                  <small>{loanNumber(l.id)}</small><span className={`status status-${states[l.status][1]}`}>{states[l.status][0]}</span>
                </button>
              </li>
            ))}
          </ul>
          {loans !== samples && <button type="button" className="reset" onClick={reset}>Start again</button>}
        </section>

        <section className="demo-result" aria-label="Journal approval">
          <Journal key={loan.id} loan={loan} person={person} heading={heading} message={message}
            total={dashboard(loans).total} decide={decide} switchPerson={switchPerson} />
        </section>

        <form className="demo-form" onSubmit={add} noValidate>
          <h3>Add an invented loan</h3>
          <Field {...field} name="name" label="Loan name" maxLength={40} hint="The loan number is given automatically." />
          <Choice legend="Currency" name="loan-currency" options={currencies} value={form.currency} onChange={(v) => change('currency', v)} />
          <div className={form.currency === 'BDT' ? '' : 'pair'}>
            <Field {...field} name="amount" label={`Amount (${form.currency})`} inputMode="numeric" maxLength={13} />
            {form.currency !== 'BDT' && <Field {...field} name="rate" label={`BDT for 1 ${form.currency}`} inputMode="decimal" maxLength={8} />}
          </div>
          <button className="button" disabled={full}>Add loan as {person}</button>
          {full && <p className="hint" role="status">The demo register is full. Choose “Start again” to clear it.</p>}
        </form>
      </div>
    </>
  );
}
