import { number } from './number.js';

export const currencies = ['BDT', 'USD', 'EUR'];
export const loanNumber = (id) => `LN-${String(id).padStart(4, '0')}`;
export const inBdt = (loan) => Math.round(loan.amount * loan.rate);

// The rules of the approval step. A loan is returned unchanged when a step is not allowed.
export function act(loan, person, step) {
  const own = loan.preparedBy === person;
  if (step === 'approve' && loan.status === 'waiting' && !own) return { ...loan, status: 'approved', checkedBy: person };
  if (step === 'return' && loan.status === 'waiting' && !own) return { ...loan, status: 'returned', checkedBy: person };
  if (step === 'resubmit' && loan.status === 'returned' && own) return { ...loan, status: 'waiting', checkedBy: null };
  return loan;
}

// Only approved loans count.
export function dashboard(loans) {
  const approved = loans.filter((l) => l.status === 'approved');
  const sum = (list, value) => list.reduce((total, l) => total + value(l), 0);
  return {
    rows: currencies.map((currency) => {
      const same = approved.filter((l) => l.currency === currency);
      return { currency, amount: sum(same, (l) => l.amount), bdt: sum(same, inBdt) };
    }),
    total: sum(approved, inBdt),
    waiting: loans.filter((l) => l.status === 'waiting').length,
  };
}

export function readLoan(form) {
  const errors = {};
  const name = form.name.trim();
  const amount = number(form.amount);
  const rate = form.currency === 'BDT' ? 1 : number(form.rate);
  if (!name) errors.name = 'Enter a name for the loan.';
  if (!Number.isInteger(amount) || amount < 1 || amount > 1e8) errors.amount = 'Enter a whole number from 1 to 100,000,000.';
  if (!(rate > 0 && rate <= 500)) errors.rate = 'Enter a rate above 0, up to 500.';
  return { errors, loan: { name, currency: form.currency, amount, rate } };
}
